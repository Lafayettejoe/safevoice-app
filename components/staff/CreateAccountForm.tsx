"use client";
// Reacts to every keystroke (the checklist) and submits the form.

import { useRouter } from "next/navigation";
import { useState } from "react";
import { PASSWORD_RULES, passwordMeetsRules } from "../../lib/password-rules";
import { PasswordInput } from "../shared/PasswordInput";

function Check({ met }: { met: boolean }) {
    return (
        <span
            aria-hidden="true"
            className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full ${met
                ? "bg-secondary text-on-secondary"
                : "border border-outline text-transparent"
                }`}
        >
            <svg
                width="12"
                height="12"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="3.5"
                strokeLinecap="round"
                strokeLinejoin="round"
            >
                <path d="M5 12.5l4.5 4.5L19 7.5" />
            </svg>
        </span>
    );
}

const inputClass =
    "min-h-11 w-full rounded-lg border border-outline bg-surface px-3 text-base";

export function CreateAccountForm() {
    const router = useRouter();
    const [displayName, setDisplayName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [role, setRole] = useState("CASE_WORKER");
    const [working, setWorking] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [created, setCreated] = useState<string | null>(null);

    const ready =
        displayName.trim().length >= 2 && email.trim().length > 0 && passwordMeetsRules(password);

    async function submit(event: React.FormEvent) {
        event.preventDefault();
        setWorking(true);
        setError(null);
        setCreated(null);

        try {
            const response = await fetch("/api/admin/accounts", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ displayName, email, password, role }),
            });
            if (!response.ok) {
                const data = await response.json().catch(() => null);
                setError(data?.error?.message ?? "Something went wrong. Please try again.");
                return;
            }
            setCreated(displayName.trim());
            setDisplayName("");
            setEmail("");
            setPassword("");
            setRole("CASE_WORKER");
            router.refresh();
        } catch {
            setError("Could not reach the server. Check your connection and try again.");
        } finally {
            setWorking(false);
        }
    }

    return (
        <form onSubmit={submit} className="flex flex-col gap-3" noValidate>
            <label className="text-sm font-medium" htmlFor="account-name">
                Full name
            </label>
            <input
                id="account-name"
                type="text"
                autoComplete="off"
                value={displayName}
                onChange={(event) => setDisplayName(event.target.value)}
                maxLength={80}
                className={inputClass}
            />

            <label className="text-sm font-medium" htmlFor="account-email">
                Email address
            </label>
            <input
                id="account-email"
                type="email"
                autoComplete="off"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                maxLength={254}
                className={inputClass}
            />

            <label className="text-sm font-medium" htmlFor="account-role">
                Role
            </label>
            <div className="relative">
                <select
                    id="account-role"
                    value={role}
                    onChange={(event) => setRole(event.target.value)}
                    className="min-h-11 w-full appearance-none rounded-lg border border-outline bg-surface pr-10 pl-3 text-base"
                >
                    <option value="CASE_WORKER">Case worker</option>
                    <option value="CAMP_ADMIN">Camp administrator</option>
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

            <label className="text-sm font-medium" htmlFor="account-password">
                Password
            </label>
            <PasswordInput
                id="account-password"
                value={password}
                onChange={setPassword}
                autoComplete="new-password"
                describedBy="password-rules"
            />

            <ul id="password-rules" className="flex flex-col gap-1.5">
                {PASSWORD_RULES.map((rule) => {
                    const met = rule.test(password);
                    return (
                        <li key={rule.id} className="flex items-center gap-2 text-sm">
                            <Check met={met} />
                            <span className={met ? "font-medium" : "text-on-surface-variant"}>
                                {rule.label}
                            </span>
                            <span className="sr-only">{met ? "(met)" : "(not met)"}</span>
                        </li>
                    );
                })}
            </ul>

            <button
                type="submit"
                disabled={working || !ready}
                className="min-h-11 rounded-lg bg-secondary px-4 text-sm font-semibold text-on-secondary disabled:opacity-60"
            >
                {working ? "Creating..." : "Create account"}
            </button>

            {error && (
                <p role="alert" className="text-sm text-on-error-container">
                    {error}
                </p>
            )}
            {created && (
                <p role="status" className="text-sm">
                    Account created for {created}. Give them the password in person. Do not
                    send it in a chat or email.
                </p>
            )}
        </form>
    );
}