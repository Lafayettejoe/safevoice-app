import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import type { ReactNode } from "react";
import { CaseActions } from "../../../../components/staff/CaseActions";
import { RetryAnalysisButton } from "../../../../components/staff/RetryAnalysisButton";
import { RiskBadge } from "../../../../components/staff/RiskBadge";
import { writeAuditLog } from "../../../../lib/audit";
import { getCurrentUser } from "../../../../lib/auth";
import { formatDateTime } from "../../../../lib/format";
import { getReportDetail } from "../../../../lib/report-detail";
import {
    AGE_BAND_LABEL,
    incidentSummary,
    LANGUAGE_LABEL,
    RECENCY_LABEL,
    STATUS_LABEL,
    STATUS_UPDATE_LABEL,
    TIMING_OF_DAY_LABEL,
} from "../../../../lib/staff-labels";

function Card({ title, children }: { title: string; children: ReactNode }) {
    return (
        <section className="rounded-xl bg-surface-container-lowest p-4 shadow-sm md:p-5">
            <h2 className="text-base font-bold">{title}</h2>
            <div className="mt-3">{children}</div>
        </section>
    );
}

function Fact({ label, value }: { label: string; value: string }) {
    return (
        <div className="flex justify-between gap-4 border-b border-outline-variant py-2 text-sm last:border-b-0">
            <dt className="text-on-surface-variant">{label}</dt>
            <dd className="text-right font-medium">{value}</dd>
        </div>
    );
}

function formatDuration(seconds: number | null): string {
    if (seconds === null) return "Unknown";
    const minutes = Math.floor(seconds / 60);
    return `${minutes}:${String(seconds % 60).padStart(2, "0")}`;
}

export default async function ReportDetailPage({
    params,
}: {
    params: Promise<{ id: string }>;
}) {
    const user = await getCurrentUser();
    if (!user) redirect("/login");

    const { id } = await params;
    const report = await getReportDetail(user.campId, id);
    if (!report) notFound();

    // Opening a report is recorded. A failed audit write does not block the case worker.
    try {
        await writeAuditLog({
            userId: user.id,
            action: "REPORT_VIEWED",
            entityType: "Report",
            entityId: report.id,
        });
    } catch (error) {
        console.error("Audit write failed:", error instanceof Error ? error.name : "unknown");
    }

    const risk = report.humanRiskLevel ?? report.aiRiskLevel;
    const riskSource = report.humanRiskLevel ? "HUMAN" : report.aiRiskLevel ? "AI" : null;
    const canRetry =
        report.audioFileKey !== null &&
        (report.transcriptionStatus === "PENDING" ||
            report.transcriptionStatus === "FAILED");
    const canAct =
        report.assignedTo?.id === user.id || user.role === "CAMP_ADMIN";

    // Risk changes and pre-written updates, newest first.
    const history = [
        ...report.statusUpdates.map((update) => ({
            key: `s-${update.createdAt.toISOString()}-${update.status}`,
            at: update.createdAt,
            text: `Update shown to the survivor: ${STATUS_UPDATE_LABEL[update.status] ?? update.status}`,
        })),
        ...report.riskOverrides.map((change) => ({
            key: `r-${change.createdAt.toISOString()}`,
            at: change.createdAt,
            text: `${change.caseWorker.displayName} changed the risk from ${change.originalRisk ?? "none"} to ${change.overriddenTo}. Reason: ${change.reason}`,
        })),
    ].sort((a, b) => b.at.getTime() - a.at.getTime());

    return (
        <>
            <Link
                href="/inbox"
                className="inline-flex min-h-11 items-center text-sm font-medium text-secondary underline"
            >
                ← Back to inbox
            </Link>

            <div className="mt-2 flex flex-wrap items-center gap-3">
                <h1 className="font-mono text-2xl font-bold">{report.referenceCode}</h1>
                <RiskBadge level={risk} source={riskSource} />
                {report.childProtectionFlag && (
                    <span className="inline-flex items-center rounded-full bg-inverse-surface px-2.5 py-0.5 text-xs font-semibold text-inverse-on-surface">
                        Child protection
                    </span>
                )}
            </div>
            <p className="mt-1 text-sm text-on-surface-variant">
                {STATUS_LABEL[report.status] ?? report.status} · Submitted{" "}
                {formatDateTime(report.submittedAt)}
            </p>

            <div className="mt-6 grid gap-4 lg:grid-cols-3">
                <div className="flex flex-col gap-4 lg:col-span-2">
                    <Card title="Recording">
                        {report.audioFileKey ? (
                            <>
                                <audio
                                    controls
                                    preload="none"
                                    src={`/api/report/${report.id}/audio`}
                                    className="w-full"
                                />
                                <p className="mt-2 text-sm text-on-surface-variant">
                                    Length {formatDuration(report.audioDurationSeconds)}. Listen to
                                    the recording. It is what the survivor actually said.
                                </p>
                            </>
                        ) : (
                            <p className="text-sm text-on-surface-variant">No recording.</p>
                        )}
                    </Card>

                    <Card title="Transcript">
                        {report.transcriptionStatus === "COMPLETE" && report.transcriptText ? (
                            <>
                                <p className="mb-3 rounded-lg bg-surface-container px-3 py-2 text-sm">
                                    Made by a computer. It can be wrong, especially for Hausa.
                                    Always listen to the recording.
                                </p>
                                <p className="text-base leading-relaxed whitespace-pre-wrap">
                                    {report.transcriptText}
                                </p>
                            </>
                        ) : report.transcriptionStatus === "PROCESSING" ? (
                            <p className="text-sm text-on-surface-variant">
                                Being transcribed now. Refresh in a minute.
                            </p>
                        ) : (
                            <>
                                <p className="text-sm text-on-surface-variant">
                                    {report.transcriptionStatus === "FAILED"
                                        ? "The recording could not be transcribed. Listen to the recording."
                                        : "Not transcribed yet."}
                                </p>
                                {canRetry && <RetryAnalysisButton reportId={report.id} />}
                            </>
                        )}
                    </Card>

                    <Card title="Risk level">
                        {risk === null ? (
                            <p className="text-sm text-on-surface-variant">
                                No risk level yet. Read or listen to the report and decide.
                            </p>
                        ) : (
                            <>
                                <RiskBadge level={risk} source={riskSource} />
                                {report.aiRiskRationale && (
                                    <p className="mt-3 text-base">
                                        {riskSource === "HUMAN" && report.aiRiskLevel
                                            ? `The computer suggested ${report.aiRiskLevel.toLowerCase()} risk: `
                                            : ""}
                                        {report.aiRiskRationale}
                                    </p>
                                )}
                                <p className="mt-3 text-sm text-on-surface-variant">
                                    The level comes from a computer program and is only a
                                    suggestion. A case worker makes the decision.
                                </p>
                            </>
                        )}
                    </Card>
                </div>

                <div className="flex flex-col gap-4">
                    <Card title="Actions">
                        <CaseActions
                            reportId={report.id}
                            status={report.status}
                            assigneeName={report.assignedTo?.displayName ?? null}
                            canAct={canAct}
                            currentRisk={risk}
                        />
                    </Card>

                    <Card title="What the survivor chose">
                        <dl>
                            <Fact
                                label="Age group"
                                value={AGE_BAND_LABEL[report.survivorAgeBand] ?? report.survivorAgeBand}
                            />
                            <Fact label="What happened" value={incidentSummary(report.incidentTypes)} />
                            <Fact
                                label="Time of day"
                                value={report.timingOfDay ? (TIMING_OF_DAY_LABEL[report.timingOfDay] ?? report.timingOfDay) : "Not given"}
                            />
                            <Fact
                                label="How long ago"
                                value={report.timingRecency ? (RECENCY_LABEL[report.timingRecency] ?? report.timingRecency) : "Not given"}
                            />
                            <Fact
                                label="Language chosen"
                                value={LANGUAGE_LABEL[report.language] ?? report.language}
                            />
                        </dl>
                    </Card>

                    <Card title="Case">
                        <dl>
                            <Fact label="Status" value={STATUS_LABEL[report.status] ?? report.status} />
                            <Fact
                                label="Assigned to"
                                value={report.assignedTo?.displayName ?? "Nobody yet"}
                            />
                            {report.assignedAt && (
                                <Fact label="Assigned" value={formatDateTime(report.assignedAt)} />
                            )}
                            {report.closedAt && (
                                <Fact label="Closed" value={formatDateTime(report.closedAt)} />
                            )}
                            {report.closureReason && (
                                <Fact label="Reason" value={report.closureReason} />
                            )}
                        </dl>
                    </Card>

                    <Card title="History">
                        {history.length === 0 ? (
                            <p className="text-sm text-on-surface-variant">No activity yet.</p>
                        ) : (
                            <ul className="flex flex-col gap-3">
                                {history.map((item) => (
                                    <li key={item.key} className="text-sm">
                                        <p>{item.text}</p>
                                        <p className="text-xs text-on-surface-variant">
                                            {formatDateTime(item.at)}
                                        </p>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </Card>
                </div>
            </div>
        </>
    );
}