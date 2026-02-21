/**
 * Consolidated Markdown Parser & Sanitizer for HotTake
 * Handles conversion of basic MD syntax to HTML with safety guards.
 */

export function parseMarkdown(md: string): string {
    if (!md) return "";

    // 1. Basic Sanitization: Strip existing HTML to prevent XSS
    let sanitized = md.replace(/<[^>]*>?/gm, '');

    // 2. Markdown Conversion
    let html = sanitized
        .replace(/^### (.*$)/gim, "<h3>$1</h3>")
        .replace(/^## (.*$)/gim, "<h2>$1</h2>")
        .replace(/^# (.*$)/gim, "<h1>$1</h1>")
        .replace(/\*\*\*(.*?)\*\*\*/gim, "<strong><em>$1</em></strong>")
        .replace(/\*\*(.*?)\*\*/gim, "<strong>$1</strong>")
        .replace(/\*(.*?)\*/gim, "<em>$1</em>")
        .replace(
            /\[(.*?)\]\((.*?)\)/gim,
            (match, text, url) => {
                // Ensure URL is safe (http/https/relative)
                const isSafe = /^https?:\/\/|^\//.test(url);
                return `<a href="${isSafe ? url : '#'}" target="_blank" rel="noopener noreferrer">${text}</a>`;
            }
        )
        .replace(/^\> (.*$)/gim, "<blockquote>$1</blockquote>")
        .replace(/^---$/gim, "<hr />")
        .replace(/^\- (.*$)/gim, "<li>$1</li>")
        .replace(/^\* (.*$)/gim, "<li>$1</li>")
        .replace(/\n\n/gim, "</p><p>")
        .replace(/\n/gim, "<br />");

    // Wrap list items
    html = html.replace(/((?:<li>[\s\S]*?<\/li>\s*)+)/gi, "<ul>$1</ul>");
    html = html.replace(/<\/li>\s*<br \/>\s*<li>/gi, "</li><li>");

    return `<p>${html}</p>`;
}
