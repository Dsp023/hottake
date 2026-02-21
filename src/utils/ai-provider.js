import { GoogleGenerativeAI } from "@google/generative-ai";
import OpenAI from "openai";
import Anthropic from "@anthropic-ai/sdk";

const TONE_INSTRUCTIONS = {
    professional: `Write in a professional, authoritative tone. Use formal language, precise terminology, and structured analysis. 
Think: Bloomberg, The Economist, or McKinsey reports. No slang, no jokes. Data-driven and insightful.`,
    casual: `Write in a friendly, conversational tone. Use everyday language, short sentences, and a warm vibe.
Think: Morning Brew or The Hustle. Light humor is welcome. Make complex topics feel approachable and fun to read.`,
    sarcastic: `Write in a witty, sarcastic tone with sharp commentary. Use dry humor, bold opinions, and clever observations.
Think: The Daily Show meets tech commentary. Be entertaining first, informative second. Hot takes encouraged.`,
};

function buildPrompt(topic, articles, tone, customPrompt) {
    const toneInstruction = TONE_INSTRUCTIONS[tone] || TONE_INSTRUCTIONS.professional;

    const articlesText = articles
        .map(
            (a, i) =>
                `Article ${i + 1}:\nTitle: ${a.title}\nSource: ${a.source}\nDate: ${a.pubDate}\nLink: ${a.link}`
        )
        .join("\n\n");

    let prompt = `You are an expert newsletter curator specializing in the topic: "${topic}".

WRITING STYLE:
${toneInstruction}

Your task is to write a compelling newsletter based on the following recent news articles.

Here are the articles:
${articlesText}

Requirements:
1. Start with a catchy title for the newsletter issue.
2. Write a brief introduction summarizing this week's news in this niche.
3. Highlight the top 3-5 most important stories. For each story:
   - Provide an engaging headline.
   - Summarize the core message in 2-3 sentences.
   - Include a clear call-to-action or insight.
   - ALWAYS include the Markdown link to the original article.
4. Conclude with a short sign-off that matches the tone.
5. Format the entire response in clean Markdown. Do NOT use HTML tags.
6. Do NOT mention that you are an AI. Act as a professional curator.`;

    if (customPrompt && customPrompt.trim()) {
        prompt += `\n\nADDITIONAL INSTRUCTIONS FROM THE USER:\n${customPrompt.trim()}`;
    }

    prompt += `\n\nNow, write the newsletter:`;
    return prompt;
}

/* ─── GEMINI ─── */
async function generateWithGemini(apiKey, model, prompt) {
    const genAI = new GoogleGenerativeAI(apiKey);
    const m = genAI.getGenerativeModel({ model });
    const result = await m.generateContent(prompt);
    return result.response.text();
}

/* ─── OPENAI-COMPATIBLE (OpenAI, Perplexity, Groq, Mistral) ─── */
async function generateWithOpenAI(apiKey, model, baseURL, prompt) {
    const client = new OpenAI({ apiKey, baseURL });
    const completion = await client.chat.completions.create({
        model,
        messages: [{ role: "user", content: prompt }],
        temperature: 0.7,
    });
    return completion.choices[0]?.message?.content || "";
}

/* ─── ANTHROPIC ─── */
async function generateWithAnthropic(apiKey, model, prompt) {
    const client = new Anthropic({ apiKey });
    const message = await client.messages.create({
        model,
        max_tokens: 4096,
        messages: [{ role: "user", content: prompt }],
    });
    const textBlock = message.content.find((b) => b.type === "text");
    return textBlock?.text || "";
}

export async function generateNewsletter({
    provider,
    apiKey,
    model,
    baseURL,
    sdkType,
    topic,
    articles,
    tone,
    customPrompt,
}) {
    const prompt = buildPrompt(topic, articles, tone, customPrompt);

    switch (sdkType) {
        case "gemini":
            return generateWithGemini(apiKey, model, prompt);

        case "openai-compatible":
            return generateWithOpenAI(apiKey, model, baseURL, prompt);

        case "anthropic":
            return generateWithAnthropic(apiKey, model, prompt);

        default:
            throw new Error(`Unsupported provider type: ${sdkType}`);
    }
}
