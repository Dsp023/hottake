import { GoogleGenerativeAI } from '@google/generative-ai';

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');

const TONE_INSTRUCTIONS = {
    professional: `Write in a professional, authoritative tone. Use formal language, precise terminology, and structured analysis. 
Think: Bloomberg, The Economist, or McKinsey reports. No slang, no jokes. Data-driven and insightful.`,

    casual: `Write in a friendly, conversational tone. Use everyday language, short sentences, and a warm vibe.
Think: Morning Brew or The Hustle. Light humor is welcome. Make complex topics feel approachable and fun to read.`,

    sarcastic: `Write in a witty, sarcastic tone with sharp commentary. Use dry humor, bold opinions, and clever observations.
Think: The Daily Show meets tech commentary. Be entertaining first, informative second. Hot takes encouraged.`,
};

export async function generateNewsletter(topic, articles, tone = 'professional') {
    if (!process.env.GEMINI_API_KEY) {
        throw new Error('GEMINI_API_KEY is not configured. Add it to your .env.local file.');
    }

    const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });

    const toneInstruction = TONE_INSTRUCTIONS[tone] || TONE_INSTRUCTIONS.professional;

    const articlesText = articles
        .map(
            (a, i) =>
                `Article ${i + 1}:\nTitle: ${a.title}\nSource: ${a.source}\nDate: ${a.pubDate}\nLink: ${a.link}`
        )
        .join('\n\n');

    const prompt = `You are an expert newsletter curator specializing in the topic: "${topic}".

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
6. Do NOT mention that you are an AI. Act as a professional curator.

Now, write the newsletter:`;

    const result = await model.generateContent(prompt);
    return result.response.text();
}
