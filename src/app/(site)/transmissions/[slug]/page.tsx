import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getServerSession } from "next-auth";
import { prisma } from "@/lib/prisma";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { toArticleDTO } from "@/lib/articles";
import ArticleView from "@/components/space/ArticleView";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const article = await prisma.article.findUnique({ where: { slug } });
  if (!article || !article.published) return { title: "Transmissions" };
  return {
    title: article.title,
    description: article.summary,
    alternates: { canonical: `/transmissions/${article.slug}` },
    openGraph: {
      type: "article",
      title: article.title,
      description: article.summary,
      url: `/transmissions/${article.slug}`,
      publishedTime: article.publishedAt?.toISOString(),
      authors: ["Rohit Shroff"],
      tags: article.tags,
    },
    twitter: { card: "summary_large_image", title: article.title, description: article.summary },
  };
}

export default async function ArticlePage({ params }: Props) {
  const { slug } = await params;
  const [row, session] = await Promise.all([prisma.article.findUnique({ where: { slug } }), getServerSession(authOptions)]);
  // drafts are only visible to the signed-in admin (as a preview)
  if (!row || (!row.published && !session)) notFound();

  const [prev, next] = row.published
    ? await Promise.all([
        prisma.article.findFirst({ where: { published: true, number: { lt: row.number } }, orderBy: { number: "desc" }, select: { slug: true, title: true, number: true } }),
        prisma.article.findFirst({ where: { published: true, number: { gt: row.number } }, orderBy: { number: "asc" }, select: { slug: true, title: true, number: true } }),
      ])
    : [null, null];

  return <ArticleView article={toArticleDTO(row)} prev={prev} next={next} />;
}
