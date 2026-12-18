"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import { HiOutlinePencil, HiOutlineTrash, HiOutlineEye, HiPlus } from "react-icons/hi";
import { ArticleDTO, txNumber } from "@/lib/articles";
import { formatLogDate } from "@/lib/logbook";

export default function TransmissionsAdmin() {
  const [articles, setArticles] = useState<ArticleDTO[] | null>(null);

  const load = () =>
    fetch("/api/articles?all=1")
      .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .then(setArticles)
      .catch(() => toast.error("Couldn't load articles"));

  useEffect(() => {
    load();
  }, []);

  const remove = async (a: ArticleDTO) => {
    if (!confirm(`Delete "${a.title}"? This can't be undone.`)) return;
    const res = await fetch(`/api/articles/${a.id}`, { method: "DELETE" });
    if (res.ok) {
      toast.success("Article deleted");
      load();
    } else toast.error("Delete failed");
  };

  return (
    <div className="min-h-screen px-6 py-12">
      <div className="mx-auto max-w-4xl">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="hud text-mint">Mission control</p>
            <h1 className="mt-2 font-display text-3xl font-semibold text-star">Transmissions</h1>
          </div>
          <div className="flex gap-2">
            <Link href="/transmissions" className="btn-ghost !py-2">View transmissions</Link>
            <Link href="/transmissions/edit/new" className="btn-primary !py-2">
              <HiPlus /> New article
            </Link>
          </div>
        </div>

        <div className="mt-8 space-y-3">
          {articles === null && <p className="hud">Loading…</p>}
          {articles?.length === 0 && (
            <div className="glass rounded-2xl p-8 text-center text-haze">
              Nothing sent yet. Start with <Link href="/transmissions/edit/new" className="text-mint">your first article</Link>.
            </div>
          )}
          {articles?.map((a) => (
            <div key={a.id} className="glass flex flex-wrap items-center gap-4 rounded-2xl p-4">
              <div className="w-20 font-mono text-sm text-haze">{txNumber(a.number)}</div>
              <div className="min-w-0 flex-1">
                <p className="truncate font-display text-lg text-star">{a.title}</p>
                <p className="hud !text-[10px]">{a.published ? `Published ${formatLogDate(a.publishedAt)}` : "Draft"}</p>
              </div>
              <span className={`rounded-full px-2.5 py-1 text-xs ${a.published ? "bg-mint/15 text-mint" : "bg-amber-400/15 text-amber-300"}`}>
                {a.published ? "Live" : "Draft"}
              </span>
              <div className="flex gap-1">
                <IconLink href={`/transmissions/${a.slug}`} label="View"><HiOutlineEye /></IconLink>
                <IconLink href={`/transmissions/edit/${a.id}`} label="Edit"><HiOutlinePencil /></IconLink>
                <button onClick={() => remove(a)} aria-label="Delete" title="Delete" className="grid h-9 w-9 place-items-center rounded-full text-haze transition hover:bg-red-500/15 hover:text-red-400">
                  <HiOutlineTrash />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function IconLink({ href, label, children }: { href: string; label: string; children: React.ReactNode }) {
  return (
    <Link href={href} aria-label={label} title={label} className="grid h-9 w-9 place-items-center rounded-full text-haze transition hover:bg-white/10 hover:text-star">
      {children}
    </Link>
  );
}
