import { prisma } from "@/lib/prisma";
import { RESERVED_SLUGS, slugify } from "@/lib/logbook";

type ArticleInput = {
  title: string;
  summary: string;
  tags: string[];
  body: string;
  published: boolean;
  slug: string;
};

const str = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");

// Validates an editor payload; returns either clean data or a user-facing error message
export function parseArticleInput(raw: unknown): { data: ArticleInput } | { error: string } {
  if (!raw || typeof raw !== "object") return { error: "Invalid request body" };
  const b = raw as Record<string, unknown>;

  const title = str(b.title, 160);
  const summary = str(b.summary, 300);
  const body = typeof b.body === "string" ? b.body.slice(0, 200_000) : "";
  if (!title) return { error: "Title is required" };
  if (!summary) return { error: "Summary is required" };

  const rawTags = Array.isArray(b.tags) ? b.tags : typeof b.tags === "string" ? b.tags.split(",") : [];
  const tags = [...new Set(rawTags.map((t) => str(t, 30)).filter(Boolean))].slice(0, 8);

  const slug = slugify(str(b.slug, 120) || title);
  if (!slug) return { error: "Title needs at least one letter or number" };
  if (RESERVED_SLUGS.has(slug)) return { error: `"${slug}" is reserved; pick another slug` };

  return { data: { title, summary, tags, body, published: b.published === true, slug } };
}

// Appends -2, -3… until the slug is free (ignoring the article being edited)
export async function uniqueArticleSlug(base: string, excludeId?: number) {
  let candidate = base;
  for (let i = 2; ; i++) {
    const clash = await prisma.article.findFirst({
      where: { slug: candidate, ...(excludeId ? { NOT: { id: excludeId } } : {}) },
      select: { id: true },
    });
    if (!clash) return candidate;
    candidate = `${base}-${i}`.slice(0, 90);
  }
}

export async function nextArticleNumber() {
  const last = await prisma.article.aggregate({ _max: { number: true } });
  return (last._max.number ?? 0) + 1;
}
