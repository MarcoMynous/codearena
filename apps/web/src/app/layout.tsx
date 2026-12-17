import type { Metadata } from "next";
import { Inter, JetBrains_Mono, Space_Grotesk } from "next/font/google";
import "./globals.css";

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  weight: ["600", "700"],
  variable: "--font-display",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-sans",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-mono",
});

export const metadata: Metadata = {
  title: "CodeArena — Competitive Coding Duels & Autonomous Bot Battles",
  description:
    "Write autonomous bots in Python, JavaScript, or TypeScript, compete in real-time Coding Duels and GridPulse arenas, and climb independent ELO ladders — never pay-to-win.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${spaceGrotesk.variable} ${inter.variable} ${jetbrainsMono.variable}`}
    >
      <body className="min-h-screen bg-[#F7F6F3] font-sans text-[#111111] antialiased selection:bg-[#F97316]/20 selection:text-[#111111]">
        {children}
      </body>
    </html>
  );
}
