import Parser from 'rss-parser';

const parser = new Parser({
    customFields: {
        item: ['source', 'pubDate'],
    },
});

export async function fetchNews(topic) {
    try {
        const query = encodeURIComponent(topic);
        const url = `https://news.google.com/rss/search?q=${query}&hl=en-US&gl=US&ceid=US:en`;

        const response = await fetch(url, { cache: 'no-store' });

        if (!response.ok) {
            throw new Error(`Failed to fetch RSS: ${response.statusText}`);
        }

        const xml = await response.text();
        const feed = await parser.parseString(xml);

        const articles = feed.items.slice(0, 10).map((item) => ({
            title: item.title,
            link: item.link,
            pubDate: item.pubDate,
            source: item.source || 'Unknown Source',
        }));

        return articles;
    } catch (error) {
        console.error('Error fetching news:', error);
        return [];
    }
}
