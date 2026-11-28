import { z } from "zod";
import { fail, ok } from "../../../../../../lib/api-response";
import { writeAuditLog } from "../../../../../../lib/audit";
import { getCurrentUser } from "../../../../../../lib/auth";
import { db } from "../../../../../../lib/db";

const reason = z
    .string()
    .trim()
    .min(10, "Please give a reason of at least 10 characters.")
    .max(500, "The reason is too long (500 characters at most).");

const bodySchema = z.discriminatedUnion("action", [
    z.object({ action: z.literal("take") }),
    z.object({
        action: z.literal("override_risk"),
        level: z.enum(["LOW", "MEDIUM", "HIGH"]),
        reason,
    }),
    z.object({ action: z.literal("close"), reason }),
]);

function isRecordNotFound(error: unknown): boolean {
    return (
        typeof error === "object" &&
        error !== null &&
        "code" in error &&
        (error as { code: unknown }).code === "P2025"
    );
}

// Take a case, change its risk level, or close it.
export async function POST(
    request: Request,
    { params }: { params: Promise<{ id: string }> },
) {
    const user = await getCurrentUser();
    if (!user) return fail("UNAUTHENTICATED", "Please log in.", 401);

    let raw: unknown;
    try {
        raw = await request.json();
    } catch {
        return fail("BAD_REQUEST", "The request could not be read.", 400);
    }
    const parsed = bodySchema.safeParse(raw);
    if (!parsed.success) {
        return fail(
            "VALIDATION_ERROR",
            parsed.error.issues[0]?.message ?? "Check what you entered.",
            400,
        );
    }
    const input = parsed.data;

    const { id } = await params;
    const report = await db.report.findFirst({
        where: { id, campId: user.campId },
        select: {
            status: true,
            aiRiskLevel: true,
            humanRiskLevel: true,
            assignedTo: { select: { id: true } },
        },
    });
    if (!report) return fail("NOT_FOUND", "Report not found.", 404);
    if (report.status === "CLOSED") {
        return fail("CASE_CLOSED", "This case is already closed.", 409);
    }

    if (input.action === "take") {
        if (report.status !== "NEW") {
            return fail("ALREADY_TAKEN", "Someone has already taken this case.", 409);
        }
        try {
            // "status: NEW" in the where makes sure two people cannot both take it.
            await db.report.update({
                where: { id, status: "NEW" },
                data: {
                    status: "IN_PROGRESS",
                    assignedAt: new Date(),
                    assignedTo: { connect: { id: user.id } },
                    statusUpdates: { create: { status: "CASE_ASSIGNED" } },
                },
            });
        } catch (error) {
            if (isRecordNotFound(error)) {
                return fail("ALREADY_TAKEN", "Someone has already taken this case.", 409);
            }
            throw error;
        }
        await audit(user.id, "REPORT_ASSIGNED", id);
        return ok({ done: true });
    }

    // Changing the risk or closing is for the case worker who took the case,
    // or a camp administrator.
    if (report.status === "NEW") {
        return fail("TAKE_FIRST", "Take the case first.", 409);
    }
    if (report.assignedTo?.id !== user.id && user.role !== "CAMP_ADMIN") {
        return fail(
            "NOT_YOUR_CASE",
            "Only the case worker who took this case, or an administrator, can do this.",
            403,
        );
    }

    if (input.action === "override_risk") {
        const current = report.humanRiskLevel ?? report.aiRiskLevel;
        if (current === input.level) {
            return fail("SAME_LEVEL", "The risk level is already set to that.", 409);
        }
        await db.report.update({
            where: { id },
            data: {
                humanRiskLevel: input.level,
                riskOverrides: {
                    create: {
                        originalRisk: current,
                        overriddenTo: input.level,
                        reason: input.reason,
                        caseWorker: { connect: { id: user.id } },
                    },
                },
            },
        });
        // The reason is free text, so it is not put in the audit log.
        await audit(user.id, "REPORT_RISK_CHANGED", id, {
            fromRisk: current ?? "NONE",
            toRisk: input.level,
        });
        return ok({ done: true });
    }

    // close
    await db.report.update({
        where: { id },
        data: {
            status: "CLOSED",
            closedAt: new Date(),
            closureReason: input.reason,
            statusUpdates: { create: { status: "CASE_CLOSED" } },
        },
    });
    await audit(user.id, "REPORT_CLOSED", id);
    return ok({ done: true });
}

// The action already happened, so a failed audit write is logged, not shown.
async function audit(
    userId: string,
    action: string,
    entityId: string,
    metadata?: Record<string, string>,
) {
    try {
        await writeAuditLog({ userId, action, entityType: "Report", entityId, metadata });
    } catch (error) {
        console.error("Audit write failed:", error instanceof Error ? error.name : "unknown");
    }
}