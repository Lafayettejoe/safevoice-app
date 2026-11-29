"use client";
// Holds what she typed and the answer in memory only. Nothing is saved on the device.

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { runPanicExit } from "../../lib/panic";
import { BrandMark } from "../shared/BrandMark";
import { useLanguage } from "./LanguageProvider";
import { SurvivorCard } from "./SurvivorCard";

type Result = { status: string; updatedAt: string };
type Problem = "notFound" | "rateLimited" | "generic" | null;

type StatusResponse = { data?: { status?: string; updatedAt?: string } };

// Only the day is shown, never the time.
function formatDay(iso: string, language: string): string {
    try {
        return new Intl.DateTimeFormat(language, {
            dateStyle: "long",
            timeZone: "Africa/Lagos",
        }).format(new Date(iso));
    } catch {
        return iso.slice(0, 10);
    }
}

export function StatusCheck() {
    const { language, t } = useLanguage();
    const [code, setCode] = useState("");
    const [checking, setChecking] = useState(false);
    const [problem, setProblem] = useState<Problem>(null);
    const [result, setResult] = useState<Result | null>(null);

    async function check(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        if (code.trim().length === 0) return;

        setChecking(true);
        setProblem(null);

        try {
            // The code goes in the request body, never in the web address, so it
            // does not end up in the browser history.
            const response = await fetch("/api/status", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ code }),
            });

            if (response.status === 404) {
                setProblem("notFound");
                return;
            }
            if (response.status === 429) {
                setProblem("rateLimited");
                return;
            }

            const body: StatusResponse = await response.json();
            if (response.ok && body.data?.status && body.data.updatedAt) {
                setResult({ status: body.data.status, updatedAt: body.data.updatedAt });
                return;
            }
            setProblem("generic");
        } catch {
            setProblem("generic");
        } finally {
            setChecking(false);
        }
    }

    function checkAnother() {
        setResult(null);
        setCode("");
        setProblem(null);
    }

    if (result) {
        return (
            <SurvivorCard lang={language}>
                <BrandMark />
                <h1 className="mt-4 mb-6 text-center text-lg font-bold">{t("status.title")}</h1>

                <p className="text-sm font-medium text-on-surface-variant">
                    {t("status.latest")}
                </p>
                <p className="mt-1 rounded-lg bg-surface-container px-3 py-3 text-lg font-semibold">
                    {t(`status.${result.status}`)}
                </p>
                <p className="mt-2 text-sm text-on-surface-variant">
                    {t("status.updatedLabel")}: {formatDay(result.updatedAt, language)}
                </p>

                <button
                    type="button"
                    onClick={checkAnother}
                    className="mt-6 min-h-11 w-full rounded-lg border border-outline px-4 text-base font-semibold"
                >
                    {t("status.again")}
                </button>
                <button
                    type="button"
                    onClick={() => void runPanicExit()}
                    className="mt-3 min-h-11 w-full rounded-lg bg-secondary px-4 text-base font-semibold text-on-secondary"
                >
                    {t("done.leave")}
                </button>
            </SurvivorCard>
        );
    }

    const message =
        problem === "notFound"
            ? t("status.notFound")
            : problem === "rateLimited"
                ? t("status.rateLimited")
                : problem === "generic"
                    ? t("error.generic")
                    : null;

    return (
        <SurvivorCard lang={language}>
            <BrandMark />
            <h1 className="mt-4 mb-2 text-center text-lg font-bold">{t("status.title")}</h1>
            <p className="mb-6 text-center text-base">{t("status.hint")}</p>

            <form onSubmit={check} noValidate>
                <label htmlFor="reference-code" className="text-sm font-medium">
                    {t("status.codeLabel")}
                </label>
                <input
                    id="reference-code"
                    type="text"
                    value={code}
                    onChange={(event) => setCode(event.target.value)}
                    autoComplete="off"
                    autoCapitalize="characters"
                    autoCorrect="off"
                    spellCheck={false}
                    maxLength={20}
                    placeholder="SVR-ABCD-WXYZ"
                    className="mt-1 min-h-11 w-full rounded-lg border border-outline bg-surface px-3 text-center font-mono text-xl tracking-wider"
                />

                {message && (
                    <p role="alert" className="mt-3 text-base text-on-error-container">
                        {message}
                    </p>
                )}

                <button
                    type="submit"
                    disabled={checking || code.trim().length === 0}
                    className="mt-4 min-h-11 w-full rounded-lg bg-secondary px-4 text-base font-semibold text-on-secondary disabled:opacity-60"
                >
                    {checking ? t("status.checking") : t("status.check")}
                </button>
            </form>

            <Link
                href="/"
                className="mt-4 flex min-h-11 items-center justify-center text-base font-medium underline"
            >
                {t("status.home")}
            </Link>
        </SurvivorCard>
    );
}