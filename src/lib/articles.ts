// Shared Transmissions (articles) types and helpers, safe to import from server and client code

export type ArticleDTO = {
  id: number;
  number: number;
  slug: string;
  title: string;
  summary: string;
  tags: string[];
  body: string;
  published: boolean;
  publishedAt: string | null;
  createdAt: string;
  updatedAt: string;
};

export const txNumber = (n: number) => `TX ${String(n).padStart(3, "0")}`;

// Prisma row -> JSON-safe object for client components
export function toArticleDTO(row: {
  id: number;
  number: number;
  slug: string;
  title: string;
  summary: string;
  tags: string[];
  body: string;
  published: boolean;
  publishedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}): ArticleDTO {
  return {
    ...row,
    publishedAt: row.publishedAt?.toISOString() ?? null,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}
