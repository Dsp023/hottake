import { NextResponse } from "next/server";
import { fetchNews } from "@/utils/rss";
import { generateNewsletter } from "@/utils/ai-provider";

// Provider configs needed server-side for baseURL lookup
const PROVIDER_META = {
    gemini: { sdkType: "gemini", baseURL: null, defaultModel: "gemini-2.5-flash" },
    openai: { sdkType: "openai-compatible", baseURL: "https://api.openai.com/v1", defaultModel: "gpt-4o-mini" },
    anthropic: { sdkType: "anthropic", baseURL: null, defaultModel: "claude-sonnet-4-20250514" },
    perplexity: { sdkType: "openai-compatible", baseURL: "https://api.perplexity.ai", defaultModel: "sonar" },
    groq: { sdkType: "openai-compatible", baseURL: "https://api.groq.com/openai/v1", defaultModel: "llama-3.3-70b-versatile" },
    mistral: { sdkType: "openai-compatible", baseURL: "https://api.mistral.ai/v1", defaultModel: "mistral-small-latest" },
};

export async function POST(req) {
    try {
        const body = await req.json();
        const { topic, tone, provider: providerId, apiKey: clientKey, model: clientModel, customPrompt } = body;

        if (!topic || typeof topic !== "string" || topic.trim().length === 0) {
            return NextResponse.json({ error: "A valid topic is required." }, { status: 400 });
        }

        // Determine provider — fallback to gemini
        const provider = providerId && PROVIDER_META[providerId] ? providerId : "gemini";
        const meta = PROVIDER_META[provider];

        // Determine API key — client key takes priority, then env fallback for Gemini
        let apiKey = clientKey;
        if (!apiKey && provider === "gemini") {
            apiKey = process.env.GEMINI_API_KEY;
        }
        if (!apiKey) {
            return NextResponse.json(
                { error: `No API key configured for ${provider}. Go to Settings to add one.` },
                { status: 400 }
            );
        }

        const validTones = ["professional", "casual", "sarcastic"];
        const selectedTone = validTones.includes(tone) ? tone : "professional";
        const selectedModel = clientModel || meta.defaultModel;

        const articles = await fetchNews(topic.trim());

        if (!articles || articles.length === 0) {
            return NextResponse.json(
                { error: "No recent news found for this topic. Try something broader." },
                { status: 404 }
            );
        }

        const newsletterContent = await generateNewsletter({
            provider,
            apiKey,
            model: selectedModel,
            baseURL: meta.baseURL,
            sdkType: meta.sdkType,
            topic: topic.trim(),
            articles,
            tone: selectedTone,
            customPrompt: customPrompt || "",
        });

        return NextResponse.json(
            { newsletter: newsletterContent, tone: selectedTone, provider, model: selectedModel },
            { status: 200 }
        );
    } catch (error) {
        console.error("API Error:", error);

        // Provide helpful error messages for common issues
        const msg = error.message || "An internal server error occurred.";
        const status = msg.includes("API key") || msg.includes("authentication") ? 401 : 500;

        return NextResponse.json({ error: msg }, { status });
    }
}
