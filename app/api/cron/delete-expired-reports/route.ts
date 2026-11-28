import { timingSafeEqual } from "node:crypto";
import { fail, ok } from "../../../../lib/api-response";
import { deleteExpiredReports } from "../../../../lib/deletion";

// A run can take a while when many reports are waiting.
export const maxDuration = 60;

// The check is done in a way that does not leak how much of the secret matched.
function secretMatches(header: string | null, secret: string): boolean {
    const expected = Buffer.from(`Bearer ${secret}`);
    const given = Buffer.from(header ?? "");
    return given.length === expected.length && timingSafeEqual(given, expected);
}

// Called once a day by the scheduler. It is not behind the staff login, so
// the secret is the only thing protecting it. With no secret set, it is off.
export async function GET(request: Request) {
    const secret = process.env.CRON_SECRET;
    if (!secret || secret.length < 16) {
        return fail("NOT_CONFIGURED", "The deletion job is not set up.", 503);
    }
    if (!secretMatches(request.headers.get("authorization"), secret)) {
        return fail("UNAUTHORIZED", "Not allowed.", 401);
    }

    try {
        const result = await deleteExpiredReports();
        return ok(result);
    } catch (error) {
        console.error("Deletion job failed:", error instanceof Error ? error.name : "unknown");
        return fail("DELETION_FAILED", "The deletion job failed.", 500);
    }
}