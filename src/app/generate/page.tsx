"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import Link from "next/link";
import {
    getHistory,
    saveNewsletter,
    deleteEntry,
    clearHistory,
    type HistoryEntry,
} from "@/utils/history";
import { getSettings } from "@/utils/settings";
import { PROVIDERS } from "@/utils/providers";
import { ThemeToggle } from "@/components/theme-provider";
import { exportAsHTML, exportAsPDF } from "@/utils/export";
import { createShareURL } from "@/utils/sharing";

/* â”€â”€â”€ Markdown Renderer â”€â”€â”€ */
function renderMarkdown(md: string): string {
    let html = md
        .replace(/^### (.*$)/gim, "<h3>$1</h3>")
        .replace(/^## (.*$)/gim, "<h2>$1</h2>")
        .replace(/^# (.*$)/gim, "<h1>$1</h1>")
        .replace(/\*\*\*(.*?)\*\*\*/gim, "<strong><em>$1</em></strong>")
        .replace(/\*\*(.*?)\*\*/gim, "<strong>$1</strong>")
        .replace(/\*(.*?)\*/gim, "<em>$1</em>")
        .replace(
            /\[(.*?)\]\((.*?)\)/gim,
            '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>'
        )
        .replace(/^\> (.*$)/gim, "<blockquote>$1</blockquote>")
        .replace(/^---$/gim, "<hr />")
        .replace(/^\- (.*$)/gim, "<li>$1</li>")
        .replace(/^\* (.*$)/gim, "<li>$1</li>")
        .replace(/\n\n/gim, "</p><p>")
        .replace(/\n/gim, "<br />");

    html = html.replace(/((?:<li>[\s\S]*?<\/li>\s*)+)/gi, "<ul>$1</ul>");
    html = html.replace(/<\/li>\s*<br \/>\s*<li>/gi, "</li><li>");

    return `<p>${html}</p>`;
}

/* â”€â”€â”€ Intersection Observer Hook â”€â”€â”€ */
function useReveal<T extends HTMLElement>(): [React.RefObject<T | null>, boolean] {
    const ref = useRef<T | null>(null);
    const [visible, setVisible] = useState(false);

    useEffect(() => {
        const el = ref.current;
        if (!el) return;
        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) {
                    setVisible(true);
                    observer.disconnect();
                }
            },
            { threshold: 0.15 }
        );
        observer.observe(el);
        return () => observer.disconnect();
    }, []);

    return [ref, visible];
}

/* â”€â”€â”€ Loading Skeleton â”€â”€â”€ */
function LoadingSkeleton() {
    return (
        <div className="space-y-8">
            <div className="loading-bar w-full rounded-none" />
            <div className="space-y-4 animate-pulse">
                <div className="h-7 w-2/3 bg-[var(--border)]" />
                <div className="h-4 w-full bg-[var(--surface-alt)]" />
                <div className="h-4 w-5/6 bg-[var(--surface-alt)]" />
                <div className="h-4 w-3/5 bg-[var(--surface-alt)]" />
            </div>
            <div className="h-px w-full bg-[var(--border)]" />
            {[1, 2, 3].map((i) => (
                <div key={i} className="space-y-3 animate-pulse">
                    <div className="h-5 w-1/2 bg-[var(--border)]" />
                    <div className="h-4 w-full bg-[var(--surface-alt)]" />
                    <div className="h-4 w-4/5 bg-[var(--surface-alt)]" />
                </div>
            ))}
        </div>
    );
}

/* --- Constants --- */
const TONES = [
    { key: "professional", label: "Professional", icon: "📊" },
    { key: "casual", label: "Casual", icon: "☕" },
    { key: "sarcastic", label: "Sarcastic", icon: "🔥" },
] as const;

const SUGGESTIONS = [
    "Artificial Intelligence",
    "Indie Hacking",
    "Climate Tech",
    "Web3 & Crypto",
    "Space Exploration",
    "Remote Work",
    "Biotech",
    "Electric Vehicles",
];

export default function GeneratePage() {
    const [topic, setTopic] = useState("");
    const [tone, setTone] = useState<string>("professional");
    const [newsletter, setNewsletter] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [copied, setCopied] = useState(false);
    const [history, setHistory] = useState<HistoryEntry[]>([]);
    const [showHistory, setShowHistory] = useState(false);
    const [activeProviderName, setActiveProviderName] = useState("");
    const [customPrompt, setCustomPrompt] = useState("");
    const [showAdvanced, setShowAdvanced] = useState(false);
    const [shareUrl, setShareUrl] = useState("");
    const [shareCopied, setShareCopied] = useState(false);
    const resultRef = useRef<HTMLDivElement>(null);

    const [heroRef, heroVisible] = useReveal<HTMLDivElement>();
    const [formRef, formVisible] = useReveal<HTMLDivElement>();

    // Load history and settings on mount
    useEffect(() => {
        setHistory(getHistory());
        const s = getSettings();
        const p = PROVIDERS.find((p) => p.id === s.activeProvider);
        setActiveProviderName(p?.name || "Gemini");
    }, []);

    const handleGenerate = useCallback(
        async (e?: React.FormEvent, overrideTopic?: string) => {
            e?.preventDefault();
            const currentTopic = overrideTopic || topic;
            if (!currentTopic.trim()) return;

            setLoading(true);
            setError("");
            setNewsletter("");
            setCopied(false);

            try {
                const s = getSettings();
                const res = await fetch("/api/generate", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                        topic: currentTopic.trim(),
                        tone,
                        provider: s.activeProvider,
                        apiKey: s.keys[s.activeProvider] || "",
                        model: s.activeModel,
                        customPrompt,
                    }),
                });
                const data = await res.json();
                if (!res.ok) {
                    setError(data.error || "Something went wrong.");
                    return;
                }
                setNewsletter(data.newsletter);

                // Auto-save to history
                saveNewsletter(currentTopic.trim(), tone, data.newsletter);
                setHistory(getHistory());

                setTimeout(() => {
                    resultRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
                }, 150);
            } catch {
                setError("Network error. Please check your connection.");
            } finally {
                setLoading(false);
            }
        },
        [topic, tone, customPrompt]
    );

    function handleCopy() {
        navigator.clipboard.writeText(newsletter).then(() => {
            setCopied(true);
            setTimeout(() => setCopied(false), 2500);
        });
    }

    function handleSuggestionClick(s: string) {
        setTopic(s);
        setShareUrl("");
        handleGenerate(undefined, s);
    }

    function handleHistoryClick(entry: HistoryEntry) {
        setTopic(entry.topic);
        setTone(entry.tone);
        setNewsletter(entry.content);
        setShowHistory(false);
        setTimeout(() => {
            resultRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
        }, 150);
    }

    function handleDeleteEntry(id: string) {
        deleteEntry(id);
        setHistory(getHistory());
    }

    function handleClearHistory() {
        clearHistory();
        setHistory([]);
    }

    return (
        <div className="relative min-h-screen flex flex-col overflow-x-hidden">

            {/* --- HEADER --- */}
            <header className="fixed top-0 left-0 right-0 z-40 border-b border-[var(--border)] bg-[var(--header-bg)] backdrop-blur-sm">
                <div className="max-w-7xl mx-auto px-6 sm:px-10 lg:px-16 h-14 flex items-center justify-between">
                    <Link href="/" className="flex items-center gap-2 group">
                        <div
                            className="w-7 h-7 bg-[var(--accent)] flex items-center justify-center text-xs font-bold text-black transition-transform duration-200 group-hover:scale-110"
                            style={{ clipPath: "polygon(0 0, 100% 0, 85% 100%, 15% 100%)" }}
                        >
                            H
                        </div>
                        <span className="text-sm font-semibold tracking-tight" style={{ fontFamily: "var(--font-display)" }}>
                            HOT<span className="text-[var(--accent)]">TAKE</span>
                        </span>
                    </Link>
                    <div className="flex items-center gap-5">
                        <Link
                            href="/settings"
                            className="text-[10px] tracking-[0.15em] uppercase text-[var(--muted)] hover:text-[var(--accent)] transition-colors flex items-center gap-1.5"
                            style={{ fontFamily: "var(--font-display)" }}
                        >
                            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                <path strokeLinecap="square" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.066 2.573c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.573 1.066c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.066-2.573c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                                <path strokeLinecap="square" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                            </svg>
                            Settings
                        </Link>
                        <button
                            onClick={() => setShowHistory(!showHistory)}
                            className="text-[10px] tracking-[0.15em] uppercase text-[var(--muted)] hover:text-[var(--accent)] transition-colors duration-200 cursor-pointer flex items-center gap-2"
                            style={{ fontFamily: "var(--font-display)" }}
                        >
                            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                <path strokeLinecap="square" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            History
                            {history.length > 0 && (
                                <span className="bg-[var(--accent)] text-black text-[9px] px-1.5 py-0.5 font-bold">
                                    {history.length}
                                </span>
                            )}
                        </button>
                        <ThemeToggle />
                    </div>
                </div>
            </header>

            {/* --- HISTORY PANEL --- */}
            {showHistory && (
                <div className="fixed inset-0 z-50 flex justify-end">
                    <div
                        className="absolute inset-0 bg-black/60"
                        onClick={() => setShowHistory(false)}
                    />
                    <div className="relative w-full max-w-md bg-[var(--charcoal)] border-l border-[var(--border)] h-full overflow-y-auto animate-reveal-right p-6">
                        <div className="flex items-center justify-between mb-6">
                            <h2
                                className="text-lg font-bold"
                                style={{ fontFamily: "var(--font-display)" }}
                            >
                                History
                            </h2>
                            <div className="flex items-center gap-3">
                                {history.length > 0 && (
                                    <button
                                        onClick={handleClearHistory}
                                        className="text-[10px] uppercase tracking-[0.1em] text-red-400 hover:text-red-300 transition-colors cursor-pointer"
                                    >
                                        Clear All
                                    </button>
                                )}
                                <button
                                    onClick={() => setShowHistory(false)}
                                    className="text-[var(--muted)] hover:text-[var(--cream)] transition-colors cursor-pointer"
                                >
                                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                        <path strokeLinecap="square" d="M6 18L18 6M6 6l12 12" />
                                    </svg>
                                </button>
                            </div>
                        </div>

                        {history.length === 0 ? (
                            <div className="text-center py-16">
                                <p className="text-[var(--muted-dim)] text-sm mb-2">No newsletters yet.</p>
                                <p className="text-[var(--muted-faint)] text-xs">Generate your first one to see it here.</p>
                            </div>
                        ) : (
                            <div className="space-y-3">
                                {history.map((entry) => (
                                    <div
                                        key={entry.id}
                                        className="border border-[var(--border)] bg-[var(--surface)] p-4 hover:border-[var(--muted-faint)] transition-colors group"
                                    >
                                        <div className="flex items-start justify-between gap-3">
                                            <button
                                                onClick={() => handleHistoryClick(entry)}
                                                className="text-left flex-1 cursor-pointer"
                                            >
                                                <p className="text-sm font-medium text-[var(--cream)] mb-1 group-hover:text-[var(--accent)] transition-colors">
                                                    {entry.topic}
                                                </p>
                                                <div className="flex items-center gap-2">
                                                    <span className="text-[9px] uppercase tracking-wider text-[var(--muted-dim)] border border-[var(--border)] px-1.5 py-0.5">
                                                        {entry.tone}
                                                    </span>
                                                    <span className="text-[10px] text-[var(--muted-faint)]">
                                                        {new Date(entry.createdAt).toLocaleDateString("en-US", {
                                                            month: "short",
                                                            day: "numeric",
                                                            hour: "2-digit",
                                                            minute: "2-digit",
                                                        })}
                                                    </span>
                                                </div>
                                            </button>
                                            <button
                                                onClick={() => handleDeleteEntry(entry.id)}
                                                className="text-[var(--muted-faint)] hover:text-red-400 transition-colors opacity-0 group-hover:opacity-100 cursor-pointer"
                                            >
                                                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                                    <path strokeLinecap="square" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                                </svg>
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            )}

            {/* --- MAIN --- */}
            <main className="relative z-10 flex-1 pt-14">
                <section className="max-w-7xl mx-auto px-6 sm:px-10 lg:px-16">

                    {/* Hero */}
                    <div
                        ref={heroRef}
                        className={`pt-16 sm:pt-24 pb-8 stagger ${heroVisible ? "visible" : ""}`}
                    >
                        <p className="text-[10px] sm:text-xs tracking-[0.25em] uppercase text-[var(--muted)] mb-4 font-medium">
                            Generator
                        </p>
                        <h1
                            className="text-3xl sm:text-4xl lg:text-5xl font-bold leading-[1] tracking-[-0.03em] mb-2"
                            style={{ fontFamily: "var(--font-display)" }}
                        >
                            <span className="text-[var(--cream)]">Get your </span>
                            <span className="text-[var(--accent)]">hot take</span>
                        </h1>
                        <p className="text-sm text-[var(--muted)] max-w-lg mt-3 leading-relaxed">
                            Pick a tone, enter a topic, and we&apos;ll curate a newsletter from the latest real-time news.
                        </p>
                        {activeProviderName && (
                            <div className="flex items-center gap-2 mt-3">
                                <div className="w-1.5 h-1.5 bg-green-500" />
                                <span className="text-[10px] tracking-[0.1em] uppercase text-[var(--muted-dim)]">
                                    Using {activeProviderName}
                                </span>
                                <Link href="/settings" className="text-[10px] text-[var(--accent)] hover:underline">Change</Link>
                            </div>
                        )}
                    </div>

                    {/* --- FORM --- */}
                    <div
                        ref={formRef}
                        className={`pb-10 ${formVisible ? "animate-reveal-up" : "opacity-0"}`}
                    >
                        {/* Tone Selector */}
                        <div className="mb-5">
                            <p className="text-[10px] tracking-[0.2em] uppercase text-[var(--muted-dim)] mb-3 font-medium">
                                Newsletter Tone
                            </p>
                            <div className="flex gap-2 flex-wrap">
                                {TONES.map((t) => (
                                    <button
                                        key={t.key}
                                        onClick={() => setTone(t.key)}
                                        className={`px-5 py-2.5 text-xs font-medium transition-all duration-200 cursor-pointer border ${tone === t.key
                                            ? "bg-[var(--accent)] text-black border-[#ff6b35]"
                                            : "bg-transparent text-[var(--text-secondary)] border-[var(--border)] hover:border-[var(--accent)] hover:text-[var(--accent)]"
                                            }`}
                                        style={{ borderRadius: 0, fontFamily: "var(--font-display)" }}
                                    >
                                        <span className="mr-2">{t.icon}</span>
                                        {t.label}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Topic Input */}
                        <form onSubmit={handleGenerate} className="max-w-2xl">
                            <label
                                htmlFor="topic-input"
                                className="block text-[10px] tracking-[0.2em] uppercase text-[var(--muted-dim)] mb-3 font-medium"
                            >
                                Your Topic
                            </label>
                            <div className="flex flex-col sm:flex-row gap-3">
                                <div className="relative flex-1">
                                    <input
                                        type="text"
                                        id="topic-input"
                                        value={topic}
                                        onChange={(e) => setTopic(e.target.value)}
                                        placeholder="e.g. Artificial Intelligence, Urban Farming..."
                                        className="w-full bg-[var(--surface)] border-2 border-[var(--border)] px-5 py-4 text-sm text-[var(--cream)] placeholder:text-[var(--muted-dim)] outline-none transition-all duration-200 focus:border-[#ff6b35] hover:border-[var(--muted-faint)]"
                                        style={{ borderRadius: 0 }}
                                        disabled={loading}
                                        autoComplete="off"
                                    />
                                    {topic.trim() && (
                                        <div className="absolute right-4 top-1/2 -translate-y-1/2 w-2 h-2 bg-[var(--accent)]" />
                                    )}
                                </div>
                                <button
                                    type="submit"
                                    disabled={loading || !topic.trim()}
                                    className="bg-[var(--accent)] text-black font-semibold text-sm px-8 py-4 transition-all duration-200 hover:bg-[var(--accent-hover)] disabled:opacity-20 disabled:cursor-not-allowed active:scale-[0.97] cursor-pointer"
                                    style={{ borderRadius: 0, fontFamily: "var(--font-display)" }}
                                    id="generate-button"
                                >
                                    {loading ? (
                                        <span className="flex items-center gap-2 justify-center">
                                            <span className="w-4 h-4 border-2 border-black/30 border-t-black animate-spin" style={{ borderRadius: 0 }} />
                                            BREWING
                                        </span>
                                    ) : (
                                        "GET TAKE →"
                                    )}
                                </button>
                            </div>
                        </form>

                        {/* Suggestion Chips */}
                        <div className="mt-5">
                            <p className="text-[10px] tracking-[0.2em] uppercase text-[var(--muted-faint)] mb-3 font-medium">
                                Popular Topics
                            </p>
                            <div className="flex flex-wrap gap-2">
                                {SUGGESTIONS.map((s) => (
                                    <button
                                        key={s}
                                        onClick={() => handleSuggestionClick(s)}
                                        disabled={loading}
                                        className="px-4 py-2 text-xs border border-[var(--border)] bg-transparent text-[var(--muted)] transition-all duration-200 hover:border-[var(--accent)] hover:text-[var(--accent)] hover:translate-x-0.5 hover:-translate-y-0.5 disabled:opacity-20 disabled:cursor-not-allowed cursor-pointer"
                                        style={{ borderRadius: 0, fontFamily: "var(--font-display)" }}
                                    >
                                        {s}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* --- ADVANCED: CUSTOM PROMPTS --- */}
                        <div className="mt-5">
                            <button
                                onClick={() => setShowAdvanced(!showAdvanced)}
                                className="text-[10px] tracking-[0.2em] uppercase text-[var(--muted)] mb-3 font-medium flex items-center gap-2 cursor-pointer hover:text-[var(--accent)] transition-colors"
                            >
                                <span className={`transition-transform duration-200 ${showAdvanced ? 'rotate-90' : ''}`}>▸</span>
                                Advanced Options
                            </button>
                            {showAdvanced && (
                                <div className="animate-reveal-up">
                                    <label
                                        htmlFor="custom-prompt"
                                        className="block text-[10px] tracking-[0.2em] uppercase text-[var(--muted)] mb-2 font-medium"
                                    >
                                        Custom Instructions
                                    </label>
                                    <textarea
                                        id="custom-prompt"
                                        value={customPrompt}
                                        onChange={(e) => setCustomPrompt(e.target.value)}
                                        placeholder="e.g. Keep it under 500 words, Focus on startups, Include data/stats, Write for a technical audience..."
                                        rows={3}
                                        className="w-full max-w-2xl bg-[var(--surface)] border-2 border-[var(--border)] px-4 py-3 text-sm text-[var(--foreground)] placeholder:text-[var(--muted)] outline-none transition-all duration-200 focus:border-[var(--accent)] resize-y"
                                        style={{ borderRadius: 0 }}
                                    />
                                    <p className="text-[10px] text-[var(--muted)] mt-1.5">These instructions will be appended to the AI prompt.</p>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* --- ERROR --- */}
                    {error && (
                        <div className="max-w-2xl mb-8 animate-reveal-up">
                            <div className="border-l-4 border-red-500 bg-red-500/5 px-5 py-4 text-sm text-red-400 flex items-start gap-3">
                                <span className="text-red-500 font-bold text-base leading-none mt-0.5">!</span>
                                {error}
                            </div>
                        </div>
                    )}

                    {/* --- LOADING --- */}
                    {loading && (
                        <div className="max-w-3xl pb-16 animate-fade-in">
                            <div className="border border-[var(--border)] bg-[var(--surface)] p-8">
                                <LoadingSkeleton />
                            </div>
                        </div>
                    )}

                    {/* --- NEWSLETTER RESULT --- */}
                    {newsletter && !loading && (
                        <div ref={resultRef} className="max-w-3xl pb-20 animate-reveal-up">
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                                <div>
                                    <p className="text-[10px] tracking-[0.2em] uppercase text-[var(--muted-dim)] mb-1 font-medium">
                                        Generated Newsletter
                                    </p>
                                    <p className="text-sm text-[var(--muted)]">
                                        <span className="text-[var(--accent)] font-medium">{topic}</span>
                                        <span className="mx-2 text-[#2a2a2a]">·</span>
                                        <span className="text-[var(--muted-dim)]">{TONES.find(t => t.key === tone)?.icon} {tone}</span>
                                    </p>
                                </div>
                                <div className="flex flex-wrap gap-2">
                                    <button
                                        onClick={handleCopy}
                                        className="flex items-center gap-2 px-4 py-2 border border-[var(--border)] text-xs uppercase tracking-[0.1em] text-[var(--muted)] transition-all duration-200 hover:border-[var(--accent)] hover:text-[var(--accent)] active:scale-[0.97] cursor-pointer"
                                        style={{ borderRadius: 0, fontFamily: "var(--font-display)" }}
                                        id="copy-button"
                                    >
                                        {copied ? "✓ COPIED" : "COPY"}
                                    </button>
                                    <button
                                        onClick={() => exportAsHTML(newsletter, topic)}
                                        className="flex items-center gap-2 px-4 py-2 border border-[var(--border)] text-xs uppercase tracking-[0.1em] text-[var(--muted)] transition-all duration-200 hover:border-[var(--accent)] hover:text-[var(--accent)] active:scale-[0.97] cursor-pointer"
                                        style={{ borderRadius: 0, fontFamily: "var(--font-display)" }}
                                    >
                                        HTML ↓
                                    </button>
                                    <button
                                        onClick={exportAsPDF}
                                        className="flex items-center gap-2 px-4 py-2 border border-[var(--border)] text-xs uppercase tracking-[0.1em] text-[var(--muted)] transition-all duration-200 hover:border-[var(--accent)] hover:text-[var(--accent)] active:scale-[0.97] cursor-pointer"
                                        style={{ borderRadius: 0, fontFamily: "var(--font-display)" }}
                                    >
                                        PDF ↓
                                    </button>
                                    <button
                                        onClick={() => {
                                            const url = createShareURL(topic, tone, newsletter);
                                            setShareUrl(url);
                                            navigator.clipboard.writeText(url);
                                            setShareCopied(true);
                                            setTimeout(() => setShareCopied(false), 2500);
                                        }}
                                        className="flex items-center gap-2 px-4 py-2 border border-[var(--border)] text-xs uppercase tracking-[0.1em] text-[var(--muted)] transition-all duration-200 hover:border-[var(--accent)] hover:text-[var(--accent)] active:scale-[0.97] cursor-pointer"
                                        style={{ borderRadius: 0, fontFamily: "var(--font-display)" }}
                                    >
                                        {shareCopied ? "✓ LINK COPIED" : "SHARE"}
                                    </button>
                                </div>
                            </div>

                            <article className="border border-[var(--border)] bg-[var(--charcoal)] p-6 sm:p-10">
                                <div className="w-16 h-1 bg-[var(--accent)] mb-8" />
                                <div
                                    className="newsletter-content"
                                    dangerouslySetInnerHTML={{ __html: renderMarkdown(newsletter) }}
                                />
                            </article>
                        </div>
                    )}
                </section>
            </main>

            {/* â•â•â• FOOTER â•â•â• */}
            <footer className="relative z-10 border-t border-[var(--border)]">
                <div className="max-w-7xl mx-auto px-6 sm:px-10 lg:px-16 py-6 flex items-center justify-between">
                    <p className="text-[10px] text-[var(--muted-dim)]">
                        © 2026 HotTake. All rights reserved.
                    </p>
                    <p className="text-[10px] text-[var(--muted-faint)]">
                        AI-generated content may contain inaccuracies.
                    </p>
                </div>
            </footer>
        </div>
    );
}
