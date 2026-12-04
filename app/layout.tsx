import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { ServiceWorkerRegister } from "../components/shared/ServiceWorkerRegister";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: "SafeVoice",
  description: "A private, voice-first way to report gender-based violence.",
  // The icon and name an iPhone shows if the site is added to the home screen.
  icons: { apple: "/icons/apple-touch-icon.png" },
  appleWebApp: { capable: true, title: "Notes", statusBarStyle: "default" },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={inter.variable}>
      <body className="min-h-screen bg-background font-sans text-on-background antialiased">
        {children}
        <ServiceWorkerRegister />
      </body>
    </html>
  );
}