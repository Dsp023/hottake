export function exportAsHTML(markdownContent: string, topic: string): void {
    const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>HotTake — ${topic}</title>
  <link href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;600;700&family=Inter:wght@300;400;500;600&display=swap" rel="stylesheet">
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body {
      font-family: 'Inter', system-ui, sans-serif;
      background: #faf8f5;
      color: #1a1a1a;
      padding: 3rem 1.5rem;
      max-width: 700px;
      margin: 0 auto;
      line-height: 1.7;
    }
    .header {
      display: flex;
      align-items: center;
      gap: 8px;
      margin-bottom: 2rem;
      padding-bottom: 1rem;
      border-bottom: 2px solid #e0dcd6;
    }
    .header span { font-family: 'Space Grotesk', sans-serif; font-size: 14px; font-weight: 600; }
    .header .accent { color: #e05a2b; }
    .topic { font-size: 11px; text-transform: uppercase; letter-spacing: 0.15em; color: #8a8a8a; margin-bottom: 0.5rem; }
    h1 { font-family: 'Space Grotesk', sans-serif; font-size: 1.75rem; font-weight: 700; color: #e05a2b; margin-bottom: 0.75rem; line-height: 1.2; }
    h2 { font-family: 'Space Grotesk', sans-serif; font-size: 1.15rem; font-weight: 600; margin-top: 2rem; margin-bottom: 0.5rem; text-transform: uppercase; letter-spacing: 0.03em; }
    h3 { font-family: 'Space Grotesk', sans-serif; font-size: 1rem; font-weight: 600; margin-top: 1.5rem; margin-bottom: 0.4rem; }
    p { margin-bottom: 0.75rem; color: #4a4a4a; font-size: 0.95rem; }
    a { color: #e05a2b; text-decoration: none; border-bottom: 1px solid #e05a2b; }
    a:hover { border-color: transparent; }
    ul, ol { padding-left: 1.25rem; margin-bottom: 0.75rem; }
    li { margin-bottom: 0.4rem; color: #4a4a4a; font-size: 0.95rem; }
    li::marker { color: #e05a2b; }
    strong { color: #1a1a1a; }
    hr { border: none; border-top: 1px solid #e0dcd6; margin: 2rem 0; }
    blockquote { border-left: 3px solid #e05a2b; padding-left: 1rem; margin: 1.5rem 0; color: #6a6a6a; font-style: italic; }
    .footer { margin-top: 3rem; padding-top: 1rem; border-top: 1px solid #e0dcd6; font-size: 11px; color: #aaa; }
  </style>
</head>
<body>
  <div class="header">
    <span>HOT<span class="accent">TAKE</span></span>
  </div>
  <p class="topic">Topic: ${topic}</p>
  ${simpleMarkdownToHTML(markdownContent)}
  <div class="footer">Generated with HotTake — AI Newsletter Generator</div>
</body>
</html>`;

    const blob = new Blob([html], { type: "text/html" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `hottake-${topic.toLowerCase().replace(/\s+/g, "-")}.html`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
}

export function exportAsPDF(): void {
    window.print();
}

function simpleMarkdownToHTML(md: string): string {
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
