import Link from "next/link";
import { HiArrowRight } from "react-icons/hi";
import { AdminEdit, Reveal } from "./shared";
import { ArticleDTO, txNumber } from "@/lib/articles";
import { formatLogDate } from "@/lib/logbook";

export type ArticleListItem = Omit<ArticleDTO, "body"> & { minutes: number };

// Same article, same waveform: bar heights come from a hash of the slug
function waveform(seed: string, bars = 44) {
  let h = 2166136261;
  for (const c of seed) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return Array.from({ length: bars }, (_, i) => {
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    const noise = ((h >>> 0) % 1000) / 1000;
    const envelope = Math.sin((Math.PI * (i + 0.5)) / bars);
    return 0.15 + 0.85 * envelope * (0.35 + 0.65 * noise);
  });
}

function Waveform({ seed, className = "" }: { seed: string; className?: string }) {
  const bars = waveform(seed);
  return (
    <svg viewBox={`0 0 ${bars.length * 6} 40`} className={`tx-bars ${className}`} aria-hidden preserveAspectRatio="none">
      {bars.map((v, i) => (
        <rect key={i} x={i * 6 + 1} y={20 - v * 18} width={3} height={v * 36} rx={1.5} fill="rgba(160,170,255,0.35)" style={{ animationDelay: `${(i % 7) * -0.13}s` }} />
      ))}
    </svg>
  );
}

// Radio dish on a stand, broadcasting rings up and to the right
function Dish() {
  const feed = { x: 168, y: 122 }; // the feed horn once the dish is tilted 38° clockwise
  return (
    <svg viewBox="0 0 340 320" className="h-full w-full overflow-visible" aria-hidden>
      <defs>
        <radialGradient id="tx-dish" cx="35%" cy="30%" r="80%">
          <stop offset="0%" stopColor="#e9ecf8" />
          <stop offset="55%" stopColor="#8f97ba" />
          <stop offset="100%" stopColor="#2a2f55" />
        </radialGradient>
        <radialGradient id="tx-glow">
          <stop offset="0%" stopColor="#6ef2c8" stopOpacity="0.9" />
          <stop offset="100%" stopColor="#6ef2c8" stopOpacity="0" />
        </radialGradient>
        {/* only the cone in front of the dish shows the rings */}
        <clipPath id="tx-cone">
          <path d={`M${feed.x} ${feed.y} L237 -272 L533 -41 Z`} />
        </clipPath>
      </defs>

      <g clipPath="url(#tx-cone)">
        {[0, 1, 2, 3].map((i) => (
          <circle key={i} className="tx-wave" cx={feed.x} cy={feed.y} r={150} fill="none" stroke="#6ef2c8" strokeWidth={2.2} style={{ animationDelay: `${i * 0.9}s` }} />
        ))}
      </g>

      {/* stand */}
      <path d="M118 300 L150 196 L186 196 L218 300 Z" fill="#141838" stroke="rgba(160,170,255,0.25)" />
      <rect x="96" y="296" width="144" height="10" rx="5" fill="#1d2250" />
      <circle cx="168" cy="196" r="12" fill="#2a2f55" stroke="rgba(160,170,255,0.35)" />

      {/* dish, tilted to face up-right */}
      <g transform="rotate(38 132 168)">
        <path d="M52 168 Q132 250 212 168 Z" fill="url(#tx-dish)" />
        <path d="M52 168 Q132 250 212 168" fill="none" stroke="#e9ecf8" strokeOpacity="0.6" strokeWidth="2" />
        <path d="M70 168 Q132 228 194 168 M96 168 Q132 204 168 168" fill="none" stroke="#04050c" strokeOpacity="0.25" />
        <line x1="132" y1="209" x2="132" y2="108" stroke="#8f97ba" strokeWidth="3" />
        <line x1="66" y1="176" x2="132" y2="110" stroke="#8f97ba" strokeOpacity="0.6" strokeWidth="1.5" />
        <line x1="198" y1="176" x2="132" y2="110" stroke="#8f97ba" strokeOpacity="0.6" strokeWidth="1.5" />
      </g>

      {/* feed horn */}
      <circle cx={feed.x} cy={feed.y} r="26" fill="url(#tx-glow)" className="animate-pulse-dot" />
      <circle cx={feed.x} cy={feed.y} r="6" fill="#6ef2c8" />
    </svg>
  );
}

export default function Transmissions({ articles }: { articles: ArticleListItem[] }) {
  const [latest, ...older] = articles;
  return (
    <section className="relative px-6 pb-24 pt-28">
      <AdminEdit href="/transmissions/edit" />
      <div className="mx-auto max-w-5xl">
        <div className="grid items-center gap-6 md:grid-cols-[1fr_300px]">
          <Reveal>
            <p className="hud mb-4 flex items-center gap-3">
              <span className="text-mint">05</span>
              <span className="h-px w-10 bg-line" />
              Transmissions
            </p>
            <h1 className="font-display text-4xl font-semibold leading-[1.05] tracking-tight text-star sm:text-6xl">
              Thinking out loud, <span className="text-aurora">on an open channel.</span>
            </h1>
            <p className="mt-5 max-w-xl leading-relaxed text-haze sm:text-lg">
              My takes on AI, startups and where software is heading. The research lives in the{" "}
              <Link href="/logbook" className="text-mint hover:underline">Logbook</Link>; these are opinions.
            </p>
            <p className="hud mt-6 flex items-center gap-2 !text-[10px]">
              <span className={`h-2 w-2 rounded-full ${articles.length ? "animate-pulse-dot bg-mint shadow-[0_0_10px_#6ef2c8]" : "bg-dim"}`} />
              {articles.length ? `On air · ${articles.length} transmission${articles.length > 1 ? "s" : ""}` : "Warming up the dish"}
            </p>
          </Reveal>
          <Reveal delay={0.1} className="mx-auto h-44 w-48 md:h-72 md:w-full">
            <Dish />
          </Reveal>
        </div>

        <div className="mt-14">
          {articles.length === 0 ? (
            <Reveal>
              <div className="glass rounded-3xl p-8 sm:p-10">
                <p className="hud !text-[10px] text-mint">{txNumber(1)} · incoming</p>
                <h2 className="mt-3 font-display text-3xl font-semibold text-star">No signal yet.</h2>
                <p className="mt-3 max-w-lg text-haze">The first transmission is being written. Check back soon.</p>
                <svg viewBox="0 0 600 40" className="mt-8 h-10 w-full" aria-hidden preserveAspectRatio="none">
                  <path d="M0 20 H250 l6 -6 l6 12 l6 -10 l6 8 l6 -4 H600" fill="none" stroke="rgba(110,242,200,0.5)" strokeWidth="1.5" />
                </svg>
              </div>
            </Reveal>
          ) : (
            <div className="space-y-5">
              <Reveal>
                <ArticleCard article={latest} featured />
              </Reveal>
              {older.map((a, i) => (
                <Reveal key={a.id} delay={Math.min(i, 4) * 0.05}>
                  <ArticleCard article={a} />
                </Reveal>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

function ArticleCard({ article: a, featured = false }: { article: ArticleListItem; featured?: boolean }) {
  return (
    <Link
      href={`/transmissions/${a.slug}`}
      className={`glass group block rounded-3xl transition hover:border-mint/40 hover:bg-white/[0.04] ${featured ? "p-7 sm:p-9" : "p-6"}`}
    >
      <p className="hud flex flex-wrap items-center gap-x-2 gap-y-1 !text-[10px]">
        <span className="text-mint">{txNumber(a.number)}</span>
        <span>· {formatLogDate(a.publishedAt)}</span>
        <span>· {a.minutes} min read</span>
        {featured && <span className="rounded-full bg-mint/10 px-2 py-0.5 text-mint">Latest</span>}
      </p>
      <div className={`mt-3 grid gap-6 ${featured ? "md:grid-cols-[1fr_220px]" : "md:grid-cols-[1fr_160px]"} md:items-center`}>
        <div className="min-w-0">
          <h2 className={`font-display font-semibold leading-snug text-star transition group-hover:text-mint ${featured ? "text-2xl sm:text-3xl" : "text-xl"}`}>
            {a.title}
          </h2>
          <p className={`mt-2 leading-relaxed text-haze ${featured ? "sm:text-lg" : "line-clamp-2 text-sm"}`}>{a.summary}</p>
          <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1">
            {a.tags.slice(0, 4).map((t) => (
              <span key={t} className="font-mono text-xs text-dim">#{t}</span>
            ))}
            <span className="ml-auto inline-flex items-center gap-1 font-mono text-xs text-haze transition group-hover:text-mint">
              Tune in <HiArrowRight />
            </span>
          </div>
        </div>
        <Waveform seed={a.slug} className={`hidden w-full md:block ${featured ? "h-16" : "h-10"}`} />
      </div>
    </Link>
  );
}
