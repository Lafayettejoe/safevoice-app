"use client";
// The body of the public landing page. The menu bar and footer come from SiteShell.

import Link from "next/link";
import { CONTACT_EMAIL } from "../../lib/site";
import { getLandingContent } from "../../lib/landing-content";
import { useLanguage } from "../survivor/LanguageProvider";

// Sound-wave bars. Numbers are rounded so the server and browser agree exactly.
const BARS = Array.from({ length: 100 }, (_, index) => {
    const height = 20 + Math.abs(Math.sin(index * 0.3) * Math.cos(index * 0.11)) * 260;
    return {
        x: index * 14 + 6,
        y: Number((210 - height / 2).toFixed(1)),
        height: Number(height.toFixed(1)),
    };
});

const sectionClass = "scroll-mt-24 border-t border-lp-fg";
const innerClass = "mx-auto w-full max-w-7xl px-5 pt-8 pb-24 sm:px-8";
const headingClass =
    "mt-12 max-w-4xl text-[clamp(1.75rem,4vw,2.75rem)] leading-tight font-normal tracking-tight";
const rowBorder = "border-t border-lp-line";

function SectionLabel({ number, children }: { number: string; children: string }) {
    return (
        <p className="text-sm font-medium uppercase text-lp-mute">
            {number}
            {"//"} {children}
        </p>
    );
}

export function LandingPage() {
    const { language } = useLanguage();
    const c = getLandingContent(language);

    return (
        <main>
            {/* Hero */}
            <section className="mx-auto w-full max-w-7xl px-5 pt-6 sm:px-8">
                <h1 className="text-[clamp(3.25rem,17vw,14rem)] leading-none font-light tracking-tighter">
                    Safe<span className="text-lp-acc">Voice</span>
                </h1>

                <div className="mt-12 flex flex-col gap-8 pb-14 md:mt-20 md:flex-row md:items-end md:justify-between">
                    <div>
                        <p className="max-w-md text-xl leading-snug">{c.hero.lead}</p>
                        <div className="mt-5 flex flex-wrap gap-x-6 gap-y-1">
                            <Link href="/start" className="inline-flex min-h-11 items-center">
                                › {c.hero.linkReport}
                            </Link>
                            <Link href="/status" className="inline-flex min-h-11 items-center">
                                › {c.hero.linkCheck}
                            </Link>
                            <Link href="/#how-it-works" className="inline-flex min-h-11 items-center">
                                › {c.hero.linkHow}
                            </Link>
                        </div>
                    </div>
                    <p className="text-xl leading-relaxed md:text-right">
                        {c.hero.facts.map((fact) => (
                            <span key={fact} className="block">
                                {fact}
                            </span>
                        ))}
                    </p>
                </div>
            </section>

            {/* Sound-wave band */}
            <div
                aria-hidden="true"
                className="relative h-56 overflow-hidden sm:h-80 lg:h-[26rem]"
                style={{
                    background:
                        "linear-gradient(110deg, var(--lp-b3), var(--lp-b1) 45%, var(--lp-b2) 75%, var(--lp-b1))",
                }}
            >
                <svg
                    viewBox="0 0 1400 420"
                    preserveAspectRatio="xMidYMid slice"
                    className="absolute inset-0 h-full w-full text-lp-wave opacity-60"
                    fill="currentColor"
                >
                    {BARS.map((bar) => (
                        <rect key={bar.x} x={bar.x} y={bar.y} width="6" height={bar.height} rx="3" />
                    ))}
                </svg>
            </div>

            {/* 01 About us */}
            <section id="about" className={`${sectionClass} mt-0`}>
                <div className={innerClass}>
                    <SectionLabel number="01">{c.about.label}</SectionLabel>
                    <h2 className={headingClass}>{c.about.text}</h2>
                </div>
            </section>

            {/* 02 How it works */}
            <section id="how-it-works" className={sectionClass}>
                <div className={innerClass}>
                    <SectionLabel number="02">{c.how.label}</SectionLabel>
                    <ol className="mt-12">
                        {c.how.steps.map((step) => (
                            <li
                                key={step.title}
                                className={`${rowBorder} grid gap-3 py-8 md:grid-cols-[1fr_26rem] md:gap-10`}
                            >
                                <h3 className="text-[clamp(1.75rem,4vw,2.75rem)] leading-tight font-normal tracking-tight">
                                    {step.title}
                                </h3>
                                <p className="text-base leading-relaxed font-medium">{step.body}</p>
                            </li>
                        ))}
                    </ol>
                </div>
            </section>

            {/* 03 Who it is for */}
            <section id="who" className={sectionClass}>
                <div className={innerClass}>
                    <SectionLabel number="03">{c.who.label}</SectionLabel>
                    <div className="mt-12 grid md:grid-cols-3">
                        {c.who.items.map((item) => (
                            <div
                                key={item.title}
                                className="border-t border-lp-line py-8 md:border-t-0 md:border-l md:px-8 md:first:border-l-0 md:first:pl-0"
                            >
                                <h3 className="text-[clamp(1.75rem,3vw,2.5rem)] leading-tight font-normal tracking-tight">
                                    {item.title}
                                </h3>
                                <p className="mt-6 text-base leading-relaxed font-medium">{item.body}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* 04 Privacy */}
            <section id="privacy" className={sectionClass}>
                <div className={innerClass}>
                    <SectionLabel number="04">{c.privacy.label}</SectionLabel>
                    <h2 className={headingClass}>{c.privacy.text}</h2>
                </div>
            </section>

            {/* 05 Guides */}
            <section id="guides" className={sectionClass}>
                <div className={innerClass}>
                    <SectionLabel number="05">{c.guides.label}</SectionLabel>
                    <ul className="mt-12">
                        {c.guides.items.map((item) => (
                            <li key={item.slug} className={`${rowBorder} last:border-b last:border-lp-line`}>
                                <Link
                                    href={`/guides/${item.slug}`}
                                    className="grid gap-3 py-8 md:grid-cols-[1fr_26rem] md:gap-10"
                                >
                                    <span className="text-[clamp(1.75rem,4vw,2.75rem)] leading-tight font-normal tracking-tight">
                                        {item.title}
                                    </span>
                                    <span className="text-base font-medium">
                                        {item.tag} · {c.guides.read} ↗
                                    </span>
                                </Link>
                            </li>
                        ))}
                    </ul>
                </div>
            </section>

            {/* 06 Contact */}
            <section id="contact" className={sectionClass}>
                <div className={innerClass}>
                    <SectionLabel number="06">{c.contact.label}</SectionLabel>
                    <div className="mt-12 grid gap-12 md:grid-cols-3">
                        <div>
                            <h3 className="border-b border-lp-line pb-6 text-[clamp(1.75rem,3vw,2.5rem)] leading-tight font-normal tracking-tight">
                                {c.contact.write}
                            </h3>
                            <p className="mt-6 text-lg font-semibold">{c.contact.general}</p>
                            <p className="mt-1 text-lp-mute">
                                {CONTACT_EMAIL ? (
                                    <a href={`mailto:${CONTACT_EMAIL}`} className="underline underline-offset-4">
                                        {CONTACT_EMAIL}
                                    </a>
                                ) : (
                                    c.contact.emailMissing
                                )}
                            </p>
                        </div>
                        <div>
                            <h3 className="border-b border-lp-line pb-6 text-[clamp(1.75rem,3vw,2.5rem)] leading-tight font-normal tracking-tight">
                                {c.contact.staff}
                            </h3>
                            <p className="mt-6 text-lg font-semibold">{c.contact.staffBody}</p>
                            <Link href="/login" className="mt-1 inline-flex min-h-11 items-center text-lp-mute underline underline-offset-4">
                                {c.contact.staffLink} →
                            </Link>
                        </div>
                        <div>
                            <h3 className="border-b border-lp-line pb-6 text-[clamp(1.75rem,3vw,2.5rem)] leading-tight font-normal tracking-tight">
                                {c.contact.report}
                            </h3>
                            <p className="mt-6 text-lg font-semibold">{c.contact.reportBody}</p>
                            <Link
                                href="/start"
                                className="mt-4 inline-flex h-11 items-center rounded-full bg-lp-acc px-6 text-sm font-medium text-lp-onacc"
                            >
                                {c.nav.report} →
                            </Link>
                        </div>
                    </div>
                </div>
            </section>
        </main>
    );
}