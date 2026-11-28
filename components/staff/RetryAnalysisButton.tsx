"use client";
// Calls the retry route, so it must run in the browser.

import { useRouter } from "next/navigation";
import { useState } from "react";

type State = "idle" | "working" | "started" | "error";

export function RetryAnalysisButton({ reportId }: { reportId: string }) {
    const router = useRouter();
    const [state, setState] = useState<State>("idle");

    async function retry() {
        setState("working");
        try {
            const response = await fetch(`/api/caseworker/reports/${reportId}/retry`, {
                method: "POST",
            });
            setState(response.ok ? "started" : "error");
        } catch {
            setState("error");
        }
    }

    if (state === "started") {
        return (
            <div className="mt-3 text-sm">
                <p>Analysis started. It takes up to a minute.</p>
                <button
                    type="button"
                    onClick={() => router.refresh()}
                    className="mt-2 min-h-11 rounded-lg border border-outline px-4 font-medium"
                >
                    Refresh
                </button>
            </div>
        );
    }

    return (
        <div className="mt-3">
            <button
                type="button"
                onClick={retry}
                disabled={state === "working"}
                className="min-h-11 rounded-lg bg-secondary px-4 text-sm font-semibold text-on-secondary disabled:opacity-60"
            >
                {state === "working" ? "Starting..." : "Retry analysis"}
            </button>
            {state === "error" && (
                <p role="alert" className="mt-2 text-sm text-on-error-container">
                    Could not start the analysis. Please try again.
                </p>
            )}
        </div>
    );
}