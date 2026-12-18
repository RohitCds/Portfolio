import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import Transmissions from "@/components/space/Transmissions";
import { withTimeout } from "@/lib/timeout";
import { toArticleDTO } from "@/lib/articles";
import { readingMinutes } from "@/lib/logbook";

// Content is edited through the admin CMS, so always render fresh data
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Transmissions",
  description: "Articles by Rohit Shroff: takes on AI, startups and where software is heading.",
};

// Never leave visitors on the loader: if the database is slow or down, show the empty view instead
async function publishedArticles() {
  try {
    return await withTimeout(prisma.article.findMany({ where: { published: true }, orderBy: { number: "desc" } }), 5000);
  } catch (error) {
    console.error("Transmissions: couldn't load articles", error);
    return [];
  }
}

export default async function TransmissionsPage() {
  const rows = await publishedArticles();
  // the list doesn't need the full Markdown body
  const articles = rows.map((row) => {
    const { body, ...article } = toArticleDTO(row);
    return { ...article, minutes: readingMinutes(body) };
  });
  return <Transmissions articles={articles} />;
}
