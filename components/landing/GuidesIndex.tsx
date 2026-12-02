"use client";
// The list of all guides.

import Link from "next/link";
import { GUIDES, getGuideText, getGuideUi } from "../../lib/guides";
import { useLanguage } from "../survivor/LanguageProvider";

export function GuidesIndex() {
    const { language } = useLanguage();
    const ui = getGuideUi(language);

    return (
        <main>
            <section className="mx-auto w-full max-w-7xl px-5 pt-6 pb-24 sm:px-8">
                <h1 className="text-[clamp(3rem,10vw,8rem)] leading-none font-light tracking-tighter">
                    {ui.indexTitle}
                </h1>
                <p className="mt-6 max-w-xl text-xl">{ui.indexIntro}</p>

                <ul className="mt-16">
                    {GUIDES.map((guide) => {
                        const text = getGuideText(guide, language);
                        return (
                            <li key={guide.slug} className="border-t border-lp-line last:border-b">
                                <Link
                                    href={`/guides/${guide.slug}`}
                                    className="grid gap-3 py-8 md:grid-cols-[1fr_26rem] md:gap-10"
                                >
                                    <span className="text-[clamp(1.75rem,4vw,2.75rem)] leading-tight font-normal tracking-tight">
                                        {text.title}
                                    </span>
                                    <span className="text-base font-medium">
                                        {text.tag} · {text.minutes} · {ui.read} ↗
                                    </span>
                                </Link>
                            </li>
                        );
                    })}
                </ul>
            </section>
        </main>
    );
}