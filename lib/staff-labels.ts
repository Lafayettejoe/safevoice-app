// Plain-English names for the values stored in the database.

export const STATUS_LABEL: Record<string, string> = {
    NEW: "New",
    IN_PROGRESS: "In progress",
    REFERRED: "Referred",
    CLOSED: "Closed",
};

export const INCIDENT_LABEL: Record<string, string> = {
    SEXUAL_VIOLENCE: "Sexual violence",
    PHYSICAL_VIOLENCE: "Physical violence",
    FORCED_MARRIAGE: "Forced marriage",
    ECONOMIC_ABUSE: "Economic abuse",
    EMOTIONAL_ABUSE: "Emotional abuse",
    OTHER: "Other",
};

export const ROLE_LABEL: Record<string, string> = {
    CASE_WORKER: "Case worker",
    CAMP_ADMIN: "Camp administrator",
};

export const AGE_BAND_LABEL: Record<string, string> = {
    UNDER_15: "Under 15",
    AGE_15_TO_17: "15 to 17",
    AGE_18_TO_24: "18 to 24",
    AGE_25_TO_34: "25 to 34",
    AGE_35_PLUS: "35 or older",
    PREFER_NOT_TO_SAY: "Prefers not to say",
};

export const TIMING_OF_DAY_LABEL: Record<string, string> = {
    DAY: "In the daytime",
    NIGHT: "At night",
    UNSURE: "Not sure",
};

export const RECENCY_LABEL: Record<string, string> = {
    RECENT: "Recently",
    SOME_TIME_AGO: "Some time ago",
    LONG_TIME_AGO: "A long time ago",
};

export const LANGUAGE_LABEL: Record<string, string> = {
    ENGLISH: "English",
    HAUSA: "Hausa",
    YORUBA: "Yoruba",
    IGBO: "Igbo",
    PIDGIN: "Pidgin",
};

// The pre-written updates a survivor can see with her reference code.
export const STATUS_UPDATE_LABEL: Record<string, string> = {
    CASE_RECEIVED: "Case received",
    CASE_ASSIGNED: "Case assigned to a case worker",
    REFERRAL_MADE: "Referral made",
    REFERRAL_FAILED: "Referral could not be completed",
    CASE_CLOSED: "Case closed",
};

export function incidentSummary(types: string[]): string {
    if (types.length === 0) return "No type chosen";
    return types.map((type) => INCIDENT_LABEL[type] ?? type).join(", ");
}