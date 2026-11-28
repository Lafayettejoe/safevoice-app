import "server-only";
import { db } from "./db";

// One report, only if it belongs to this camp. Returns null otherwise, so a
// case worker cannot open another camp's report by guessing an id.
// aiRiskRationale is deliberately not selected: it is for audit only.
export async function getReportDetail(campId: string, id: string) {
    return db.report.findFirst({
        where: { id, campId },
        select: {
            id: true,
            referenceCode: true,
            submittedAt: true,
            status: true,
            survivorAgeBand: true,
            isMinor: true,
            childProtectionFlag: true,
            incidentTypes: true,
            timingOfDay: true,
            timingRecency: true,
            language: true,
            audioFileKey: true,
            audioDurationSeconds: true,
            transcriptionStatus: true,
            transcriptText: true,
            aiClassificationStatus: true,
            aiRiskLevel: true,
            humanRiskLevel: true,
            assignedAt: true,
            closedAt: true,
            closureReason: true,
            assignedTo: { select: { id: true, displayName: true } },
            statusUpdates: {
                select: { status: true, createdAt: true },
                orderBy: { createdAt: "desc" },
            },
            riskOverrides: {
                select: {
                    originalRisk: true,
                    overriddenTo: true,
                    reason: true,
                    createdAt: true,
                    caseWorker: { select: { displayName: true } },
                },
                orderBy: { createdAt: "desc" },
            },
        },
    });
}

export type ReportDetail = NonNullable<Awaited<ReturnType<typeof getReportDetail>>>;