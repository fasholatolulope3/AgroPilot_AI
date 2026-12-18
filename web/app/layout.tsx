import "./globals.css";
import { Atkinson_Hyperlegible } from "next/font/google";
import { LanguageProvider } from "@/lib/i18n";

const body = Atkinson_Hyperlegible({ weight: ["400", "700"], subsets: ["latin"], variable: "--font-body" });

export const metadata = { title: "AgroPilot AI", description: "Crop problem guidance and follow-up for smallholder farmers" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (<html lang="en"><body className={`${body.variable} font-sans`}><LanguageProvider>{children}</LanguageProvider></body></html>);
}
