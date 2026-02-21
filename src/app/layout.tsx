import type { Metadata } from "next";
import { Space_Grotesk, Inter } from "next/font/google";
import { ThemeProvider } from "@/components/theme-provider";
import "./globals.css";

const spaceGrotesk = Space_Grotesk({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const inter = Inter({
  variable: "--font-body",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
});

export const metadata: Metadata = {
  title: "HotTake — AI Newsletter Generator",
  description:
    "Get the hottest takes on any topic. AI-curated newsletters from real-time news, ready in seconds. Zero cost.",
  keywords: [
    "newsletter generator",
    "AI newsletter",
    "micro-niche",
    "content creation",
    "free AI tool",
    "Gemini AI",
  ],
  openGraph: {
    title: "HotTake — AI Newsletter Generator",
    description: "Get the hottest takes on any topic, curated by AI in seconds.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <body className={`${spaceGrotesk.variable} ${inter.variable} antialiased`}>
        <div className="grain-overlay" aria-hidden="true" />
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}
