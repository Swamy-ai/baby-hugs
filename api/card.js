/*
 * GET /card/:token (rewritten here by vercel.json).
 * Serves the normal app page, plus link-preview tags so WhatsApp shows the
 * customer's card picture under the link. The app then renders the card.
 */
import { describe, readCard } from "./_card.js";

export const config = { runtime: "edge" };

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

export default async function handler(req) {
  const url = new URL(req.url);
  const token = url.searchParams.get("token") || url.pathname.split("/").pop();
  const [page, card] = await Promise.all([fetch(new URL("/index.html", url)).then((r) => r.text()), readCard(token)]);

  let html = page;
  if (card) {
    const { title, status } = describe(card);
    // ?s= changes with the stamp count, so WhatsApp fetches a fresh picture.
    const image = `${url.origin}/api/card-image?token=${token}&s=${card.stamps}`; // must match the warm-up URL in LoyaltyAdmin
    const pageUrl = `${url.origin}/card/${token}`;
    const tags = [
      `<meta property="og:type" content="website" />`,
      `<meta property="og:title" content="${esc(title)}" />`,
      `<meta property="og:description" content="${esc(status)}" />`,
      `<meta property="og:url" content="${esc(pageUrl)}" />`,
      `<meta property="og:image" content="${esc(image)}" />`,
      `<meta property="og:image:secure_url" content="${esc(image)}" />`,
      `<meta property="og:image:type" content="image/png" />`,
      `<meta property="og:image:width" content="1200" />`,
      `<meta property="og:image:height" content="630" />`,
      `<meta name="twitter:card" content="summary_large_image" />`,
      `<meta name="robots" content="noindex" />`,
    ].join("\n    ");
    html = html.replace(/<title>[^<]*<\/title>/, `<title>${esc(title)}</title>`).replace("</head>", `    ${tags}\n  </head>`);
  }
  return new Response(html, {
    headers: { "content-type": "text/html; charset=utf-8", "cache-control": "public, max-age=0, s-maxage=60" },
  });
}
