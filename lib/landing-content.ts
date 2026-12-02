export type Item = { title: string; body: string };

export type LandingContent = {
    nav: {
        about: string;
        how: string;
        privacy: string;
        guides: string;
        contact: string;
        report: string;
        check: string;
        theme: string;
        menuOpen: string;
        menuClose: string;
    };
    hero: { lead: string; linkReport: string; linkCheck: string; linkHow: string; facts: string[] };
    about: { label: string; text: string };
    how: { label: string; steps: Item[] };
    who: { label: string; items: Item[] };
    privacy: { label: string; text: string };
    guides: { label: string; read: string; items: { slug: string; tag: string; title: string }[] };
    contact: {
        label: string;
        write: string;
        general: string;
        emailMissing: string;
        staff: string;
        staffBody: string;
        staffLink: string;
        report: string;
        reportBody: string;
    };
    footer: { sitemap: string; home: string; staffSignIn: string };
};

const en: LandingContent = {
    nav: {
        about: "About us",
        how: "How it works",
        privacy: "Privacy",
        guides: "Guides",
        contact: "Contact",
        report: "Report safely",
        check: "Check on my report",
        theme: "Switch between light and dark mode",
        menuOpen: "Open menu",
        menuClose: "Close menu",
    },
    hero: {
        lead: "Tell someone what happened. Just speak. Private, voice-first reporting for IDP camps.",
        linkReport: "Report safely",
        linkCheck: "Check on my report",
        linkHow: "How it works",
        facts: ["No name.", "No typing.", "Instant exit."],
    },
    about: {
        label: "About us",
        text: "SafeVoice lets a survivor record what happened in their own voice and their own language. A trained case worker reads or listens. Nobody has to give their name.",
    },
    how: {
        label: "How it works",
        steps: [
            { title: "Speak", body: "Press record and say what happened. You can listen back before you send." },
            { title: "Get a code", body: "Write down your reference code. It is shown once and is the only key to your report." },
            { title: "A person responds", body: "A trained case worker reads or listens to your report. A computer program only helps sort how urgent it is." },
            { title: "Check progress", body: "Type your code any time to see the latest update. No name, no account." },
        ],
    },
    who: {
        label: "Who it is for",
        items: [
            { title: "Survivors", body: "Report by voice in English or Hausa. No name, no typing, one-tap exit." },
            { title: "Case workers", body: "Review reports with an urgency level, take cases, give a reason when changing urgency, and close cases." },
            { title: "Camp admins", body: "Create and manage staff accounts. Every action is recorded in an audit log." },
        ],
    },
    privacy: {
        label: "Privacy",
        text: "No name asked. Nothing saved without consent. Reports deleted after 24 months. An Exit button that leaves at once.",
    },
    guides: {
        label: "Guides",
        read: "Read",
        items: [
            { slug: "after-you-report", tag: "For survivors", title: "What happens after you send a report" },
            { slug: "no-name", tag: "Privacy", title: "Why we never ask for your name" },
            { slug: "shared-phone", tag: "For camps", title: "Using SafeVoice on a shared phone" },
        ],
    },
    contact: {
        label: "Contact",
        write: "Write to us",
        general: "General enquiries",
        emailMissing: "Contact email coming soon.",
        staff: "Staff",
        staffBody: "Case workers and admins",
        staffLink: "Staff sign in",
        report: "Report",
        reportBody: "Need to report? Start now, no name needed.",
    },
    footer: { sitemap: "Sitemap", home: "Home", staffSignIn: "Staff sign in" },
};

const ha: LandingContent = {
    nav: {
        about: "Game da mu",
        how: "Yadda yake aiki",
        privacy: "Sirri",
        guides: "Jagorori",
        contact: "Tuntuɓe mu",
        report: "Kai rahoto cikin aminci",
        check: "Duba rahotona",
        theme: "Canja tsakanin haske da duhu",
        menuOpen: "Buɗe menu",
        menuClose: "Rufe menu",
    },
    hero: {
        lead: "Ku faɗa wa wani abin da ya faru. Kawai ku yi magana. Hanya ta sirri ta kai rahoto ta murya a sansanonin ’yan gudun hijira.",
        linkReport: "Kai rahoto",
        linkCheck: "Duba rahotona",
        linkHow: "Yadda yake aiki",
        facts: ["Ba suna.", "Ba rubutu.", "Fita nan take."],
    },
    about: {
        label: "Game da mu",
        text: "SafeVoice yana ba wanda aka cutar damar naɗar abin da ya faru da muryarsa da harshensa. Ma’aikacin da aka horar zai karanta ko ya saurara. Ba sai an faɗi suna ba.",
    },
    how: {
        label: "Yadda yake aiki",
        steps: [
            { title: "Magana", body: "Ku danna rikodi, ku faɗi abin da ya faru. Za ku iya saurara kafin ku aika." },
            { title: "Ku samu lamba", body: "Ku rubuta lambar shaidarku. Ana nuna ta sau ɗaya kawai, kuma ita ce hanya ɗaya ta duba rahotonku." },
            { title: "Mutum zai amsa", body: "Ma’aikacin da aka horar zai karanta ko ya saurari rahotonku. Kwamfuta tana taimakawa ne kawai wajen gane yadda yake da gaggawa." },
            { title: "Duba halin rahoto", body: "Ku rubuta lambarku a kowane lokaci don ganin sabon bayani. Ba suna, ba asusu." },
        ],
    },
    who: {
        label: "Ga wa ne",
        items: [
            { title: "Waɗanda aka cutar", body: "Ku kai rahoto ta murya da Turanci ko Hausa. Ba suna, ba rubutu, fita nan take." },
            { title: "Ma’aikatan kula da batutuwa", body: "Ku duba rahotanni masu matakin gaggawa, ku ɗauki batu, ku bayar da dalili idan kun canza matakin gaggawa, kuma ku rufe batu." },
            { title: "Shugabannin sansani", body: "Ku ƙirƙira kuma ku sarrafa asusun ma’aikata. Ana adana kowane mataki a rajista." },
        ],
    },
    privacy: {
        label: "Sirri",
        text: "Ba a tambayar suna. Ba a adana komai sai kun amince. Ana share rahotanni bayan watanni 24. Maɓallin Fita yana fitar da ku nan take.",
    },
    guides: {
        label: "Jagorori",
        read: "Karanta",
        items: [
            { slug: "after-you-report", tag: "Ga waɗanda aka cutar", title: "Abin da ke faruwa bayan kun aika rahoto" },
            { slug: "no-name", tag: "Sirri", title: "Dalilin da ya sa ba ma tambayar sunanku" },
            { slug: "shared-phone", tag: "Ga sansanoni", title: "Amfani da SafeVoice a wayar da ake rabawa" },
        ],
    },
    contact: {
        label: "Tuntuɓe mu",
        write: "Rubuto mana",
        general: "Tambayoyi gaba ɗaya",
        emailMissing: "Za a sanya adireshin imel nan ba da daɗewa ba.",
        staff: "Ma’aikata",
        staffBody: "Ma’aikatan kula da batutuwa da shugabanni",
        staffLink: "Shiga na ma’aikata",
        report: "Rahoto",
        reportBody: "Kuna son kai rahoto? Ku fara yanzu, ba sai kun faɗi suna ba.",
    },
    footer: { sitemap: "Taswirar shafi", home: "Farko", staffSignIn: "Shiga na ma’aikata" },
};

// Hausa when asked for, English for everything else.
export function getLandingContent(language: string): LandingContent {
    return language === "ha" ? ha : en;
}