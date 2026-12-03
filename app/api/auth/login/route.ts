import { z } from "zod";
import { fail, ok } from "../../../../lib/api-response";
import { authenticateUser, setAuthCookie } from "../../../../lib/auth";
import { writeAuditLog } from "../../../../lib/audit";
import { createAuthToken } from "../../../../lib/jwt";
import { isRateLimited } from "../../../../lib/rate-limit";

const loginSchema = z.object({
    email: z.email(),
    password: z.string().min(1).max(200),
});

// Tries allowed inside the window. Wrong and right passwords both count.
const WINDOW_MS = 15 * 60 * 1000;
const MAX_PER_IP = 20;
const MAX_PER_EMAIL = 5;

// On Vercel the first address in x-forwarded-for is the real visitor.
function getClientIp(request: Request): string {
    const forwarded = request.headers.get("x-forwarded-for");
    if (forwarded) return forwarded.split(",")[0].trim();
    return request.headers.get("x-real-ip") ?? "unknown";
}

const TOO_MANY = "Too many tries. Wait 15 minutes and try again.";

export async function POST(request: Request) {
    // Check the visitor first, before doing any other work.
    if (isRateLimited(`login-ip:${getClientIp(request)}`, MAX_PER_IP, WINDOW_MS)) {
        return fail("RATE_LIMITED", TOO_MANY, 429);
    }

    let body: unknown;
    try {
        body = await request.json();
    } catch {
        return fail("INVALID_JSON", "Request body must be valid JSON.", 400);
    }

    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
        return fail("INVALID_INPUT", "Enter a valid email and password.", 400);
    }

    // Then check the account being tried, so guessing from many places also stops.
    const emailKey = `login-email:${parsed.data.email.trim().toLowerCase()}`;
    if (isRateLimited(emailKey, MAX_PER_EMAIL, WINDOW_MS)) {
        return fail("RATE_LIMITED", TOO_MANY, 429);
    }

    const user = await authenticateUser(parsed.data.email, parsed.data.password);
    if (!user) {
        // Same message for a wrong email and a wrong password, on purpose.
        return fail("INVALID_CREDENTIALS", "Email or password is incorrect.", 401);
    }

    const token = await createAuthToken({
        sub: user.id,
        role: user.role,
        campId: user.campId,
    });
    await setAuthCookie(token);

    await writeAuditLog({
        userId: user.id,
        action: "USER_LOGIN",
        entityType: "User",
        entityId: user.id,
    });

    return ok({ displayName: user.displayName, role: user.role });
}