import "server-only";
import { writeAuditLog } from "./audit";
import { db } from "./db";
import { deleteAudio } from "./storage";

// How many reports one run handles, so a run always finishes in time.
const BATCH_SIZE = 25;
const ONE_DAY_MS = 24 * 60 * 60 * 1000;

export type DeletionResult = {
    found: number;
    deleted: number;
    failed: number;
    moreWaiting: boolean;
    oldTokensRemoved: number;
};

// Permanently deletes reports whose retention time has passed.
// The audio goes first. If that fails, the report stays and is tried again
// on the next run, so a recording is never left behind with no record of it.
export async function deleteExpiredReports(): Promise<DeletionResult> {
    const now = new Date();

    const expired = await db.report.findMany({
        where: { scheduledDeletionAt: { lte: now }, deletionHeld: false },
        select: { id: true, audioFileKey: true, sessionToken: true },
        orderBy: { scheduledDeletionAt: "asc" },
        take: BATCH_SIZE,
    });

    let deleted = 0;
    let failed = 0;

    for (const report of expired) {
        try {
            if (report.audioFileKey) {
                await deleteAudio(report.audioFileKey);
            }

            // Nothing in the schema cascades, so the linked rows go first.
            // All of it happens together or not at all.
            await db.$transaction([
                db.referral.deleteMany({ where: { reportId: report.id } }),
                db.riskOverride.deleteMany({ where: { reportId: report.id } }),
                db.reportStatusUpdate.deleteMany({ where: { reportId: report.id } }),
                db.escalationLog.deleteMany({ where: { reportId: report.id } }),
                db.survivorIdentity.deleteMany({ where: { reportId: report.id } }),
                db.survivorContact.deleteMany({ where: { reportId: report.id } }),
                db.consentRecord.deleteMany({ where: { sessionToken: report.sessionToken } }),
                db.anonymousSessionToken.deleteMany({ where: { token: report.sessionToken } }),
                db.report.delete({ where: { id: report.id } }),
            ]);
            deleted += 1;
        } catch (error) {
            failed += 1;
            console.error("Report deletion failed:", error instanceof Error ? error.name : "unknown");
            continue;
        }

        // The report is already gone, so a failed audit write is only logged.
        try {
            await writeAuditLog({
                action: "REPORT_AUTO_DELETED",
                entityType: "Report",
                entityId: report.id,
                metadata: { cause: "RETENTION_EXPIRED" },
            });
        } catch (error) {
            console.error("Audit write failed:", error instanceof Error ? error.name : "unknown");
        }
    }

    // Session tokens that expired more than a day ago are no use to anyone.
    const oldTokens = await db.anonymousSessionToken.deleteMany({
        where: { expiresAt: { lt: new Date(now.getTime() - ONE_DAY_MS) } },
    });

    return {
        found: expired.length,
        deleted,
        failed,
        moreWaiting: expired.length === BATCH_SIZE,
        oldTokensRemoved: oldTokens.count,
    };
}