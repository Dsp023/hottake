export function createShareURL(topic: string, tone: string, content: string): string {
    const payload = JSON.stringify({ topic, tone, content });
    const encoded = btoa(unescape(encodeURIComponent(payload)));
    const origin = typeof window !== "undefined" ? window.location.origin : "";
    return `${origin}/share/${encoded}`;
}

export function decodeShareData(
    id: string
): { topic: string; tone: string; content: string } | null {
    try {
        const decoded = decodeURIComponent(escape(atob(id)));
        const parsed = JSON.parse(decoded);
        if (parsed.topic && parsed.content) {
            return parsed;
        }
        return null;
    } catch {
        return null;
    }
}
