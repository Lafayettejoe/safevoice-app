"use client";
// One guide article, in the visitor's language.

import Link from "next/link";
import { GUIDES, getGuide, getGuideText, getGuideUi } from "../../lib/guides";
import { useLanguage } from "../survivor/LanguageProvider";

export function GuideArticle({ slug }: { slug: string }) {
    const { language } = useLanguage();
    const guide = getGuide(slug);
    const ui = getGuideUi(language);

    if (!guide) return null;

    const text = getGuideText(guide, language);
    const others = GUIDES.filter((item) => item.slug !== slug);

    return (
        <main>
            <article className="mx-auto w-full max-w-7xl px-5 pt-6 pb-20 sm:px-8">
                <Link href="/guides" className="inline-flex min-h-11 items-center text-lp-mute">
                    ‹ {ui.back}
                </Link>

                <p className="mt-10 text-sm font-medium uppercase text-lp-mute">
                    {text.tag} · {text.minutes}
                </p>
                <h1 className="mt-4 max-w-4xl text-[clamp(2.25rem,6vw,4.5rem)] leading-[1.05] font-light tracking-tight">
                    {text.title}
                </h1>

                <div className="mt-16">
                    {text.sections.map((section) => (
                        <section
                            key={section.heading}
                            className="grid gap-4 border-t border-lp-line py-8 md:grid-cols-[1fr_2fr] md:gap-12"
                        >
                            <h2 className="text-xl leading-snug font-medium md:text-2xl">
                                {section.heading}
                            </h2>
                            <div className="max-w-2xl space-y-4 text-lg leading-relaxed">
                                {section.paragraphs?.map((paragraph) => (
                                    <p key={paragraph}>{paragraph}</p>
                                ))}
                                {section.list && (
                                    <ul className="space-y-2">
                                        {section.list.map((item) => (
                                            <li key={item} className="flex gap-3">
                                                <span aria-hidden="true">›</span>
                                                <span>{item}</span>
                                            </li>
                                        ))}
                                    </ul>
                                )}
                            </div>
                        </section>
                    ))}
                </div>
            </article>

            <section className="border-t border-lp-fg">
                <div className="mx-auto w-full max-w-7xl px-5 pt-8 pb-24 sm:px-8">
                    <p className="text-sm font-medium uppercase text-lp-mute">{ui.otherGuides}</p>
                    <ul className="mt-8">
                        {others.map((item) => {
                            const other = getGuideText(item, language);
                            return (
                                <li key={item.slug} className="border-t border-lp-line last:border-b">
                                    <Link
                                        href={`/guides/${item.slug}`}
                                        className="grid gap-2 py-6 md:grid-cols-[1fr_20rem] md:gap-10"
                                    >
                                        <span className="text-2xl leading-tight font-normal tracking-tight">
                                            {other.title}
                                        </span>
                                        <span className="text-base font-medium">
                                            {other.tag} · {ui.read} ↗
                                        </span>
                                    </Link>
                                </li>
                            );
                        })}
                    </ul>

                    <div className="mt-16">
                        <p className="text-[clamp(1.75rem,4vw,2.75rem)] leading-tight font-normal tracking-tight">
                            {ui.ctaTitle}
                        </p>
                        <Link
                            href="/start"
                            className="mt-6 inline-flex h-12 items-center rounded-full bg-lp-acc px-7 text-base font-medium text-lp-onacc"
                        >
                            {ui.ctaButton} →
                        </Link>
                    </div>
                </div>
            </section>
        </main>
    );
}