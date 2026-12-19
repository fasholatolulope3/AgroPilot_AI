import type { Metadata, Viewport } from "next";
import "./globals.css";
import { Atkinson_Hyperlegible } from "next/font/google";
import { LanguageProvider } from "@/lib/i18n";
import { SubscriptionProvider } from "@/lib/subscriptionStore";

const body = Atkinson_Hyperlegible({
  weight: ["400", "700"],
  subsets: ["latin"],
  variable: "--font-body",
});

export const viewport: Viewport = {
  themeColor: "#174C35",
};

export const metadata: Metadata = {
  applicationName: "FarmIQ",
  title: {
    default: "FarmIQ — Intelligent Agricultural Assistant",
    template: "%s | FarmIQ",
  },
  description:
    "FarmIQ empowers farmers with AI-powered crop disease insights, agricultural intelligence, weather information and practical farming guidance.",
  icons: {
    icon: [{ url: "/icon.svg", type: "image/svg+xml" }],
    shortcut: "/icon.svg",
  },
  openGraph: {
    type: "website",
    siteName: "FarmIQ",
    title: "FarmIQ — Intelligent Agricultural Assistant",
    description:
      "FarmIQ empowers farmers with AI-powered crop disease insights, agricultural intelligence, weather information and practical farming guidance.",
    images: [
      {
        url: "/images/hero-farmer.jpg",
        width: 1152,
        height: 864,
        alt: "A Nigerian woman farmer inspecting a healthy cassava leaf while holding a smartphone between rows of cassava and maize",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "FarmIQ — Intelligent Agricultural Assistant",
    description:
      "FarmIQ empowers farmers with AI-powered crop disease insights, agricultural intelligence, weather information and practical farming guidance.",
    images: ["/images/hero-farmer.jpg"],
  },
};

const structuredData = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: "FarmIQ",
  applicationCategory: "BusinessApplication",
  operatingSystem: "Web",
  description:
    "FarmIQ empowers farmers with AI-powered crop disease insights, agricultural intelligence, weather information and practical farming guidance.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={`${body.variable} font-sans`}>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
        />
        <LanguageProvider>
          <SubscriptionProvider>{children}</SubscriptionProvider>
        </LanguageProvider>
      </body>
    </html>
  );
}
