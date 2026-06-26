import type { Metadata, Viewport } from "next";
import { Inter, Outfit } from "next/font/google";
import "./globals.css";
import { PWAProvider } from "@/components/pwa-provider";

const outfit = Outfit({
  variable: "--font-outfit",
  subsets: ["latin"],
  display: "swap",
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Banglish AI - Bangla ↔ Banglish ↔ English Translator",
  description: "The ultimate translator for Bangla, Banglish, and English. Powered by local phonetic rules and state-of-the-art AI.",
  keywords: ["Bangla to Banglish", "Banglish to Bangla", "Bangla to English", "Banglish AI", "Bangla Translator", "Phonetic Translator"],
  authors: [{ name: "Banglish AI Team" }],
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Banglish AI",
  },
  openGraph: {
    title: "Banglish AI - Bangla ↔ Banglish ↔ English Translator",
    description: "The ultimate translator for Bangla, Banglish, and English. Powered by local phonetic rules and state-of-the-art AI.",
    type: "website",
    locale: "en_US",
    url: "https://banglish.ai",
    siteName: "Banglish AI",
    images: [
      {
        url: "/icon.svg",
        width: 512,
        height: 512,
        alt: "Banglish AI Logo",
      },
    ],
  },
  twitter: {
    card: "summary",
    title: "Banglish AI - Bangla ↔ Banglish ↔ English Translator",
    description: "The ultimate translator for Bangla, Banglish, and English. Powered by local phonetic rules and state-of-the-art AI.",
    images: ["/icon.svg"],
  },
};

export const viewport: Viewport = {
  themeColor: "#6366F1",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${outfit.variable} ${inter.variable} h-full antialiased`}
    >
      <head>
        {/* Inline script to prevent theme flash */}
        <script
          dangerouslySetInnerHTML={{
            __html: `
              try {
                const config = JSON.parse(localStorage.getItem('banglish-ai-config') || '{}');
                const theme = config.theme || 'system';
                const root = document.documentElement;
                if (theme === 'dark' || (theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
                  root.classList.add('dark');
                } else {
                  root.classList.remove('dark');
                }
              } catch (_) {}
            `,
          }}
        />
      </head>
      <body className="min-h-full bg-zinc-50 dark:bg-[#0A0A0B] text-zinc-900 dark:text-zinc-50 font-sans transition-colors duration-300">
        <PWAProvider>{children}</PWAProvider>
      </body>
    </html>
  );
}
