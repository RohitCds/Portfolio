import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { toArticleDTO } from "@/lib/articles";
import { parseArticleInput, uniqueArticleSlug } from "@/lib/articlesServer";

type Ctx = { params: Promise<{ id: string }> };

async function findArticle(ctx: Ctx) {
  const id = Number((await ctx.params).id);
  if (!Number.isInteger(id)) return null;
  return prisma.article.findUnique({ where: { id } });
}

// GET: one article including drafts, for the editor (admin only)
export async function GET(_request: Request, ctx: Ctx) {
  const denied = await requireAdmin();
  if (denied) return denied;
  const article = await findArticle(ctx);
  if (!article) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json(toArticleDTO(article));
}

// PUT: update an article (admin only)
export async function PUT(request: Request, ctx: Ctx) {
  const denied = await requireAdmin();
  if (denied) return denied;
  const existing = await findArticle(ctx);
  if (!existing) return NextResponse.json({ error: "Not found" }, { status: 404 });

  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }
  const parsed = parseArticleInput(raw);
  if ("error" in parsed) return NextResponse.json({ error: parsed.error }, { status: 400 });

  const { data } = parsed;
  const updated = await prisma.article.update({
    where: { id: existing.id },
    data: {
      ...data,
      slug: await uniqueArticleSlug(data.slug, existing.id),
      // first publish stamps the date; unpublishing keeps it so re-publishing doesn't reorder history
      publishedAt: data.published ? existing.publishedAt ?? new Date() : existing.publishedAt,
    },
  });
  return NextResponse.json(toArticleDTO(updated));
}

// DELETE: remove an article (admin only)
export async function DELETE(_request: Request, ctx: Ctx) {
  const denied = await requireAdmin();
  if (denied) return denied;
  const existing = await findArticle(ctx);
  if (!existing) return NextResponse.json({ error: "Not found" }, { status: 404 });
  await prisma.article.delete({ where: { id: existing.id } });
  return NextResponse.json({ ok: true });
}
