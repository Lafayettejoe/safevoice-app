"use client";
// Switches an account on or off.

import { useRouter } from "next/navigation";
import { useState } from "react";

export function AccountActiveButton({
    id,
    name,
    isActive,
}: {
    id: string;
    name: string;
    isActive: boolean;
}) {
    const router = useRouter();
    const [confirming, setConfirming] = useState(false);
    const [working, setWorking] = useState(false);
    const [error, setError] = useState<string | null>(null);

    async function change(nextActive: boolean) {
        setWorking(true);
        setError(null);
        try {
            const response = await fetch("/api/admin/accounts", {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ id, isActive: nextActive }),
            });
            if (!response.ok) {
                const data = await response.json().catch(() => null);
                setError(data?.error?.message ?? "Something went wrong.");
                return;
            }
            setConfirming(false);
            router.refresh();
        } catch {
            setError("Could not reach the server.");
        } finally {
            setWorking(false);
        }
    }

    if (!isActive) {
        return (
            <div>
                <button
                    type="button"
                    onClick={() => change(true)}
                    disabled={working}
                    aria-label={`Reactivate ${name}`}
                    className="min-h-11 rounded-lg border border-outline px-3 text-sm font-medium disabled:opacity-60"
                >
                    {working ? "Saving..." : "Reactivate"}
                </button>
                {error && (
                    <p role="alert" className="mt-1 text-xs text-on-error-container">
                        {error}
                    </p>
                )}
            </div>
        );
    }

    if (confirming) {
        return (
            <div>
                <div className="flex gap-2">
                    <button
                        type="button"
                        onClick={() => change(false)}
                        disabled={working}
                        aria-label={`Confirm deactivating ${name}`}
                        className="min-h-11 rounded-lg bg-secondary px-3 text-sm font-semibold text-on-secondary disabled:opacity-60"
                    >
                        {working ? "Saving..." : "Confirm"}
                    </button>
                    <button
                        type="button"
                        onClick={() => setConfirming(false)}
                        className="min-h-11 rounded-lg border border-outline px-3 text-sm font-medium"
                    >
                        Cancel
                    </button>
                </div>
                {error && (
                    <p role="alert" className="mt-1 text-xs text-on-error-container">
                        {error}
                    </p>
                )}
            </div>
        );
    }

    return (
        <button
            type="button"
            onClick={() => setConfirming(true)}
            aria-label={`Deactivate ${name}`}
            className="min-h-11 rounded-lg border border-outline px-3 text-sm font-medium"
        >
            Deactivate
        </button>
    );
}