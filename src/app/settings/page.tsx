"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { PROVIDERS, type ProviderConfig } from "@/utils/providers";
import { getSettings, saveSettings, type UserSettings } from "@/utils/settings";
import { ThemeToggle } from "@/components/theme-provider";

export default function SettingsPage() {
    const [settings, setSettings] = useState<UserSettings>({
        activeProvider: "gemini",
        activeModel: "gemini-2.5-flash",
        keys: {},
    });
    const [revealedKeys, setRevealedKeys] = useState<Record<string, boolean>>({});
    const [saved, setSaved] = useState(false);
    const [testing, setTesting] = useState<string | null>(null);
    const [testResult, setTestResult] = useState<Record<string, { ok: boolean; msg: string }>>({});

    useEffect(() => {
        setSettings(getSettings());
    }, []);

    function handleSelectProvider(provider: ProviderConfig) {
        const updated = {
            ...settings,
            activeProvider: provider.id,
            activeModel: provider.models[0].id,
        };
        setSettings(updated);
        saveSettings(updated);
        flashSaved();
    }

    function handleModelChange(modelId: string) {
        const updated = { ...settings, activeModel: modelId };
        setSettings(updated);
        saveSettings(updated);
        flashSaved();
    }

    function handleKeyChange(providerId: string, key: string) {
        const updated = {
            ...settings,
            keys: { ...settings.keys, [providerId]: key },
        };
        setSettings(updated);
        saveSettings(updated);
    }

    function toggleReveal(providerId: string) {
        setRevealedKeys((prev) => ({ ...prev, [providerId]: !prev[providerId] }));
    }

    function flashSaved() {
        setSaved(true);
        setTimeout(() => setSaved(false), 1500);
    }

    function handleSaveKey(providerId: string) {
        saveSettings(settings);
        flashSaved();
    }

    async function handleTestConnection(provider: ProviderConfig) {
        const key = settings.keys[provider.id];
        if (!key) {
            setTestResult((prev) => ({
                ...prev,
                [provider.id]: { ok: false, msg: "No API key entered." },
            }));
            return;
        }

        setTesting(provider.id);
        setTestResult((prev) => {
            const next = { ...prev };
            delete next[provider.id];
            return next;
        });

        try {
            const res = await fetch("/api/generate", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    topic: "technology",
                    tone: "casual",
                    provider: provider.id,
                    apiKey: key,
                    model: provider.models[0].id,
                }),
            });

            if (res.ok) {
                setTestResult((prev) => ({
                    ...prev,
                    [provider.id]: { ok: true, msg: "Connection successful!" },
                }));
            } else {
                const data = await res.json();
                setTestResult((prev) => ({
                    ...prev,
                    [provider.id]: { ok: false, msg: data.error || "Connection failed." },
                }));
            }
        } catch {
            setTestResult((prev) => ({
                ...prev,
                [provider.id]: { ok: false, msg: "Network error." },
            }));
        } finally {
            setTesting(null);
        }
    }

    const activeProvider = PROVIDERS.find((p) => p.id === settings.activeProvider);

    return (
        <div className="relative min-h-screen flex flex-col overflow-x-hidden">
            {/* â•â•â• HEADER â•â•â• */}
            <header className="fixed top-0 left-0 right-0 z-40 border-b border-[var(--border)] bg-[var(--header-bg)] backdrop-blur-sm">
                <div className="max-w-7xl mx-auto px-6 sm:px-10 lg:px-16 h-14 flex items-center justify-between">
                    <Link href="/" className="flex items-center gap-2 group">
                        <div
                            className="w-7 h-7 bg-[var(--accent)] flex items-center justify-center text-xs font-bold text-black transition-transform duration-200 group-hover:scale-110"
                            style={{ clipPath: "polygon(0 0, 100% 0, 85% 100%, 15% 100%)" }}
                        >
                            H
                        </div>
                        <span
                            className="text-sm font-semibold tracking-tight"
                            style={{ fontFamily: "var(--font-display)" }}
                        >
                            HOT<span className="text-[var(--accent)]">TAKE</span>
                        </span>
                    </Link>
                    <div className="flex items-center gap-5">
                        <Link
                            href="/generate"
                            className="text-[10px] tracking-[0.15em] uppercase text-[var(--muted)] hover:text-[var(--accent)] transition-colors"
                            style={{ fontFamily: "var(--font-display)" }}
                        >
                            Generator
                        </Link>
                        {saved && (
                            <span className="text-[10px] tracking-[0.1em] uppercase text-green-400 animate-fade-in">
                                ✓ Saved
                            </span>
                        )}
                        <ThemeToggle />
                    </div>
                </div>
            </header>

            {/* ——— MAIN ——— */}
            <main className="relative z-10 flex-1 pt-14">
                <section className="max-w-4xl mx-auto px-6 sm:px-10 lg:px-16">
                    {/* Page Header */}
                    <div className="pt-16 sm:pt-24 pb-10">
                        <p className="text-[10px] sm:text-xs tracking-[0.25em] uppercase text-[var(--muted)] mb-4 font-medium">
                            Settings
                        </p>
                        <h1
                            className="text-2xl sm:text-3xl font-bold tracking-[-0.03em] text-[var(--cream)] mb-2"
                            style={{ fontFamily: "var(--font-display)" }}
                        >
                            AI Provider
                        </h1>
                        <p className="text-sm text-[var(--muted)] max-w-lg leading-relaxed">
                            Choose your AI provider and configure your API key. Keys are stored
                            locally in your browser — never sent to our servers.
                        </p>
                    </div>

                    {/* ——— PROVIDER CARDS ——— */}
                    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-0 border border-[var(--border)] mb-12">
                        {PROVIDERS.map((provider) => {
                            const isActive = settings.activeProvider === provider.id;
                            const hasKey = !!settings.keys[provider.id];
                            return (
                                <button
                                    key={provider.id}
                                    onClick={() => handleSelectProvider(provider)}
                                    className={`p-4 sm:p-5 border-r border-b border-[var(--border)] last:border-r-0 transition-all duration-200 cursor-pointer text-left group ${isActive
                                        ? "bg-[var(--accent)]/10 border-b-2 border-b-[#ff6b35]"
                                        : "bg-transparent hover:bg-[var(--surface)]"
                                        }`}
                                    style={{ borderRadius: 0 }}
                                >
                                    <span className="text-xl mb-2 block">{provider.icon}</span>
                                    <p
                                        className={`text-xs font-medium mb-1 transition-colors ${isActive ? "text-[var(--accent)]" : "text-[var(--text-secondary)] group-hover:text-[var(--cream)]"
                                            }`}
                                        style={{ fontFamily: "var(--font-display)" }}
                                    >
                                        {provider.name}
                                    </p>
                                    <div className="flex items-center gap-1.5">
                                        <div
                                            className={`w-1.5 h-1.5 ${hasKey ? "bg-green-500" : "bg-[#3a3a3a]"
                                                }`}
                                        />
                                        <span className="text-[9px] text-[var(--muted-dim)] uppercase tracking-wider">
                                            {hasKey ? "Key set" : "No key"}
                                        </span>
                                    </div>
                                </button>
                            );
                        })}
                    </div>

                    {/* ——— ACTIVE PROVIDER CONFIG ——— */}
                    {activeProvider && (
                        <div className="border border-[var(--border)] bg-[var(--charcoal)] p-6 sm:p-8 mb-8 animate-fade-in">
                            <div className="flex items-center gap-3 mb-6">
                                <span className="text-2xl">{activeProvider.icon}</span>
                                <div>
                                    <h2
                                        className="text-base font-semibold text-[var(--cream)]"
                                        style={{ fontFamily: "var(--font-display)" }}
                                    >
                                        {activeProvider.name}
                                    </h2>
                                    <a
                                        href={activeProvider.helpUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="text-[10px] text-[var(--accent)] hover:underline"
                                    >
                                        Get API Key →
                                    </a>
                                </div>
                            </div>

                            {/* API Key Input */}
                            <div className="mb-6">
                                <label
                                    htmlFor="api-key-input"
                                    className="block text-[10px] tracking-[0.2em] uppercase text-[var(--muted-dim)] mb-2 font-medium"
                                >
                                    API Key
                                </label>
                                <div className="flex gap-2">
                                    <div className="relative flex-1">
                                        <input
                                            id="api-key-input"
                                            type={revealedKeys[activeProvider.id] ? "text" : "password"}
                                            value={settings.keys[activeProvider.id] || ""}
                                            onChange={(e) =>
                                                handleKeyChange(activeProvider.id, e.target.value)
                                            }
                                            placeholder={activeProvider.placeholder}
                                            className="w-full bg-[var(--surface)] border-2 border-[var(--border)] px-4 py-3 text-sm text-[var(--cream)] placeholder:text-[var(--muted-faint)] outline-none transition-all duration-200 focus:border-[#ff6b35] font-mono"
                                            style={{ borderRadius: 0 }}
                                            autoComplete="off"
                                        />
                                    </div>
                                    <button
                                        onClick={() => toggleReveal(activeProvider.id)}
                                        className="px-4 border-2 border-[var(--border)] text-[var(--muted)] hover:border-[var(--muted-faint)] hover:text-[var(--cream)] transition-all cursor-pointer text-xs"
                                        style={{ borderRadius: 0 }}
                                        title={revealedKeys[activeProvider.id] ? "Hide" : "Show"}
                                    >
                                        {revealedKeys[activeProvider.id] ? "HIDE" : "SHOW"}
                                    </button>
                                    <button
                                        onClick={() => handleSaveKey(activeProvider.id)}
                                        className="px-5 bg-[var(--accent)] text-black text-xs font-semibold transition-all hover:bg-[var(--accent-hover)] active:scale-[0.97] cursor-pointer"
                                        style={{ borderRadius: 0, fontFamily: "var(--font-display)" }}
                                    >
                                        SAVE
                                    </button>
                                </div>
                            </div>

                            {/* Model Selector */}
                            <div className="mb-6">
                                <label
                                    htmlFor="model-select"
                                    className="block text-[10px] tracking-[0.2em] uppercase text-[var(--muted-dim)] mb-2 font-medium"
                                >
                                    Model
                                </label>
                                <div className="flex flex-wrap gap-2">
                                    {activeProvider.models.map((model) => (
                                        <button
                                            key={model.id}
                                            onClick={() => handleModelChange(model.id)}
                                            className={`px-4 py-2.5 text-xs font-medium transition-all duration-200 cursor-pointer border ${settings.activeModel === model.id
                                                ? "bg-[var(--accent)] text-black border-[#ff6b35]"
                                                : "bg-transparent text-[var(--text-secondary)] border-[var(--border)] hover:border-[var(--accent)] hover:text-[var(--accent)]"
                                                }`}
                                            style={{ borderRadius: 0, fontFamily: "var(--font-display)" }}
                                        >
                                            {model.name}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {/* Test Connection */}
                            <div className="flex items-center gap-4">
                                <button
                                    onClick={() => handleTestConnection(activeProvider)}
                                    disabled={testing === activeProvider.id || !settings.keys[activeProvider.id]}
                                    className="px-5 py-2.5 border border-[var(--border)] text-xs uppercase tracking-[0.1em] text-[var(--text-secondary)] transition-all duration-200 hover:border-[var(--accent)] hover:text-[var(--accent)] disabled:opacity-20 disabled:cursor-not-allowed cursor-pointer"
                                    style={{ borderRadius: 0, fontFamily: "var(--font-display)" }}
                                >
                                    {testing === activeProvider.id ? (
                                        <span className="flex items-center gap-2">
                                            <span
                                                className="w-3 h-3 border-2 border-[#525252] border-t-[#ff6b35] animate-spin"
                                                style={{ borderRadius: 0 }}
                                            />
                                            TESTING
                                        </span>
                                    ) : (
                                        "TEST CONNECTION"
                                    )}
                                </button>

                                {testResult[activeProvider.id] && (
                                    <span
                                        className={`text-xs ${testResult[activeProvider.id].ok
                                            ? "text-green-400"
                                            : "text-red-400"
                                            } animate-fade-in`}
                                    >
                                        {testResult[activeProvider.id].ok ? "✓" : "✕"}{" "}
                                        {testResult[activeProvider.id].msg}
                                    </span>
                                )}
                            </div>
                        </div>
                    )}

                    {/* ——— INFO ——— */}
                    <div className="border-l-4 border-[var(--border)] pl-5 py-3 mb-16">
                        <p className="text-xs text-[var(--muted-dim)] leading-relaxed">
                            API keys are stored in your browser&apos;s localStorage and sent
                            directly to the provider&apos;s API. They are never stored on or
                            routed through any third-party server.
                        </p>
                    </div>
                </section>
            </main>

            {/* ——— FOOTER ——— */}
            <footer className="relative z-10 border-t border-[var(--border)]">
                <div className="max-w-7xl mx-auto px-6 sm:px-10 lg:px-16 py-6 flex items-center justify-between">
                    <p className="text-[10px] text-[var(--muted-dim)]">
                        © 2026 HotTake. All rights reserved.
                    </p>
                    <Link
                        href="/generate"
                        className="text-[10px] uppercase tracking-[0.15em] text-[var(--muted-dim)] hover:text-[var(--accent)] transition-colors"
                        style={{ fontFamily: "var(--font-display)" }}
                    >
                        Back to Generator →
                    </Link>
                </div>
            </footer>
        </div>
    );
}
