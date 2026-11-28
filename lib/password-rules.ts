// One list of password rules, used by the form checklist and the server check,
// so what the screen shows is always what the server enforces.
// bcrypt ignores everything after 72 bytes, so longer passwords are refused.
export const PASSWORD_MIN_LENGTH = 8;
export const PASSWORD_MAX_LENGTH = 72;

export const PASSWORD_RULES = [
    {
        id: "length",
        label: `At least ${PASSWORD_MIN_LENGTH} characters`,
        test: (password: string) => password.length >= PASSWORD_MIN_LENGTH,
    },
    {
        id: "uppercase",
        label: "One uppercase letter",
        test: (password: string) => /[A-Z]/.test(password),
    },
    {
        id: "number",
        label: "One number",
        test: (password: string) => /[0-9]/.test(password),
    },
] as const;

export function passwordMeetsRules(password: string): boolean {
    return (
        password.length <= PASSWORD_MAX_LENGTH &&
        PASSWORD_RULES.every((rule) => rule.test(password))
    );
}