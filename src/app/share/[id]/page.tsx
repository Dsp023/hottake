import { decodeShareData } from "@/utils/sharing";
import Link from "next/link";

function renderMarkdown(md: string): string {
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

interface SharePageProps {
    params: Promise<{ id: string }>;
}

export default async function SharePage({ params }: SharePageProps) {
    const { id } = await params;
    const data = decodeShareData(id);

    if (!data) {
        return (
            <div className="min-h-screen flex items-center justify-center" style={{ background: "var(--background)", color: "var(--foreground)" }}>
                <div className="text-center">
                    <h1
                        className="text-2xl font-bold mb-4"
                        style={{ fontFamily: "var(--font-display)" }}
                    >
                        Invalid or expired link
                    </h1>
                    <p className="text-[var(--muted)] text-sm mb-6">This newsletter link could not be decoded.</p>
                    <Link
                        href="/"
                        className="text-[var(--accent)] text-sm hover:underline"
                    >
                        ← Go to HotTake
                    </Link>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen" style={{ background: "var(--background)", color: "var(--foreground)" }}>
            {/* Header */}
            <header className="border-b" style={{ borderColor: "var(--border)" }}>
                <div className="max-w-3xl mx-auto px-6 py-4 flex items-center justify-between">
                    <Link href="/" className="flex items-center gap-2">
                        <div
                            className="w-6 h-6 flex items-center justify-center text-[10px] font-bold text-black"
                            style={{ background: "var(--accent)", clipPath: "polygon(0 0, 100% 0, 85% 100%, 15% 100%)" }}
                        >
                            H
                        </div>
                        <span
                            className="text-xs font-semibold tracking-tight"
                            style={{ fontFamily: "var(--font-display)" }}
                        >
                            HOT<span style={{ color: "var(--accent)" }}>TAKE</span>
                        </span>
                    </Link>
                    <Link
                        href="/generate"
                        className="text-[10px] tracking-[0.15em] uppercase font-semibold px-4 py-1.5 text-black transition-all hover:opacity-80"
                        style={{ background: "var(--accent)", borderRadius: 0, fontFamily: "var(--font-display)" }}
                    >
                        Create Your Own →
                    </Link>
                </div>
            </header>

            {/* Content */}
            <main className="max-w-3xl mx-auto px-6 py-12">
                <div className="mb-8">
                    <p
                        className="text-[10px] tracking-[0.2em] uppercase mb-2 font-medium"
                        style={{ color: "var(--muted)" }}
                    >
                        Shared Newsletter
                    </p>
                    <p className="text-sm" style={{ color: "var(--muted)" }}>
                        Topic: <span className="font-medium" style={{ color: "var(--accent)" }}>{data.topic}</span>
                        <span className="mx-2" style={{ color: "var(--border)" }}>·</span>
                        <span>{data.tone}</span>
                    </p>
                </div>

                <article className="border p-6 sm:p-10" style={{ borderColor: "var(--border)", background: "var(--charcoal)" }}>
                    <div className="w-16 h-1 mb-8" style={{ background: "var(--accent)" }} />
                    <div
                        className="newsletter-content"
                        dangerouslySetInnerHTML={{ __html: renderMarkdown(data.content) }}
                    />
                </article>

                <div className="mt-8 text-center">
                    <p className="text-xs mb-3" style={{ color: "var(--muted)" }}>
                        Generated with HotTake — AI Newsletter Generator
                    </p>
                    <Link
                        href="/generate"
                        className="text-xs hover:underline"
                        style={{ color: "var(--accent)" }}
                    >
                        Create your own newsletter →
                    </Link>
                </div>
            </main>
        </div>
    );
}
