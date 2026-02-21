export interface ProviderModel {
    id: string;
    name: string;
}

export interface ProviderConfig {
    id: string;
    name: string;
    icon: string;
    sdkType: "gemini" | "openai-compatible" | "anthropic";
    baseURL?: string;
    models: ProviderModel[];
    placeholder: string;
    helpUrl: string;
}

export const PROVIDERS: ProviderConfig[] = [
    {
        id: "gemini",
        name: "Google Gemini",
        icon: "✦",
        sdkType: "gemini",
        models: [
            { id: "gemini-2.5-flash", name: "Gemini 2.5 Flash" },
            { id: "gemini-2.5-pro", name: "Gemini 2.5 Pro" },
            { id: "gemini-2.0-flash", name: "Gemini 2.0 Flash" },
        ],
        placeholder: "AIzaSy...",
        helpUrl: "https://aistudio.google.com/apikey",
    },
    {
        id: "openai",
        name: "OpenAI",
        icon: "◎",
        sdkType: "openai-compatible",
        baseURL: "https://api.openai.com/v1",
        models: [
            { id: "gpt-4o", name: "GPT-4o" },
            { id: "gpt-4o-mini", name: "GPT-4o Mini" },
            { id: "gpt-4.1", name: "GPT-4.1" },
            { id: "gpt-4.1-mini", name: "GPT-4.1 Mini" },
        ],
        placeholder: "sk-...",
        helpUrl: "https://platform.openai.com/api-keys",
    },
    {
        id: "anthropic",
        name: "Anthropic",
        icon: "◈",
        sdkType: "anthropic",
        models: [
            { id: "claude-sonnet-4-20250514", name: "Claude Sonnet 4" },
            { id: "claude-3-5-haiku-20241022", name: "Claude 3.5 Haiku" },
        ],
        placeholder: "sk-ant-...",
        helpUrl: "https://console.anthropic.com/settings/keys",
    },
    {
        id: "perplexity",
        name: "Perplexity",
        icon: "◉",
        sdkType: "openai-compatible",
        baseURL: "https://api.perplexity.ai",
        models: [
            { id: "sonar", name: "Sonar" },
            { id: "sonar-pro", name: "Sonar Pro" },
            { id: "sonar-reasoning", name: "Sonar Reasoning" },
        ],
        placeholder: "pplx-...",
        helpUrl: "https://docs.perplexity.ai/guides/getting-started",
    },
    {
        id: "groq",
        name: "Groq",
        icon: "⚡",
        sdkType: "openai-compatible",
        baseURL: "https://api.groq.com/openai/v1",
        models: [
            { id: "llama-3.3-70b-versatile", name: "Llama 3.3 70B" },
            { id: "llama-3.1-8b-instant", name: "Llama 3.1 8B" },
            { id: "mixtral-8x7b-32768", name: "Mixtral 8x7B" },
        ],
        placeholder: "gsk_...",
        helpUrl: "https://console.groq.com/keys",
    },
    {
        id: "mistral",
        name: "Mistral",
        icon: "◆",
        sdkType: "openai-compatible",
        baseURL: "https://api.mistral.ai/v1",
        models: [
            { id: "mistral-large-latest", name: "Mistral Large" },
            { id: "mistral-small-latest", name: "Mistral Small" },
            { id: "open-mistral-nemo", name: "Mistral Nemo" },
        ],
        placeholder: "...",
        helpUrl: "https://console.mistral.ai/api-keys/",
    },
];

export function getProvider(id: string): ProviderConfig | undefined {
    return PROVIDERS.find((p) => p.id === id);
}
