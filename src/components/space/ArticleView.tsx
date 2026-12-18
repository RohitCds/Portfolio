import Link from "next/link";
import { HiArrowLeft, HiArrowRight } from "react-icons/hi";
import Markdown from "./Markdown";
import { AdminEdit } from "./shared";
import ShareBar from "./ShareBar";
import { ArticleDTO, txNumber } from "@/lib/articles";
import { formatLogDate, readingMinutes } from "@/lib/logbook";

type Neighbour = { slug: string; title: string; number: number } | null;

export default function ArticleView({ article: a, prev, next }: { article: ArticleDTO; prev: Neighbour; next: Neighbour }) {
  return (
    <article className="relative px-6 pb-24 pt-32">
      <AdminEdit href={`/transmissions/edit/${a.id}`} />
      <div className="mx-auto max-w-3xl">
        <Link href="/transmissions" className="hud inline-flex items-center gap-2 transition hover:text-mint">
          <HiArrowLeft /> Transmissions
        </Link>

        <header className="mt-8 border-b border-line pb-8">
          <p className="hud flex flex-wrap items-center gap-x-2 gap-y-1">
            <span className="text-mint">{txNumber(a.number)}</span>
            <span>· {formatLogDate(a.publishedAt)}</span>
            <span>· {readingMinutes(a.body)} min read</span>
            {!a.published && <span className="rounded-full bg-amber-400/15 px-2 py-0.5 text-amber-300">Draft preview</span>}
          </p>
          <h1 className="mt-4 font-display text-4xl font-semibold leading-[1.1] tracking-tight text-star sm:text-5xl">{a.title}</h1>
          <p className="mt-5 text-lg leading-relaxed text-haze sm:text-xl">{a.summary}</p>
          <div className="mt-6 flex flex-wrap items-center gap-x-3 gap-y-3">
            {a.tags.map((t) => (
              <span key={t} className="font-mono text-xs text-dim">#{t}</span>
            ))}
            <div className="ml-auto">
              <ShareBar title={a.title} compact />
            </div>
          </div>
        </header>

        {a.body.trim() && <Markdown className="mt-10 sm:prose-lg">{a.body}</Markdown>}

        <footer className="mt-16 space-y-8 border-t border-line pt-8">
          <div className="glass flex flex-col items-start justify-between gap-4 rounded-2xl p-5 sm:flex-row sm:items-center">
            <p className="text-sm text-haze">Agree, disagree? Pass it along, or <Link href="/contact" className="text-mint hover:underline">tell me why</Link>.</p>
            <ShareBar title={a.title} />
          </div>

          {(prev || next) && (
            <nav className="grid gap-3 sm:grid-cols-2" aria-label="More transmissions">
              {prev ? <NeighbourLink article={prev} label="Previous" /> : <span />}
              {next && <NeighbourLink article={next} label="Next" alignRight />}
            </nav>
          )}
        </footer>
      </div>
    </article>
  );
}

function NeighbourLink({ article, label, alignRight = false }: { article: NonNullable<Neighbour>; label: string; alignRight?: boolean }) {
  return (
    <Link href={`/transmissions/${article.slug}`} className={`glass group rounded-2xl p-4 transition hover:border-mint/30 ${alignRight ? "sm:text-right" : ""}`}>
      <p className={`hud flex items-center gap-1 !text-[10px] ${alignRight ? "sm:justify-end" : ""}`}>
        {!alignRight && <HiArrowLeft />} {label} · {txNumber(article.number)} {alignRight && <HiArrowRight />}
      </p>
      <p className="mt-1 font-display text-star transition group-hover:text-mint">{article.title}</p>
    </Link>
  );
}
