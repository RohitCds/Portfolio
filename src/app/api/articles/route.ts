import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { toArticleDTO } from "@/lib/articles";
import { nextArticleNumber, parseArticleInput, uniqueArticleSlug } from "@/lib/articlesServer";

// GET: published articles; ?all=1 (admin only) includes drafts
export async function GET(request: Request) {
  const all = new URL(request.url).searchParams.get("all") === "1";
  if (all) {
    const denied = await requireAdmin();
    if (denied) return denied;
  }
  const rows = await prisma.article.findMany({ where: all ? {} : { published: true }, orderBy: { number: "desc" } });
  return NextResponse.json(rows.map(toArticleDTO));
}

// POST: create an article (admin only)
export async function POST(request: Request) {
  const denied = await requireAdmin();
  if (denied) return denied;

  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }
  const parsed = parseArticleInput(raw);
  if ("error" in parsed) return NextResponse.json({ error: parsed.error }, { status: 400 });

  const { data } = parsed;
  const created = await prisma.article.create({
    data: {
      ...data,
      slug: await uniqueArticleSlug(data.slug),
      number: await nextArticleNumber(),
      publishedAt: data.published ? new Date() : null,
    },
  });
  return NextResponse.json(toArticleDTO(created), { status: 201 });
}
