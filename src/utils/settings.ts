export interface UserSettings {
    activeProvider: string;
    activeModel: string;
    keys: Record<string, string>;
}

const SETTINGS_KEY = "hottake_settings";

const DEFAULT_SETTINGS: UserSettings = {
    activeProvider: "gemini",
    activeModel: "gemini-2.5-flash",
    keys: {},
};

export function getSettings(): UserSettings {
    if (typeof window === "undefined") return DEFAULT_SETTINGS;
    try {
        const raw = localStorage.getItem(SETTINGS_KEY);
        if (!raw) return DEFAULT_SETTINGS;
        return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
    } catch {
        return DEFAULT_SETTINGS;
    }
}

export function saveSettings(settings: UserSettings): void {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
}

export function getApiKey(providerId: string): string {
    return getSettings().keys[providerId] || "";
}

export function setApiKey(providerId: string, key: string): void {
    const settings = getSettings();
    settings.keys[providerId] = key;
    saveSettings(settings);
}

export function setActiveProvider(providerId: string, modelId: string): void {
    const settings = getSettings();
    settings.activeProvider = providerId;
    settings.activeModel = modelId;
    saveSettings(settings);
}
