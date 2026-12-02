import { notFound } from "next/navigation";
import { GuideArticle } from "../../../../components/landing/GuideArticle";
import { GUIDES, getGuide } from "../../../../lib/guides";

// The three guides are known ahead of time.
export function generateStaticParams() {
    return GUIDES.map((guide) => ({ slug: guide.slug }));
}

export default async function GuidePage({ params }: { params: Promise<{ slug: string }> }) {
    const { slug } = await params;
    if (!getGuide(slug)) notFound();
    return <GuideArticle slug={slug} />;
}