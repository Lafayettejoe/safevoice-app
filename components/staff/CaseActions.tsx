"use client";
// Buttons and forms that change a case, so this runs in the browser.

import { useRouter } from "next/navigation";
import { useState } from "react";

type Props = {
    reportId: string;
    status: string;
    assigneeName: string | null;
    canAct: boolean;
    currentRisk: string | null;
};

type Panel = "none" | "risk" | "close";

const LEVELS = [
    { value: "LOW", label: "Low" },
    { value: "MEDIUM", label: "Medium" },
    { value: "HIGH", label: "High" },
];

// Returns an error message, or null when it worked.
async function sendAction(
    reportId: string,
    body: Record<string, string>,
): Promise<string | null> {
    try {
        const response = await fetch(`/api/caseworker/reports/${reportId}/action`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(body),
        });
        if (response.ok) return null;
        const data = await response.json().catch(() => null);
        return data?.error?.message ?? "Something went wrong. Please try again.";
    } catch {
        return "Could not reach the server. Check your connection and try again.";
    }
}

export function CaseActions({ reportId, status, assigneeName, canAct, currentRisk }: Props) {
    const router = useRouter();
    const [panel, setPanel] = useState<Panel>("none");
    const [level, setLevel] = useState(currentRisk ?? "MEDIUM");
    const [reason, setReason] = useState("");
    const [working, setWorking] = useState(false);
    const [error, setError] = useState<string | null>(null);

    async function run(body: Record<string, string>) {
        setWorking(true);
        setError(null);
        const message = await sendAction(reportId, body);
        setWorking(false);
        if (message) {
            setError(message);
            return;
        }
        setPanel("none");
        setReason("");
        router.refresh();
    }

    if (status === "CLOSED") {
        return <p className="text-sm text-on-surface-variant">This case is closed.</p>;
    }

    if (status === "NEW") {
        return (
            <div>
                <button
                    type="button"
                    onClick={() => run({ action: "take" })}
                    disabled={working}
                    className="min-h-11 w-full rounded-lg bg-secondary px-4 text-sm font-semibold text-on-secondary disabled:opacity-60"
                >
                    {working ? "Taking..." : "Take this case"}
                </button>
                <p className="mt-2 text-sm text-on-surface-variant">
                    Taking a case makes you responsible for it.
                </p>
                {error && (
                    <p role="alert" className="mt-2 text-sm text-on-error-container">
                        {error}
                    </p>
                )}
            </div>
        );
    }

    if (!canAct) {
        return (
            <p className="text-sm text-on-surface-variant">
                This case was taken by {assigneeName ?? "another case worker"}. Only they, or
                an administrator, can change the risk or close it.
            </p>
        );
    }

    return (
        <div className="flex flex-col gap-3">
            {panel === "none" && (
                <>
                    <button
                        type="button"
                        onClick={() => {
                            setError(null);
                            setPanel("risk");
                        }}
                        className="min-h-11 rounded-lg border border-outline px-4 text-sm font-semibold"
                    >
                        Change risk level
                    </button>
                    <button
                        type="button"
                        onClick={() => {
                            setError(null);
                            setPanel("close");
                        }}
                        className="min-h-11 rounded-lg border border-outline px-4 text-sm font-semibold"
                    >
                        Close case
                    </button>
                </>
            )}

            {panel === "risk" && (
                <form
                    onSubmit={(event) => {
                        event.preventDefault();
                        run({ action: "override_risk", level, reason });
                    }}
                    className="flex flex-col gap-3"
                >
                    <label className="text-sm font-medium" htmlFor="risk-level">
                        New risk level
                    </label>
                    <div className="relative">
                        <select
                            id="risk-level"
                            value={level}
                            onChange={(event) => setLevel(event.target.value)}
                            className="min-h-11 w-full appearance-none rounded-lg border border-outline bg-surface pr-10 pl-3 text-base"
                        >
                            {LEVELS.map((item) => (
                                <option key={item.value} value={item.value}>
                                    {item.label}
                                </option>
                            ))}
                        </select>
                        <svg
                            aria-hidden="true"
                            viewBox="0 0 20 20"
                            className="pointer-events-none absolute top-1/2 right-3 h-5 w-5 -translate-y-1/2 text-on-surface-variant"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                        >
                            <path d="M5 8l5 5 5-5" />
                        </svg>
                    </div>
                    <label className="text-sm font-medium" htmlFor="risk-reason">
                        Why are you changing it?
                    </label>
                    <textarea
                        id="risk-reason"
                        value={reason}
                        onChange={(event) => setReason(event.target.value)}
                        rows={3}
                        maxLength={500}
                        required
                        className="rounded-lg border border-outline bg-surface px-3 py-2 text-base"
                    />
                    <div className="flex gap-2">
                        <button
                            type="submit"
                            disabled={working}
                            className="min-h-11 flex-1 rounded-lg bg-secondary px-4 text-sm font-semibold text-on-secondary disabled:opacity-60"
                        >
                            {working ? "Saving..." : "Save"}
                        </button>
                        <button
                            type="button"
                            onClick={() => setPanel("none")}
                            className="min-h-11 rounded-lg border border-outline px-4 text-sm font-medium"
                        >
                            Cancel
                        </button>
                    </div>
                </form>
            )}

            {panel === "close" && (
                <form
                    onSubmit={(event) => {
                        event.preventDefault();
                        run({ action: "close", reason });
                    }}
                    className="flex flex-col gap-3"
                >
                    <label className="text-sm font-medium" htmlFor="close-reason">
                        Why is this case being closed?
                    </label>
                    <textarea
                        id="close-reason"
                        value={reason}
                        onChange={(event) => setReason(event.target.value)}
                        rows={3}
                        maxLength={500}
                        required
                        className="rounded-lg border border-outline bg-surface px-3 py-2 text-base"
                    />
                    <p className="text-sm text-on-surface-variant">
                        The survivor will see &ldquo;Case closed&rdquo; when she checks her code.
                        A closed case cannot be changed.
                    </p>
                    <div className="flex gap-2">
                        <button
                            type="submit"
                            disabled={working}
                            className="min-h-11 flex-1 rounded-lg bg-secondary px-4 text-sm font-semibold text-on-secondary disabled:opacity-60"
                        >
                            {working ? "Closing..." : "Close case"}
                        </button>
                        <button
                            type="button"
                            onClick={() => setPanel("none")}
                            className="min-h-11 rounded-lg border border-outline px-4 text-sm font-medium"
                        >
                            Cancel
                        </button>
                    </div>
                </form>
            )}

            {error && (
                <p role="alert" className="text-sm text-on-error-container">
                    {error}
                </p>
            )}
        </div>
    );
}