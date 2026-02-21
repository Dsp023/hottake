export interface HistoryEntry {
    id: string;
    topic: string;
    tone: string;
    content: string;
    createdAt: string;
}

const STORAGE_KEY = "hottake_history";

function generateId(): string {
    return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export function getHistory(): HistoryEntry[] {
    if (typeof window === "undefined") return [];
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) return [];
        const parsed = JSON.parse(raw) as HistoryEntry[];
        return parsed.sort(
            (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
    } catch {
        return [];
    }
}

export function saveNewsletter(
    topic: string,
    tone: string,
    content: string
): HistoryEntry {
    const entry: HistoryEntry = {
        id: generateId(),
        topic,
        tone,
        content,
        createdAt: new Date().toISOString(),
    };
    const history = getHistory();
    // Keep max 20 entries
    const updated = [entry, ...history].slice(0, 20);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    return entry;
}

export function deleteEntry(id: string): void {
    const history = getHistory().filter((e) => e.id !== id);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(history));
}

export function clearHistory(): void {
    localStorage.removeItem(STORAGE_KEY);
}
