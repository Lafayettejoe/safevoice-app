"use client";
// Menu bar, footer, light/dark switch and language switch for the public pages.
// Runs in the browser because it reads the saved language and theme.

import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";
import { getLandingContent } from "../../lib/landing-content";
import { enabledLanguages, isEnabledLanguage, LANGUAGE_LABELS } from "../../lib/languages";
import { readStoredLanguage } from "../../lib/survivor-storage";
import { BrandMark } from "../shared/BrandMark";
import { useLanguage } from "../survivor/LanguageProvider";

type Theme = "light" | "dark";

// sessionStorage, not localStorage: it is cleared when the tab closes, so the
// page leaves nothing behind on a shared phone.
const THEME_KEY = "sv_theme";

const navLink =
    "inline-flex min-h-11 items-center text-[0.95rem] text-lp-mute hover:text-lp-fg";
const ctaButton =
    "inline-flex h-11 items-center rounded-full bg-lp-acc px-6 text-sm font-medium text-lp-onacc";

function ThemeIcons() {
    return (
        <>
            <svg
                className="icon-moon"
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
                <path d="M21 12.8A9 9 0 1111.2 3a7 7 0 009.8 9.8z" />
            </svg>
            <svg
                className="icon-sun"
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
                <circle cx="12" cy="12" r="4" />
                <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
            </svg>
        </>
    );
}

export function SiteShell({ children }: { children: ReactNode }) {
    const { language, setLanguage } = useLanguage();
    const c = getLandingContent(language);

    // null means "follow the phone or browser setting".
    const [theme, setTheme] = useState<Theme | null>(null);
    const [menuOpen, setMenuOpen] = useState(false);

    // First visit: the public page opens in Hausa.
    useEffect(() => {
        if (readStoredLanguage() === null && isEnabledLanguage("ha")) {
            setLanguage("ha");
        }
    }, [setLanguage]);

    useEffect(() => {
        try {
            const saved = sessionStorage.getItem(THEME_KEY);
            // eslint-disable-next-line react-hooks/set-state-in-effect -- saved choice can only be read in the browser, after the page loads
            if (saved === "light" || saved === "dark") setTheme(saved);
        } catch {
            // Storage can be blocked. The page still follows the system setting.
        }
    }, []);

    useEffect(() => {
        if (!menuOpen) return;
        function onKey(event: KeyboardEvent) {
            if (event.key === "Escape") setMenuOpen(false);
        }
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, [menuOpen]);

    function toggleTheme() {
        let systemDark = false;
        try {
            systemDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
        } catch {
            // Treat as light.
        }
        const current: Theme = theme ?? (systemDark ? "dark" : "light");
        const next: Theme = current === "dark" ? "light" : "dark";
        setTheme(next);
        try {
            sessionStorage.setItem(THEME_KEY, next);
        } catch {
            // Not saved, but the switch still works for this visit.
        }
    }

    const otherLanguages = enabledLanguages().filter((code) => code !== language);

    const links = [
        { href: "/#about", label: c.nav.about },
        { href: "/#how-it-works", label: c.nav.how },
        { href: "/#privacy", label: c.nav.privacy },
        { href: "/guides", label: c.nav.guides },
        { href: "/#contact", label: c.nav.contact },
    ];

    const languageButtons = otherLanguages.map((code) => (
        <button
            key={code}
            type="button"
            lang={code}
            onClick={() => {
                setLanguage(code);
                setMenuOpen(false);
            }}
            className={navLink}
        >
            {LANGUAGE_LABELS[code]}
        </button>
    ));

    const themeButton = (
        <button
            type="button"
            onClick={toggleTheme}
            aria-label={c.nav.theme}
            className="grid h-11 w-11 place-items-center rounded-full border border-lp-line text-lp-fg"
        >
            <ThemeIcons />
        </button>
    );

    return (
        <div
            className="landing min-h-screen bg-lp-bg text-lp-fg"
            data-theme={theme ?? undefined}
            lang={language}
        >
            <header className="sticky top-0 z-40 bg-lp-bg">
                <div className="mx-auto flex h-20 w-full max-w-7xl items-center justify-between px-5 sm:px-8">
                    <Link href="/" className="flex items-center gap-3 text-xl font-light tracking-tight">
                        <BrandMark />
                        <span>SafeVoice</span>
                    </Link>

                    {/* Wide screens */}
                    <nav aria-label="Main" className="hidden items-center gap-7 lg:flex">
                        {links.map((link) => (
                            <Link key={link.href} href={link.href} className={navLink}>
                                {link.label}
                            </Link>
                        ))}
                        {languageButtons}
                        {themeButton}
                        <Link href="/start" className={ctaButton}>
                            {c.nav.report} →
                        </Link>
                    </nav>

                    {/* Phones and tablets */}
                    <div className="flex items-center gap-2 lg:hidden">
                        {themeButton}
                        <button
                            type="button"
                            onClick={() => setMenuOpen((open) => !open)}
                            aria-expanded={menuOpen}
                            aria-controls="mobile-menu"
                            aria-label={menuOpen ? c.nav.menuClose : c.nav.menuOpen}
                            className="grid h-11 w-11 place-items-center rounded-xl border border-lp-line text-lp-fg"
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
                            >
                                {menuOpen ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
                            </svg>
                        </button>
                    </div>
                </div>

                {menuOpen && (
                    <nav
                        id="mobile-menu"
                        aria-label="Main"
                        className="border-t border-lp-line px-5 pb-6 lg:hidden"
                    >
                        <div className="mx-auto flex max-w-7xl flex-col">
                            {links.map((link) => (
                                <Link
                                    key={link.href}
                                    href={link.href}
                                    onClick={() => setMenuOpen(false)}
                                    className="flex min-h-14 items-center border-b border-lp-line text-xl"
                                >
                                    {link.label}
                                </Link>
                            ))}
                            <div className="flex flex-wrap items-center gap-x-6 py-2">{languageButtons}</div>
                            <Link
                                href="/start"
                                onClick={() => setMenuOpen(false)}
                                className={`${ctaButton} mt-2 w-fit`}
                            >
                                {c.nav.report} →
                            </Link>
                        </div>
                    </nav>
                )}
            </header>

            {children}

            {/* The bottom padding keeps the fixed Exit button off the text. */}
            <footer className="border-t border-lp-fg">
                <div className="mx-auto w-full max-w-7xl px-5 pt-8 pb-28 sm:px-8">
                    <p className="text-sm font-medium uppercase text-lp-mute">{c.footer.sitemap}</p>
                    <div className="mt-6 grid gap-10 md:grid-cols-[1fr_12rem_14rem] md:items-end">
                        <p
                            aria-hidden="true"
                            className="text-[clamp(3rem,13vw,9rem)] leading-none font-light tracking-tighter"
                        >
                            SafeVoice
                        </p>
                        <ul className="space-y-1">
                            <li>
                                <Link href="/" className={navLink}>
                                    › {c.footer.home}
                                </Link>
                            </li>
                            {links.map((link) => (
                                <li key={link.href}>
                                    <Link href={link.href} className={navLink}>
                                        › {link.label}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                        <ul className="space-y-1">
                            <li>
                                <Link href="/start" className={navLink}>
                                    › {c.nav.report}
                                </Link>
                            </li>
                            <li>
                                <Link href="/status" className={navLink}>
                                    › {c.nav.check}
                                </Link>
                            </li>
                            <li>
                                <Link href="/login" className={navLink}>
                                    › {c.footer.staffSignIn}
                                </Link>
                            </li>
                        </ul>
                    </div>
                </div>
            </footer>
        </div>
    );
}