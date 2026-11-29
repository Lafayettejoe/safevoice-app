import "server-only";
import { db } from "./db";

// Turns what a survivor typed into the stored format, or null if it cannot
// be a reference code. Capitals, spaces and missing dashes are all fine.
export function normalizeReferenceCode(input: string): string | null {
    const cleaned = input.toUpperCase().replace(/[^A-Z0-9]/g, "");
    const match = /^SVR([A-Z0-9]{4})([A-Z0-9]{4})$/.exec(cleaned);
    return match ? `SVR-${match[1]}-${match[2]}` : null;
}

// The latest pre-written update for a report, and nothing else about it.
export async function getSurvivorStatus(referenceCode: string) {
    const update = await db.reportStatusUpdate.findFirst({
        where: { report: { referenceCode } },
        orderBy: { createdAt: "desc" },
        select: { status: true, createdAt: true },
    });
    return update ? { status: update.status, updatedAt: update.createdAt } : null;
}