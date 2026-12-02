export type GuideSection = {
    heading: string;
    paragraphs?: string[];
    list?: string[];
};

export type GuideText = {
    title: string;
    tag: string;
    minutes: string;
    sections: GuideSection[];
};

export type Guide = { slug: string; en: GuideText; ha: GuideText };

export const GUIDES: Guide[] = [
    {
        slug: "after-you-report",
        en: {
            title: "What happens after you send a report",
            tag: "For survivors",
            minutes: "3 minute read",
            sections: [
                {
                    heading: "You speak, and you choose what to share.",
                    paragraphs: [
                        "You press record and tell us what happened, for up to 5 minutes. You can listen back before you send. Then you can answer a few quick questions: your age group, what happened, and when. You can skip the questions about what happened and when.",
                    ],
                },
                {
                    heading: "You get a reference code.",
                    paragraphs: [
                        "When your report is sent, you see a code like SVR-ABCD-WXYZ. It is shown once. Write it down on paper. It is the only way to check on your report, and we cannot get it back for you, because we do not know who you are.",
                    ],
                },
                {
                    heading: "A computer program helps. A person decides.",
                    paragraphs: [
                        "A program turns your voice into written text and suggests how urgent your report looks. It can make mistakes, especially with Hausa. A trained case worker reads your report or listens to your recording, and can change the urgency. A person always reads or listens to your report.",
                    ],
                },
                {
                    heading: "Reports from people under 18.",
                    paragraphs: [
                        "These are marked so that staff handle them with extra care.",
                    ],
                },
                {
                    heading: "You can check on your report.",
                    paragraphs: [
                        "Choose “Check on my report” and type your code. You will see the latest update and the day it was made. The updates are:",
                    ],
                    list: [
                        "We have received your report.",
                        "A case worker has been given your report.",
                        "You have been referred to a service that can help.",
                        "The referral could not be completed. Please check again later.",
                        "Your case has been closed.",
                    ],
                },
                {
                    heading: "If the code is wrong.",
                    paragraphs: [
                        "If your code is wrong or does not exist, you see the same message. This means nobody can use the page to find out which codes exist.",
                    ],
                },
                {
                    heading: "Your report is deleted after 24 months.",
                    paragraphs: ["It is removed automatically."],
                },
            ],
        },
        ha: {
            title: "Abin da ke faruwa bayan kun aika rahoto",
            tag: "Ga waɗanda aka cutar",
            minutes: "Karatun minti 3",
            sections: [
                {
                    heading: "Kuna magana, kuma ku zaɓi abin da za ku faɗa.",
                    paragraphs: [
                        "Kuna danna rikodi, ku faɗa mana abin da ya faru, har zuwa minti 5. Za ku iya saurara kafin ku aika. Sannan za ku iya amsa ’yan tambayoyi: rukunin shekarunku, abin da ya faru, da lokacin da ya faru. Za ku iya tsallake tambayoyin abin da ya faru da lokacin da ya faru.",
                    ],
                },
                {
                    heading: "Za ku sami lambar shaida.",
                    paragraphs: [
                        "Idan an aika rahotonku, za ku ga lamba kamar SVR-ABCD-WXYZ. Ana nuna ta sau ɗaya kawai. Ku rubuta ta a takarda. Ita ce hanya ɗaya tilo ta duba rahotonku, kuma ba za mu iya maido muku ita ba, domin ba mu san ko ku wane ne ba.",
                    ],
                },
                {
                    heading: "Kwamfuta tana taimakawa. Mutum ne ke yanke shawara.",
                    paragraphs: [
                        "Wata kwamfuta tana mayar da muryarku rubutu kuma tana nuna yadda rahotonku yake da gaggawa. Tana iya yin kuskure, musamman da Hausa. Ma’aikacin da aka horar yana karanta rahotonku ko ya saurari rikodinku, kuma yana iya canza matakin gaggawa. Koyaushe wani mutum yana karanta rahotonku ko ya saurare shi.",
                    ],
                },
                {
                    heading: "Rahotannin mutanen da ba su kai shekara 18 ba.",
                    paragraphs: [
                        "Ana yi musu alama, don ma’aikata su kula da su da kulawa ta musamman.",
                    ],
                },
                {
                    heading: "Kuna iya duba rahotonku.",
                    paragraphs: [
                        "Ku zaɓi “Duba rahotona”, ku rubuta lambarku. Za ku ga sabon bayani da ranar da aka yi shi. Bayanan su ne:",
                    ],
                    list: [
                        "Mun karɓi rahotonku.",
                        "An ba wani ma’aikaci rahotonku.",
                        "An tura ku zuwa wurin da zai iya taimaka muku.",
                        "Ba a iya kammala turawar ba. Da fatan a sake dubawa daga baya.",
                        "An rufe batun rahotonku.",
                    ],
                },
                {
                    heading: "Idan lambar ba daidai ba ce.",
                    paragraphs: [
                        "Idan lambar ba daidai ba ce ko babu ita, za ku ga saƙo iri ɗaya. Wannan yana nufin babu wanda zai yi amfani da shafin ya gano irin lambobin da ake da su.",
                    ],
                },
                {
                    heading: "Ana share rahotonku bayan watanni 24.",
                    paragraphs: ["Ana cire shi ta atomatik."],
                },
            ],
        },
    },
    {
        slug: "no-name",
        en: {
            title: "Why we never ask for your name",
            tag: "Privacy",
            minutes: "2 minute read",
            sections: [
                {
                    heading: "We do not ask for your name.",
                    paragraphs: [
                        "To make a report you do not create an account, give a phone number, or type anything.",
                    ],
                },
                {
                    heading: "Nothing is saved until you agree.",
                    paragraphs: [
                        "Before you start, you see a short list of what will happen. Your report is only saved after you choose “I agree”. If you choose “No, take me out”, you leave.",
                    ],
                },
                {
                    heading: "Your reference code is your key.",
                    paragraphs: [
                        "It is not linked to your name. The status page only shows the latest update and its date.",
                    ],
                },
                {
                    heading: "Your voice is your own.",
                    paragraphs: [
                        "If you say a name in your recording, a case worker can hear it, and it may appear in the written text. You decide what to say. You can leave out names and say only what you feel safe saying.",
                    ],
                },
                {
                    heading: "Staff actions are recorded.",
                    paragraphs: [
                        "When a case worker takes, changes, or closes a case, the action is logged, so there is a record of who did what. The log does not hold your report text.",
                    ],
                },
                {
                    heading: "Reports are deleted after 24 months.",
                    paragraphs: ["They are removed automatically."],
                },
            ],
        },
        ha: {
            title: "Dalilin da ya sa ba ma tambayar sunanku",
            tag: "Sirri",
            minutes: "Karatun minti 2",
            sections: [
                {
                    heading: "Ba ma tambayar sunanku.",
                    paragraphs: [
                        "Don kai rahoto, ba sai kun buɗe asusu ba, ko ku bayar da lambar waya, ko ku rubuta komai.",
                    ],
                },
                {
                    heading: "Ba a adana komai sai kun amince.",
                    paragraphs: [
                        "Kafin ku fara, kuna ganin ɗan jerin abin da zai faru. Ana adana rahotonku ne kawai bayan kun zaɓi “Na yarda”. Idan kun zaɓi “A’a, fitar da ni”, sai ku fita.",
                    ],
                },
                {
                    heading: "Lambar shaidarku ce mabuɗinku.",
                    paragraphs: [
                        "Ba a haɗa ta da sunanku ba. Shafin duba rahoto yana nuna sabon bayani da ranarsa kawai.",
                    ],
                },
                {
                    heading: "Muryarku ce taku.",
                    paragraphs: [
                        "Idan kuka faɗi suna a cikin rikodinku, ma’aikaci zai iya jinsa, kuma yana iya fitowa a rubutun. Ku ne ke yanke shawarar abin da za ku faɗa. Za ku iya barin suna ku faɗi abin da kuke jin lafiya wajen faɗa kawai.",
                    ],
                },
                {
                    heading: "Ana rubuta ayyukan ma’aikata.",
                    paragraphs: [
                        "Idan ma’aikaci ya ɗauki batu, ya canza shi, ko ya rufe shi, ana rubuta matakin a rajista, don a san wane ne ya yi me. Rajistar ba ta ɗauke da rubutun rahotonku.",
                    ],
                },
                {
                    heading: "Ana share rahotanni bayan watanni 24.",
                    paragraphs: ["Ana cire su ta atomatik."],
                },
            ],
        },
    },
    {
        slug: "shared-phone",
        en: {
            title: "Using SafeVoice on a shared phone",
            tag: "For camps",
            minutes: "2 minute read",
            sections: [
                {
                    heading: "The Exit button is always on the screen.",
                    paragraphs: [
                        "It is the red button in the corner. Press it and SafeVoice closes at once and takes you to another page.",
                    ],
                },
                {
                    heading: "Write your code on paper, not on the phone.",
                    paragraphs: [
                        "SafeVoice does not save your reference code on the phone. The “Check on my report” page does not save what you type.",
                    ],
                },
                {
                    heading: "Use “Done, leave now”.",
                    paragraphs: [
                        "After your report is sent, and after you check on a report, this button takes you out.",
                    ],
                },
                {
                    heading: "One page in the history.",
                    paragraphs: [
                        "SafeVoice is built to keep only one entry in the browser’s history, so there is less to go back to. This is not a promise that nothing can be found on a phone. If you can, use a private or incognito window.",
                    ],
                },
                {
                    heading: "Low data.",
                    paragraphs: ["The pages are built to use little data."],
                },
            ],
        },
        ha: {
            title: "Amfani da SafeVoice a wayar da ake rabawa",
            tag: "Ga sansanoni",
            minutes: "Karatun minti 2",
            sections: [
                {
                    heading: "Maɓallin Fita yana kan allo koyaushe.",
                    paragraphs: [
                        "Shi ne jan maɓallin da ke kusurwa. Idan kuka danna shi, SafeVoice yana rufewa nan take, kuma yana kai ku wani shafi dabam.",
                    ],
                },
                {
                    heading: "Ku rubuta lambarku a takarda, ba a waya ba.",
                    paragraphs: [
                        "SafeVoice ba ya adana lambar shaidarku a waya. Shafin “Duba rahotona” ba ya adana abin da kuka rubuta.",
                    ],
                },
                {
                    heading: "Ku yi amfani da “An gama, fita yanzu”.",
                    paragraphs: [
                        "Bayan an aika rahotonku, da bayan kun duba rahoto, wannan maɓallin yana fitar da ku.",
                    ],
                },
                {
                    heading: "Shafi ɗaya a tarihi.",
                    paragraphs: [
                        "An gina SafeVoice don ya bar shafi ɗaya kawai a tarihin burauza, don ya rage abin da za a koma. Wannan ba alƙawari ba ne cewa ba za a iya samun komai a waya ba. Idan za ku iya, ku yi amfani da taga ta sirri (private ko incognito).",
                    ],
                },
                {
                    heading: "Ƙaramin data.",
                    paragraphs: ["An gina shafukan don su yi amfani da ƙaramin data."],
                },
            ],
        },
    },
];

export function getGuide(slug: string): Guide | undefined {
    return GUIDES.find((guide) => guide.slug === slug);
}

// Hausa when asked for, English for everything else.
export function getGuideText(guide: Guide, language: string): GuideText {
    return language === "ha" ? guide.ha : guide.en;
}

export type GuideUi = {
    back: string;
    indexTitle: string;
    indexIntro: string;
    otherGuides: string;
    read: string;
    ctaTitle: string;
    ctaButton: string;
};

const uiEn: GuideUi = {
    back: "All guides",
    indexTitle: "Guides",
    indexIntro: "Short, plain guides on how SafeVoice works.",
    otherGuides: "More guides",
    read: "Read",
    ctaTitle: "Ready when you are.",
    ctaButton: "Report safely",
};

const uiHa: GuideUi = {
    back: "Duk jagorori",
    indexTitle: "Jagorori",
    indexIntro: "Gajerun jagorori masu sauƙi kan yadda SafeVoice yake aiki.",
    otherGuides: "Ƙarin jagorori",
    read: "Karanta",
    ctaTitle: "Idan kun shirya.",
    ctaButton: "Kai rahoto cikin aminci",
};

export function getGuideUi(language: string): GuideUi {
    return language === "ha" ? uiHa : uiEn;
}