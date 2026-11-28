import "server-only";
import { hashPassword } from "./auth";
import { db } from "./db";

// The hidden account that audit rows use when no person is involved.
// It must never be listed, changed or switched on.
export const SYSTEM_USER_EMAIL = "system@safevoice.internal";

export type AccountRole = "CASE_WORKER" | "CAMP_ADMIN";

// Everyone in this camp except the hidden system account.
export async function listAccounts(campId: string) {
    return db.user.findMany({
        where: { campId, email: { not: SYSTEM_USER_EMAIL } },
        select: {
            id: true,
            displayName: true,
            email: true,
            role: true,
            isActive: true,
            lastLoginAt: true,
            createdAt: true,
        },
        orderBy: { createdAt: "asc" },
    });
}

export type AccountRow = Awaited<ReturnType<typeof listAccounts>>[number];

function isUniqueViolation(error: unknown): boolean {
    return (
        typeof error === "object" &&
        error !== null &&
        "code" in error &&
        (error as { code: unknown }).code === "P2002"
    );
}

export async function createAccount(
    campId: string,
    input: { displayName: string; email: string; password: string; role: AccountRole },
): Promise<{ ok: true; id: string } | { ok: false; code: "EMAIL_TAKEN" }> {
    const passwordHash = await hashPassword(input.password);
    try {
        const user = await db.user.create({
            data: {
                campId,
                email: input.email,
                displayName: input.displayName,
                role: input.role,
                passwordHash,
            },
            select: { id: true },
        });
        return { ok: true, id: user.id };
    } catch (error) {
        if (isUniqueViolation(error)) return { ok: false, code: "EMAIL_TAKEN" };
        throw error;
    }
}

// Switches an account on or off. Returns false if no such account exists in
// this camp. The camp is part of the query, so another camp's staff cannot be touched.
export async function setAccountActive(
    campId: string,
    id: string,
    isActive: boolean,
): Promise<boolean> {
    const result = await db.user.updateMany({
        where: { id, campId, email: { not: SYSTEM_USER_EMAIL } },
        data: { isActive },
    });
    return result.count > 0;
}