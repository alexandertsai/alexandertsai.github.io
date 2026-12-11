import { getBlogPosts } from "@/lib/blog";

export const dynamic = "force-static";

const siteUrl = "https://alexandertsai.github.io";
const xmlEntities: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&apos;",
};

function escapeXml(value: string) {
  return value.replace(/[&<>"']/g, (character) => xmlEntities[character]);
}

export function GET() {
  const items = getBlogPosts().filter((post) => !post.draft).map((post) => {
    const url = `${siteUrl}/blog/${encodeURIComponent(post.slug)}/`;
    return `    <item>
      <title>${escapeXml(post.title)}</title>
      <link>${url}</link>
      <guid>${url}</guid>
      <description>${escapeXml(post.preview)}</description>
      <pubDate>${new Date(`${post.date}T00:00:00Z`).toUTCString()}</pubDate>
    </item>`;
  });

  return new Response(`<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>Alexander Tsai’s Writing</title>
    <link>${siteUrl}/blog/</link>
    <description>New posts by Alexander Tsai.</description>
    <atom:link href="${siteUrl}/feed.xml" rel="self" type="application/rss+xml" />
${items.join("\n")}
  </channel>
</rss>
`, { headers: { "Content-Type": "application/rss+xml; charset=utf-8" } });
}
