import type { ReactNode } from "react";
import { SiteShell } from "../../components/landing/SiteShell";
import { LanguageProvider } from "../../components/survivor/LanguageProvider";
import { PanicExitButton } from "../../components/survivor/PanicExitButton";

// Public pages are full width and have their own menu bar and footer.
// They keep the language provider and the fixed Exit button.
export default function LandingLayout({ children }: { children: ReactNode }) {
    return (
        <LanguageProvider>
            <SiteShell>{children}</SiteShell>
            <PanicExitButton />
        </LanguageProvider>
    );
}