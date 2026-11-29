import { z } from "zod";
import { fail, ok } from "../../../lib/api-response";
import { isRateLimited } from "../../../lib/rate-limit";
import { getSurvivorStatus, normalizeReferenceCode } from "../../../lib/status-check";

const TRIES = 20;
const WINDOW_MS = 15 * 60 * 1000;

const bodySchema = z.object({ code: z.string().max(40) });

// The survivor's reference code is her only key, so there is no login here.
// Every failure to find a report gives the same answer, so this cannot be used
// to find out which codes exist.
export async function POST(request: Request) {
    // On Vercel this header is set by the platform. It is only used for the
    // count above and is not stored.
    const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
    if (isRateLimited(`status:${ip}`, TRIES, WINDOW_MS)) {
        return fail("RATE_LIMITED", "Too many tries. Please wait a few minutes.", 429);
    }

    let raw: unknown;
    try {
        raw = await request.json();
    } catch {
        return fail("NOT_FOUND", "We could not find that code.", 404);
    }

    const parsed = bodySchema.safeParse(raw);
    const code = parsed.success ? normalizeReferenceCode(parsed.data.code) : null;
    if (!code) return fail("NOT_FOUND", "We could not find that code.", 404);

    try {
        const result = await getSurvivorStatus(code);
        if (!result) return fail("NOT_FOUND", "We could not find that code.", 404);
        return ok({ status: result.status, updatedAt: result.updatedAt.toISOString() });
    } catch (error) {
        console.error("Status check failed:", error instanceof Error ? error.name : "unknown");
        return fail("SERVER_ERROR", "Something went wrong. Please try again.", 500);
    }
}