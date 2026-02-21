"use client";

import Link from "next/link";
import { ThemeToggle } from "@/components/theme-provider";

/* ─── Features Data ─── */
const FEATURES = [
  {
    icon: "⚡",
    title: "Real-Time News",
    description: "We pull the freshest articles from Google News RSS across any topic you can imagine.",
  },
  {
    icon: "🤖",
    title: "AI-Curated",
    description: "AI synthesizes raw news into a polished, engaging newsletter — not just a summary.",
  },
  {
    icon: "🎭",
    title: "Custom Tones",
    description: "Professional, Casual, or Sarcastic — pick a voice that matches your audience.",
  },
  {
    icon: "📋",
    title: "Copy & Send",
    description: "One click to copy your newsletter. Paste it into Substack, Mailchimp, or wherever you publish.",
  },
  {
    icon: "🕐",
    title: "History",
    description: "Every newsletter you generate is saved locally. Revisit, reuse, or iterate anytime.",
  },
  {
    icon: "∞",
    title: "Any Niche",
    description: "From quantum computing to urban farming — if there's news about it, we can curate it.",
  },
];

const STEPS = [
  {
    number: "01",
    title: "Enter a topic",
    description: "Type any niche, industry, or interest area. The more specific, the better.",
  },
  {
    number: "02",
    title: "Pick a tone",
    description: "Choose Professional for B2B, Casual for community, or Sarcastic for engagement.",
  },
  {
    number: "03",
    title: "Get your take",
    description: "In under 30 seconds, you'll have a ready-to-send newsletter curated from real news.",
  },
];

export default function LandingPage() {
  return (
    <div className="relative min-h-screen flex flex-col overflow-x-hidden">

      {/* â•â•â• HEADER â•â•â• */}
      <header className="fixed top-0 left-0 right-0 z-40 border-b border-[var(--border)] bg-[var(--header-bg)] backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-6 sm:px-10 lg:px-16 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div
              className="w-7 h-7 bg-[var(--accent)] flex items-center justify-center text-xs font-bold text-black"
              style={{ clipPath: "polygon(0 0, 100% 0, 85% 100%, 15% 100%)" }}
            >
              H
            </div>
            <span className="text-sm font-semibold tracking-tight" style={{ fontFamily: "var(--font-display)" }}>
              HOT<span className="text-[var(--accent)]">TAKE</span>
            </span>
          </div>
          <div className="flex items-center gap-4">
            <Link
              href="/settings"
              className="text-[10px] tracking-[0.15em] uppercase text-[var(--muted)] hover:text-[var(--accent)] transition-colors"
              style={{ fontFamily: "var(--font-display)" }}
            >
              Settings
            </Link>
            <ThemeToggle />
            <Link
              href="/generate"
              className="text-[10px] tracking-[0.15em] uppercase bg-[var(--accent)] text-black font-semibold px-5 py-2 transition-all duration-200 hover:bg-[var(--accent-hover)] active:scale-[0.97]"
              style={{ borderRadius: 0, fontFamily: "var(--font-display)" }}
            >
              Launch App →
            </Link>
          </div>
        </div>
      </header>

      <main className="relative z-10 flex-1 pt-14">

        {/* â•â•â• HERO â•â•â• */}
        <section className="max-w-7xl mx-auto px-6 sm:px-10 lg:px-16 pt-24 sm:pt-32 lg:pt-40 pb-20 sm:pb-28">
          <p
            className="text-[10px] sm:text-xs tracking-[0.3em] uppercase text-[var(--accent)] mb-6 font-medium"
            style={{ fontFamily: "var(--font-display)" }}
          >
            AI Newsletter Generator
          </p>

          <h1
            className="text-[clamp(2.5rem,9vw,7rem)] font-bold leading-[0.9] tracking-[-0.04em] mb-8"
            style={{ fontFamily: "var(--font-display)" }}
          >
            <span className="block text-[var(--cream)]">Stop writing</span>
            <span className="block text-[var(--cream)]">newsletters.</span>
            <span className="block text-[var(--accent)] mt-2 sm:ml-8 lg:ml-16">Start curating.</span>
          </h1>

          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-8 max-w-5xl">
            <p className="text-base sm:text-lg text-[var(--muted)] max-w-md leading-relaxed">
              Enter any topic. Pick a tone. Get a polished, AI-curated newsletter from real-time news in under 30 seconds.
            </p>

            <Link
              href="/generate"
              className="inline-flex items-center gap-3 bg-[var(--accent)] text-black font-semibold text-sm px-8 py-4 transition-all duration-200 hover:bg-[var(--accent-hover)] active:scale-[0.97] group"
              style={{ borderRadius: 0, fontFamily: "var(--font-display)" }}
            >
              GET YOUR TAKE
              <span className="transition-transform duration-200 group-hover:translate-x-1">→</span>
            </Link>
          </div>

          {/* Divider line */}
          <div className="mt-16 sm:mt-24 border-t border-[var(--border)]" />
        </section>

        {/* â•â•â• HOW IT WORKS â•â•â• */}
        <section className="max-w-7xl mx-auto px-6 sm:px-10 lg:px-16 py-20 sm:py-28">
          <p
            className="text-[10px] tracking-[0.25em] uppercase text-[var(--muted-dim)] mb-4 font-medium"
            style={{ fontFamily: "var(--font-display)" }}
          >
            How It Works
          </p>
          <h2
            className="text-2xl sm:text-3xl font-bold tracking-[-0.02em] text-[var(--cream)] mb-16"
            style={{ fontFamily: "var(--font-display)" }}
          >
            Three steps. Thirty seconds.
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-0 border border-[var(--border)]">
            {STEPS.map((step, i) => (
              <div
                key={step.number}
                className={`p-8 sm:p-10 ${i < STEPS.length - 1 ? "md:border-r border-b md:border-b-0 border-[var(--border)]" : ""}`}
              >
                <p
                  className="text-4xl sm:text-5xl font-bold text-[var(--accent)] mb-6 opacity-30"
                  style={{ fontFamily: "var(--font-display)" }}
                >
                  {step.number}
                </p>
                <h3
                  className="text-base font-semibold text-[var(--cream)] mb-3"
                  style={{ fontFamily: "var(--font-display)" }}
                >
                  {step.title}
                </h3>
                <p className="text-sm text-[var(--muted)] leading-relaxed">
                  {step.description}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* â•â•â• FEATURES â•â•â• */}
        <section className="max-w-7xl mx-auto px-6 sm:px-10 lg:px-16 py-20 sm:py-28 border-t border-[var(--border)]">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-16">
            <div>
              <p
                className="text-[10px] tracking-[0.25em] uppercase text-[var(--muted-dim)] mb-4 font-medium"
                style={{ fontFamily: "var(--font-display)" }}
              >
                Features
              </p>
              <h2
                className="text-2xl sm:text-3xl font-bold tracking-[-0.02em] text-[var(--cream)]"
                style={{ fontFamily: "var(--font-display)" }}
              >
                Everything you need.<br />
                <span className="text-[var(--muted)]">Nothing you don&apos;t.</span>
              </h2>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-0">
            {FEATURES.map((feature, i) => (
              <div
                key={feature.title}
                className={`p-8 border-t border-l border-[var(--border)] ${(i + 1) % 3 === 0 || i === FEATURES.length - 1 ? "border-r" : ""
                  } ${i >= FEATURES.length - 3 ? "border-b" : ""} ${
                  // Handle 2-col responsive borders
                  i % 2 !== 0 ? "sm:border-r max-sm:border-r" : ""
                  } group hover:bg-[var(--surface)] transition-colors duration-300`}
              >
                <span className="text-2xl mb-4 block">{feature.icon}</span>
                <h3
                  className="text-sm font-semibold text-[var(--cream)] mb-2 group-hover:text-[var(--accent)] transition-colors duration-200"
                  style={{ fontFamily: "var(--font-display)" }}
                >
                  {feature.title}
                </h3>
                <p className="text-sm text-[var(--muted)] leading-relaxed">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* â•â•â• CTA â•â•â• */}
        <section className="max-w-7xl mx-auto px-6 sm:px-10 lg:px-16 py-20 sm:py-28 border-t border-[var(--border)]">
          <div className="border border-[var(--border)] bg-[var(--charcoal)] p-10 sm:p-16 flex flex-col items-center text-center">
            <div className="w-16 h-1 bg-[var(--accent)] mb-8" />
            <h2
              className="text-2xl sm:text-4xl font-bold tracking-[-0.03em] text-[var(--cream)] mb-4"
              style={{ fontFamily: "var(--font-display)" }}
            >
              Ready to get your first take?
            </h2>
            <p className="text-sm sm:text-base text-[var(--muted)] max-w-md mb-8 leading-relaxed">
              No sign-up. No credit card. Just type a topic and hit generate.
            </p>
            <Link
              href="/generate"
              className="inline-flex items-center gap-3 bg-[var(--accent)] text-black font-semibold text-sm px-10 py-4 transition-all duration-200 hover:bg-[var(--accent-hover)] active:scale-[0.97] group"
              style={{ borderRadius: 0, fontFamily: "var(--font-display)" }}
            >
              START NOW
              <span className="transition-transform duration-200 group-hover:translate-x-1">→</span>
            </Link>
          </div>
        </section>
      </main>

      {/* â•â•â• FOOTER â•â•â• */}
      <footer className="relative z-10 border-t border-[var(--border)]">
        <div className="max-w-7xl mx-auto px-6 sm:px-10 lg:px-16 py-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <p
              className="text-xs font-semibold tracking-tight mb-1"
              style={{ fontFamily: "var(--font-display)" }}
            >
              HOT<span className="text-[var(--accent)]">TAKE</span>
            </p>
            <p className="text-[10px] text-[var(--muted-dim)]">
              © 2026 HotTake. All rights reserved.
            </p>
          </div>
          <div className="flex items-center gap-6">
            <Link
              href="/generate"
              className="text-[10px] uppercase tracking-[0.15em] text-[var(--muted-dim)] hover:text-[var(--accent)] transition-colors"
              style={{ fontFamily: "var(--font-display)" }}
            >
              Generator
            </Link>
            <p className="text-[10px] text-[var(--muted-faint)]">
              AI-generated content may contain inaccuracies.
            </p>
          </div>
        </div>
      </footer>
    </div >
  );
}
