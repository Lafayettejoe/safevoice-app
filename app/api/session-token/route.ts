import { fail, ok } from "../../../lib/api-response";
import { getClientIp } from "../../../lib/client-ip";
import { isRateLimited } from "../../../lib/rate-limit";
import { issueSessionToken } from "../../../lib/session";

// Many people in a camp can share one phone network, so this is generous.
// It only stops a script that opens sessions in bulk.
const WINDOW_MS = 15 * 60 * 1000;
const MAX_SESSIONS_PER_IP = 40;

export async function POST(request: Request) {
    if (isRateLimited(`session-ip:${getClientIp(request)}`, MAX_SESSIONS_PER_IP, WINDOW_MS)) {
        return fail(
            "RATE_LIMITED",
            "Too many people are using this network right now. Please wait a few minutes and try again.",
            429,
        );
    }

    const result = await issueSessionToken();

    if (!result.ok) {
        return fail(
            "CAMP_NOT_CONFIGURED",
            "This SafeVoice site is not set up yet.",
            503,
        );
    }

    return ok(
        {
            token: result.token,
            expiresAt: result.expiresAt.toISOString(),
            defaultLanguage: result.defaultLanguage,
            panicRedirectUrl: result.panicRedirectUrl,
        },
        201,
    );
}