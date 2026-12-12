/*
 * GET /api/card-image?token=…  →  1200×630 PNG of the stamp card.
 * Used as the WhatsApp / social link preview image (og:image).
 */
import { ImageResponse } from "@vercel/og";
import { describe, readCard, titleCase } from "./_card.js";

// Node runtime: the edge build returned an empty body on Vercel.

let fontCache;
/** Fredoka (brand font) from Google Fonts; falls back to the built-in font. */
async function loadFonts() {
  if (fontCache) return fontCache;
  try {
    const weights = [500, 700];
    const data = await Promise.all(
      weights.map(async (w) => {
        const css = await (await fetch(`https://fonts.googleapis.com/css2?family=Fredoka:wght@${w}`)).text();
        const url = css.match(/src: url\((.+?)\) format\('(opentype|truetype)'\)/)?.[1];
        if (!url) throw new Error("font url");
        return (await fetch(url)).arrayBuffer();
      })
    );
    fontCache = data.map((d, i) => ({ name: "Fredoka", data: d, weight: weights[i], style: "normal" }));
  } catch {
    fontCache = [];
  }
  return fontCache;
}

const C = { cream: "#fff9f0", ink: "#2d2a4a", muted: "#615e82", line: "#efe6f2", blush: "#ffdbe8", rose: "#ff6b9a", roseDeep: "#c9306a", butter: "#fff1c2" };

// Tiny element helper (no JSX in plain .js files).
const h = (type, style, ...children) => ({ type, props: { style, children: children.flat().filter((c) => c !== null && c !== false) } });

const heart = (size, color) => ({
  type: "svg",
  props: {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    children: { type: "path", props: { fill: color, d: "M12 21s-7.5-4.6-9.6-9.2C.9 8.6 2.9 4.5 6.7 4.5c2.1 0 3.6 1.1 4.3 2.4h2c.7-1.3 2.2-2.4 4.3-2.4 3.8 0 5.8 4.1 4.3 7.3C19.5 16.4 12 21 12 21z" } },
  },
});

export async function GET(req) {
  const token = new URL(req.url).searchParams.get("token");
  const card = await readCard(token);
  if (!card) return new Response("Not found", { status: 404 });
  const { status, left } = describe(card);
  const n = Math.min(card.required, 8);
  const size = n <= 4 ? 130 : n <= 6 ? 104 : 80;

  const stamps = Array.from({ length: n }, (_, i) =>
    i < card.stamps
      ? h("div", { display: "flex", alignItems: "center", justifyContent: "center", width: size, height: size, borderRadius: size, background: C.blush, border: `5px solid ${C.roseDeep}` }, heart(size * 0.55, C.roseDeep))
      : h("div", { display: "flex", alignItems: "center", justifyContent: "center", width: size, height: size, borderRadius: size, background: "#fff", border: `5px dashed ${C.line}`, color: C.muted, fontSize: size * 0.36, fontWeight: 700 }, String(i + 1))
  );

  const tree = h(
    "div",
    { display: "flex", width: "100%", height: "100%", background: C.cream, fontFamily: "Fredoka", alignItems: "center", justifyContent: "center", position: "relative" },
    h("div", { position: "absolute", left: -120, top: -160, width: 460, height: 460, borderRadius: 460, background: C.blush, display: "flex" }),
    h("div", { position: "absolute", right: -100, bottom: -180, width: 460, height: 460, borderRadius: 460, background: C.butter, display: "flex" }),
    h(
      "div",
      { display: "flex", flexDirection: "column", width: 1040, height: 500, background: "#fff", border: `6px solid ${C.ink}`, borderRadius: 48, boxShadow: `0 14px 0 0 ${C.ink}`, overflow: "hidden" },
      h(
        "div",
        { display: "flex", flexDirection: "column", background: C.rose, padding: "34px 48px 28px", borderBottom: `6px dashed ${C.ink}`, color: "#fff" },
        h("div", { display: "flex", alignItems: "center", gap: 14, fontSize: 30, fontWeight: 700 }, heart(36, "#fff"), card.storeName),
        h("div", { display: "flex", fontSize: 64, fontWeight: 700, marginTop: 6 }, titleCase(card.firstName) || "Your card")
      ),
      h(
        "div",
        { display: "flex", flex: 1, alignItems: "center", justifyContent: "space-between", padding: "0 48px" },
        h("div", { display: "flex", gap: 22 }, stamps),
        h(
          "div",
          { display: "flex", flexDirection: "column", alignItems: "flex-end", maxWidth: 380 },
          h("div", { display: "flex", fontSize: 30, fontWeight: 700, color: C.muted }, `${card.stamps} of ${card.required} stamps`),
          h(
            "div",
            { display: "flex", marginTop: 14, padding: "14px 26px", borderRadius: 40, background: left === 0 ? C.roseDeep : C.cream, color: left === 0 ? "#fff" : C.ink, fontSize: 34, fontWeight: 700, textAlign: "right" },
            left === 0 ? `${card.rewardPercent}% OFF ready!` : `${left} more for ${card.rewardPercent}% off`
          )
        )
      )
    )
  );

  try {
    const fonts = await loadFonts();
    const res = new ImageResponse(tree, { width: 1200, height: 630, ...(fonts.length ? { fonts } : {}) });
    // Render fully before replying, so a failure is an error, not an empty image.
    const png = await res.arrayBuffer();
    if (!png.byteLength) throw new Error("empty image");
    return new Response(png, {
      headers: { "content-type": "image/png", "cache-control": "public, max-age=300, s-maxage=300", "x-card-status": encodeURIComponent(status) },
    });
  } catch (err) {
    console.error("card-image failed", err);
    return new Response(`card-image failed: ${err?.message || err}`, { status: 500, headers: { "cache-control": "no-store" } });
  }
}
