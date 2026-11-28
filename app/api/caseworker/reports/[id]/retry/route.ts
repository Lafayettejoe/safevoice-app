import { after } from "next/server";
import { processReport } from "../../../../../../lib/ai/process-report";
import { fail, ok } from "../../../../../../lib/api-response";
import { writeAuditLog } from "../../../../../../lib/audit";
import { getCurrentUser } from "../../../../../../lib/auth";
import { db } from "../../../../../../lib/db";

// The transcription and risk check run after the response and count toward this.
export const maxDuration = 60;

// Runs the transcription and risk check again for a report that was never
// analysed or whose analysis failed.
export async function POST(
    _request: Request,
    { params }: { params: Promise<{ id: string }> },
) {
    const user = await getCurrentUser();
    if (!user) return fail("UNAUTHENTICATED", "Please log in.", 401);

    const { id } = await params;

    const report = await db.report.findFirst({
        where: { id, campId: user.campId },
        select: { audioFileKey: true, transcriptionStatus: true },
    });
    if (!report) return fail("NOT_FOUND", "Report not found.", 404);
    if (!report.audioFileKey) {
        return fail("NO_AUDIO", "This report has no recording.", 409);
    }
    if (
        report.transcriptionStatus !== "PENDING" &&
        report.transcriptionStatus !== "FAILED"
    ) {
        return fail(
            "NOT_RETRYABLE",
            "This report was already analysed or is being analysed.",
            409,
        );
    }

    await writeAuditLog({
        userId: user.id,
        action: "REPORT_ANALYSIS_RETRIED",
        entityType: "Report",
        entityId: id,
    });

    after(async () => {
        try {
            await processReport(id);
        } catch (error) {
            console.error("AI processing failed:", error instanceof Error ? error.name : "unknown");
        }
    });

    return ok({ started: true }, 202);
}