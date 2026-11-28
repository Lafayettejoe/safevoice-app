import { fail } from "../../../../../lib/api-response";
import { writeAuditLog } from "../../../../../lib/audit";
import { getCurrentUser } from "../../../../../lib/auth";
import { db } from "../../../../../lib/db";
import { getAudio } from "../../../../../lib/storage";

// Streams a recording to a logged-in case worker of the same camp.
// The recording is never public. The proxy gate also covers this path.
export async function GET(
    request: Request,
    { params }: { params: Promise<{ id: string }> },
) {
    const user = await getCurrentUser();
    if (!user) return fail("UNAUTHENTICATED", "Please log in.", 401);

    const { id } = await params;

    const report = await db.report.findFirst({
        where: { id, campId: user.campId },
        select: { audioFileKey: true },
    });
    if (!report?.audioFileKey) {
        return fail("NOT_FOUND", "Recording not found.", 404);
    }

    let audio;
    try {
        audio = await getAudio(report.audioFileKey);
    } catch {
        return fail("STORAGE_FAILED", "The recording could not be loaded.", 502);
    }

    // A browser asks for the same file in several pieces. Log the first one only.
    const rangeHeader = request.headers.get("range");
    const isFirstRequest = !rangeHeader || rangeHeader.startsWith("bytes=0-");
    if (isFirstRequest) {
        try {
            await writeAuditLog({
                userId: user.id,
                action: "REPORT_AUDIO_PLAYED",
                entityType: "Report",
                entityId: id,
            });
        } catch (error) {
            console.error("Audit write failed:", error instanceof Error ? error.name : "unknown");
        }
    }

    // A fresh copy that Response accepts as a body.
    const bytes = new Uint8Array(audio.body.byteLength);
    bytes.set(audio.body);
    const total = bytes.byteLength;

    const baseHeaders = {
        "Content-Type": audio.contentType,
        "Accept-Ranges": "bytes",
        "Cache-Control": "private, no-store",
        "X-Content-Type-Options": "nosniff",
    };

    // Lets the player jump around in the recording.
    const match = rangeHeader ? /^bytes=(\d*)-(\d*)$/.exec(rangeHeader) : null;
    if (match && (match[1] || match[2])) {
        let start: number;
        let end: number;
        if (match[1]) {
            start = Number(match[1]);
            end = match[2] ? Number(match[2]) : total - 1;
        } else {
            // "bytes=-500" means the last 500 bytes.
            start = Math.max(total - Number(match[2]), 0);
            end = total - 1;
        }
        end = Math.min(end, total - 1);

        if (start > end || start >= total) {
            return new Response(null, {
                status: 416,
                headers: { ...baseHeaders, "Content-Range": `bytes */${total}` },
            });
        }

        const chunk = bytes.slice(start, end + 1);
        return new Response(chunk, {
            status: 206,
            headers: {
                ...baseHeaders,
                "Content-Range": `bytes ${start}-${end}/${total}`,
                "Content-Length": String(chunk.byteLength),
            },
        });
    }

    return new Response(bytes, {
        status: 200,
        headers: { ...baseHeaders, "Content-Length": String(total) },
    });
}