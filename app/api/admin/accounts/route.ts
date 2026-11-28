import { z } from "zod";
import { setAccountActive, createAccount } from "../../../../lib/accounts";
import { fail, ok } from "../../../../lib/api-response";
import { writeAuditLog } from "../../../../lib/audit";
import { getCurrentUser } from "../../../../lib/auth";
import {
    PASSWORD_MAX_LENGTH,
    PASSWORD_MIN_LENGTH,
    passwordMeetsRules,
} from "../../../../lib/password-rules";

const createSchema = z.object({
    displayName: z
        .string()
        .trim()
        .min(2, "Enter the person's full name.")
        .max(80, "The name is too long."),
    email: z
        .string()
        .trim()
        .toLowerCase()
        .pipe(z.email("Enter a valid email address."))
        .pipe(z.string().max(254, "The email is too long.")),
    password: z
        .string()
        .max(PASSWORD_MAX_LENGTH, `The password is too long (${PASSWORD_MAX_LENGTH} characters at most).`)
        .refine(
            passwordMeetsRules,
            `The password needs at least ${PASSWORD_MIN_LENGTH} characters, one uppercase letter and one number.`,
        ),
    role: z.enum(["CASE_WORKER", "CAMP_ADMIN"]),
});

const toggleSchema = z.object({
    id: z.string().min(1),
    isActive: z.boolean(),
});

async function readJson(request: Request): Promise<unknown> {
    try {
        return await request.json();
    } catch {
        return null;
    }
}

// Create a staff account (POST) or switch one on or off (PATCH).
// Camp administrators only. The proxy gate also covers /api/admin.
export async function POST(request: Request) {
    const user = await getCurrentUser();
    if (!user) return fail("UNAUTHENTICATED", "Please log in.", 401);
    if (user.role !== "CAMP_ADMIN") return fail("FORBIDDEN", "Administrators only.", 403);

    const parsed = createSchema.safeParse(await readJson(request));
    if (!parsed.success) {
        return fail(
            "VALIDATION_ERROR",
            parsed.error.issues[0]?.message ?? "Check what you entered.",
            400,
        );
    }

    try {
        const result = await createAccount(user.campId, parsed.data);
        if (!result.ok) {
            return fail("EMAIL_TAKEN", "An account with this email already exists.", 409);
        }

        // The name and email are not put in the audit log.
        await writeAuditLog({
            userId: user.id,
            action: "ACCOUNT_CREATED",
            entityType: "User",
            entityId: result.id,
            metadata: { role: parsed.data.role },
        });
        return ok({ id: result.id }, 201);
    } catch (error) {
        console.error("Account creation failed:", error instanceof Error ? error.name : "unknown");
        return fail("SERVER_ERROR", "The account could not be created. Please try again.", 500);
    }
}

export async function PATCH(request: Request) {
    const user = await getCurrentUser();
    if (!user) return fail("UNAUTHENTICATED", "Please log in.", 401);
    if (user.role !== "CAMP_ADMIN") return fail("FORBIDDEN", "Administrators only.", 403);

    const parsed = toggleSchema.safeParse(await readJson(request));
    if (!parsed.success) return fail("VALIDATION_ERROR", "The request is not valid.", 400);
    const { id, isActive } = parsed.data;

    if (id === user.id && !isActive) {
        return fail("OWN_ACCOUNT", "You cannot deactivate your own account.", 409);
    }

    try {
        const changed = await setAccountActive(user.campId, id, isActive);
        if (!changed) return fail("NOT_FOUND", "Account not found.", 404);

        await writeAuditLog({
            userId: user.id,
            action: isActive ? "ACCOUNT_REACTIVATED" : "ACCOUNT_DEACTIVATED",
            entityType: "User",
            entityId: id,
        });
        return ok({ id, isActive });
    } catch (error) {
        console.error("Account update failed:", error instanceof Error ? error.name : "unknown");
        return fail("SERVER_ERROR", "The account could not be changed. Please try again.", 500);
    }
}