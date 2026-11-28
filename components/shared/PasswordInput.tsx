"use client";
// Remembers whether the password is visible, so it runs in the browser.

import { useState } from "react";

type Props = {
    id: string;
    value: string;
    onChange: (value: string) => void;
    autoComplete: string;
    name?: string;
    placeholder?: string;
    describedBy?: string;
    required?: boolean;
    // Lets a form use its own field styling. It must leave room on the right
    // (pr-12) for the eye button.
    inputClassName?: string;
};

const DEFAULT_INPUT_CLASS =
    "min-h-11 w-full rounded-lg border border-outline bg-surface pr-12 pl-3 text-base";

// A password field with an eye button to show or hide what was typed.
export function PasswordInput({
    id,
    value,
    onChange,
    autoComplete,
    name,
    placeholder,
    describedBy,
    required,
    inputClassName = DEFAULT_INPUT_CLASS,
}: Props) {
    const [visible, setVisible] = useState(false);

    return (
        <div className="relative">
            <input
                id={id}
                name={name}
                type={visible ? "text" : "password"}
                value={value}
                onChange={(event) => onChange(event.target.value)}
                autoComplete={autoComplete}
                placeholder={placeholder}
                aria-describedby={describedBy}
                required={required}
                className={inputClassName}
            />
            <button
                type="button"
                onClick={() => setVisible((current) => !current)}
                aria-label={visible ? "Hide password" : "Show password"}
                aria-pressed={visible}
                className="absolute top-0 right-0 flex h-11 w-11 items-center justify-center rounded-lg text-on-surface-variant hover:text-on-surface focus-visible:outline-2 focus-visible:outline-tertiary"
            >
                <svg
                    aria-hidden="true"
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                >
                    {visible ? (
                        <>
                            <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
                            <line x1="1" y1="1" x2="23" y2="23" />
                        </>
                    ) : (
                        <>
                            <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                            <circle cx="12" cy="12" r="3" />
                        </>
                    )}
                </svg>
            </button>
        </div>
    );
}