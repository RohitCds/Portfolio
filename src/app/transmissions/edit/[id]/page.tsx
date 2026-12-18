"use client";

import { use, useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { upload } from "@vercel/blob/client";
import { HiArrowLeft, HiOutlineExternalLink, HiOutlinePhotograph } from "react-icons/hi";
import Markdown from "@/components/space/Markdown";
import { ArticleDTO, txNumber } from "@/lib/articles";
import { readingMinutes, slugify } from "@/lib/logbook";

type Form = { title: string; slug: string; tags: string; summary: string; body: string; published: boolean };

const EMPTY: Form = { title: "", slug: "", tags: "", summary: "", body: "", published: false };

const field =
  "w-full rounded-xl border border-white/15 bg-white/[0.05] px-4 py-2.5 text-star placeholder:text-dim outline-none transition focus:border-mint/60 focus:ring-2 focus:ring-mint/20";

export default function ArticleEditor({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const isNew = id === "new";
  const router = useRouter();

  const [form, setForm] = useState<Form>(EMPTY);
  const [meta, setMeta] = useState<Pick<ArticleDTO, "id" | "number" | "slug" | "published"> | null>(null);
  const [loading, setLoading] = useState(!isNew);
  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [slugTouched, setSlugTouched] = useState(!isNew);
  const [view, setView] = useState<"write" | "preview">("write");
  const [uploading, setUploading] = useState<number | null>(null);
  const bodyRef = useRef<HTMLTextAreaElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isNew) return;
    fetch(`/api/articles/${id}`)
      .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .then((a: ArticleDTO) => {
        setForm({ title: a.title, slug: a.slug, tags: a.tags.join(", "), summary: a.summary, body: a.body, published: a.published });
        setMeta({ id: a.id, number: a.number, slug: a.slug, published: a.published });
      })
      .catch(() => toast.error("Couldn't load this article"))
      .finally(() => setLoading(false));
  }, [id, isNew]);

  // warn before leaving with unsaved changes
  useEffect(() => {
    if (!dirty) return;
    const onBeforeUnload = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [dirty]);

  const set = <K extends keyof Form>(key: K, value: Form[K]) => {
    setForm((f) => {
      const next = { ...f, [key]: value };
      if (key === "title" && !slugTouched) next.slug = slugify(value as string);
      return next;
    });
    setDirty(true);
  };

  const save = useCallback(
    async (published: boolean) => {
      if (!form.title.trim() || !form.summary.trim()) return toast.error("Title and summary are required");
      setSaving(true);
      const payload = { ...form, published, tags: form.tags.split(",").map((t) => t.trim()).filter(Boolean) };
      const res = await fetch(isNew ? "/api/articles" : `/api/articles/${id}`, {
        method: isNew ? "POST" : "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      setSaving(false);
      const data = await res.json().catch(() => ({}));
      if (!res.ok) return toast.error(data.error || "Save failed");

      const saved = data as ArticleDTO;
      setForm((f) => ({ ...f, slug: saved.slug, published: saved.published }));
      setMeta({ id: saved.id, number: saved.number, slug: saved.slug, published: saved.published });
      setDirty(false);
      toast.success(published ? (meta?.published ? "Changes are live" : "Transmitted 📡") : "Draft saved");
      if (isNew) router.replace(`/transmissions/edit/${saved.id}`);
    },
    [form, id, isNew, meta?.published, router]
  );

  // Cmd/Ctrl+S saves without changing the published state
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "s") {
        e.preventDefault();
        if (!saving) save(form.published);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [form.published, save, saving]);

  // wraps the selection in the body textarea (or inserts a snippet at the cursor)
  const insert = (before: string, after = "", placeholder = "") => {
    const ta = bodyRef.current;
    if (!ta) return;
    const { selectionStart: s, selectionEnd: e, value } = ta;
    const selected = value.slice(s, e) || placeholder;
    set("body", value.slice(0, s) + before + selected + after + value.slice(e));
    requestAnimationFrame(() => {
      ta.focus();
      ta.setSelectionRange(s + before.length, s + before.length + selected.length);
    });
  };

  // images go to the same Blob store as Logbook uploads and land in the text as Markdown
  const uploadImage = async (file: File) => {
    setUploading(0);
    try {
      const blob = await upload(`transmissions/${file.name}`, file, {
        access: "public",
        handleUploadUrl: "/api/logbook/upload",
        onUploadProgress: ({ percentage }) => setUploading(percentage),
      });
      insert(`\n![${file.name.replace(/\.[^.]+$/, "")}](${blob.url})\n`);
    } catch (err) {
      toast.error(`${file.name}: ${err instanceof Error ? err.message : "upload failed"}`);
    } finally {
      setUploading(null);
    }
  };

  if (loading) return <p className="hud p-12">Loading…</p>;

  const live = meta?.published ?? false;

  return (
    <div className="min-h-screen pb-24">
      <div className="sticky top-0 z-20 border-b border-line bg-void/85 px-6 py-3 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-3">
          <Link href="/transmissions/edit" className="hud inline-flex items-center gap-2 hover:text-mint">
            <HiArrowLeft /> All articles
          </Link>
          <span className="font-display text-star">{meta ? `Editing ${txNumber(meta.number)}` : "New article"}</span>
          <span className={`rounded-full px-2.5 py-0.5 text-xs ${live ? "bg-mint/15 text-mint" : "bg-amber-400/15 text-amber-300"}`}>
            {live ? "Live" : "Draft"}
          </span>
          {dirty && <span className="hud !text-[10px] text-amber-300">Unsaved changes</span>}
          <div className="ml-auto flex flex-wrap gap-2">
            {meta && (
              <a href={`/transmissions/${meta.slug}`} target="_blank" rel="noopener noreferrer" className="btn-ghost !px-4 !py-2">
                <HiOutlineExternalLink /> {live ? "View" : "Preview"}
              </a>
            )}
            {live ? (
              <>
                <button disabled={saving} onClick={() => save(false)} className="btn-ghost !px-4 !py-2 disabled:opacity-50">Unpublish</button>
                <button disabled={saving} onClick={() => save(true)} className="btn-primary !px-4 !py-2 disabled:opacity-50">
                  {saving ? "Saving…" : "Save changes"}
                </button>
              </>
            ) : (
              <>
                <button disabled={saving} onClick={() => save(false)} className="btn-ghost !px-4 !py-2 disabled:opacity-50">
                  {saving ? "Saving…" : "Save draft"}
                </button>
                <button disabled={saving} onClick={() => save(true)} className="btn-primary !px-4 !py-2 disabled:opacity-50">Publish</button>
              </>
            )}
          </div>
        </div>
      </div>

      <div className="mx-auto mt-8 max-w-6xl space-y-6 px-6">
        <section className="glass space-y-4 rounded-3xl p-6">
          <input value={form.title} onChange={(e) => set("title", e.target.value)} placeholder="Title, e.g. Why most AI wrapper startups don't last" className={`${field} font-display text-xl`} aria-label="Title" />
          <div>
            <textarea value={form.summary} onChange={(e) => set("summary", e.target.value)} maxLength={300} rows={2} placeholder="One or two sentences: your take in short. Shown on the list and in LinkedIn previews." className={field} aria-label="Summary" />
            <p className="hud mt-1 text-right !text-[10px]">{form.summary.length}/300</p>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <label className="space-y-1">
              <span className="hud !text-[10px]">Tags (comma separated)</span>
              <input value={form.tags} onChange={(e) => set("tags", e.target.value)} placeholder="startups, ai, opinion" className={field} />
            </label>
            <label className="space-y-1">
              <span className="hud !text-[10px]">URL: /transmissions/{form.slug || "…"}</span>
              <input
                value={form.slug}
                onChange={(e) => { setSlugTouched(true); set("slug", slugify(e.target.value)); }}
                placeholder="auto from title"
                className={`${field} font-mono text-sm`}
              />
            </label>
          </div>
        </section>

        <section className="glass overflow-hidden rounded-3xl">
          <div className="flex flex-wrap items-center gap-1 border-b border-line px-3 py-2">
            {[
              ["H2", () => insert("\n## ", "", "Heading")],
              ["B", () => insert("**", "**", "bold")],
              ["I", () => insert("_", "_", "italic")],
              ["Link", () => insert("[", "](https://)", "text")],
              ["Quote", () => insert("\n> ", "", "quote")],
              ["List", () => insert("\n- ", "", "item")],
              ["Code", () => insert("\n```\n", "\n```\n", "code")],
            ].map(([label, fn]) => (
              <button key={label as string} onClick={fn as () => void} className="rounded-lg px-2.5 py-1 font-mono text-xs text-haze transition hover:bg-white/10 hover:text-star">
                {label as string}
              </button>
            ))}
            <button
              onClick={() => fileRef.current?.click()}
              disabled={uploading !== null}
              className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 font-mono text-xs text-mint transition hover:bg-white/10 disabled:opacity-60"
            >
              <HiOutlinePhotograph /> {uploading === null ? "Image" : `Uploading ${Math.round(uploading)}%`}
            </button>
            <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) uploadImage(f); e.target.value = ""; }} />
            <span className="hud ml-2 hidden !text-[10px] sm:inline">{readingMinutes(form.body)} min read</span>
            <div className="ml-auto flex rounded-full border border-line p-0.5 lg:hidden">
              {(["write", "preview"] as const).map((v) => (
                <button key={v} onClick={() => setView(v)} className={`rounded-full px-3 py-1 text-xs capitalize ${view === v ? "bg-mint text-void" : "text-haze"}`}>{v}</button>
              ))}
            </div>
          </div>
          <div className="grid lg:grid-cols-2">
            <textarea
              ref={bodyRef}
              value={form.body}
              onChange={(e) => set("body", e.target.value)}
              placeholder={"Write in Markdown.\n\n## The argument\n..."}
              className={`min-h-[60vh] resize-y bg-transparent p-5 font-mono text-sm leading-relaxed text-star outline-none placeholder:text-dim lg:block lg:border-r lg:border-line ${view === "write" ? "block" : "hidden"}`}
              aria-label="Body (Markdown)"
            />
            <div className={`max-h-[80vh] overflow-y-auto p-6 lg:block ${view === "preview" ? "block" : "hidden"}`}>
              {form.body.trim() ? <Markdown>{form.body}</Markdown> : <p className="hud">Preview appears here</p>}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
