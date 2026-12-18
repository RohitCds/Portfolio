import { ImageResponse } from "next/og";
import { prisma } from "@/lib/prisma";
import { readingMinutes } from "@/lib/logbook";
import { txNumber } from "@/lib/articles";

export const alt = "Rohit Shroff · Transmission";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// Link-preview card for LinkedIn/Slack/etc. Drafts get a generic card so titles never leak.
export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const article = await prisma.article.findUnique({ where: { slug } });
  const visible = article?.published ? article : null;
  const color = "#6ef2c8";

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px 72px",
          background: "radial-gradient(ellipse at 15% 0%, #1e1b5e 0%, #0a0d1f 45%, #04050c 100%)",
          color: "#e9ecf8",
          position: "relative",
        }}
      >
        {/* signal rings in the corner */}
        <div
          style={{
            position: "absolute",
            right: -120,
            bottom: -160,
            width: 520,
            height: 520,
            borderRadius: 9999,
            background: `repeating-radial-gradient(circle at 50% 50%, transparent 0, transparent 34px, ${color} 36px, transparent 38px)`,
            opacity: 0.35,
          }}
        />
        <div style={{ display: "flex", alignItems: "center", gap: 16, fontSize: 26, letterSpacing: 6, color: "#8f97ba" }}>
          <div style={{ width: 18, height: 18, borderRadius: 9999, background: "#6ef2c8", boxShadow: "0 0 24px #6ef2c8" }} />
          ROHIT SHROFF · TRANSMISSIONS
        </div>

        <div style={{ display: "flex", flexDirection: "column", maxWidth: 940 }}>
          <div style={{ display: "flex", gap: 18, fontSize: 28, letterSpacing: 3, color }}>
            {visible ? txNumber(visible.number) : "ON AN OPEN CHANNEL"}
          </div>
          <div style={{ marginTop: 20, fontSize: visible && visible.title.length > 60 ? 58 : 72, fontWeight: 700, lineHeight: 1.08 }}>
            {visible ? visible.title : "Takes on AI, startups and where software is heading"}
          </div>
        </div>

        <div style={{ display: "flex", gap: 14, fontSize: 24, color: "#8f97ba" }}>
          {visible
            ? [`${readingMinutes(visible.body)} min read`, ...visible.tags.slice(0, 4).map((t) => `#${t}`)].join("   ·   ")
            : "AI Engineer · Full-Stack ML"}
        </div>
      </div>
    ),
    size
  );
}
