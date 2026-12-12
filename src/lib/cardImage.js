/*
 * Draws a customer's stamp card as a PNG (1080×1350, WhatsApp-friendly).
 * Plain canvas, no libraries. Matches the StampCard look: pink header,
 * round stamps, reward badge.
 */
const C = {
  cream: "#fff9f0",
  ink: "#2d2a4a",
  muted: "#615e82",
  line: "#efe6f2",
  blush: "#ffdbe8",
  rose: "#ff6b9a",
  roseDeep: "#c9306a",
  butter: "#fff1c2",
};

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function heart(ctx, cx, cy, s, color) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(s / 100, s / 100);
  ctx.beginPath();
  ctx.moveTo(0, 30);
  ctx.bezierCurveTo(-55, -5, -45, -55, 0, -28);
  ctx.bezierCurveTo(45, -55, 55, -5, 0, 30);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
  ctx.restore();
}

/** Shrink the font until the text fits maxWidth. */
function fitText(ctx, text, maxWidth, size, weight, family) {
  let s = size;
  do {
    ctx.font = `${weight} ${s}px ${family}`;
    s -= 2;
  } while (ctx.measureText(text).width > maxWidth && s > 20);
}

export async function drawCardImage({ name, stamps, required, rewardPercent, rewardCap, minBill, storeName, programName, formatINR }) {
  try {
    await document.fonts?.ready;
  } catch {
    /* fall back to system fonts */
  }
  const W = 1080;
  const H = 1350;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  const display = '"Fredoka", "Baloo 2", system-ui, sans-serif';
  const body = '"Nunito", system-ui, sans-serif';
  const left = Math.max(0, required - stamps);
  const ready = left === 0;

  // background
  ctx.fillStyle = C.cream;
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = C.blush;
  ctx.beginPath();
  ctx.arc(120, 80, 260, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = C.butter;
  ctx.beginPath();
  ctx.arc(W - 60, H - 40, 280, 0, Math.PI * 2);
  ctx.fill();

  // brand
  ctx.save();
  ctx.translate(110, 120);
  ctx.rotate(-0.1);
  roundRect(ctx, -38, -38, 76, 76, 22);
  ctx.fillStyle = C.rose;
  ctx.fill();
  ctx.restore();
  heart(ctx, 110, 124, 52, "#fff");
  ctx.fillStyle = C.ink;
  ctx.font = `600 52px ${display}`;
  ctx.textBaseline = "middle";
  ctx.fillText(storeName, 168, 122);

  // card
  const cx = 90;
  const cy = 230;
  const cw = W - 180;
  const ch = 860;
  ctx.save();
  ctx.translate(W / 2, cy + ch / 2);
  ctx.rotate(-0.025);
  ctx.translate(-W / 2, -(cy + ch / 2));
  roundRect(ctx, cx, cy + 14, cw, ch, 56);
  ctx.fillStyle = C.ink;
  ctx.fill();
  roundRect(ctx, cx, cy, cw, ch, 56);
  ctx.fillStyle = "#fff";
  ctx.fill();
  ctx.lineWidth = 6;
  ctx.strokeStyle = C.ink;
  ctx.stroke();

  // header
  ctx.save();
  roundRect(ctx, cx, cy, cw, ch, 56);
  ctx.clip();
  ctx.fillStyle = C.rose;
  ctx.fillRect(cx, cy, cw, 300);
  ctx.restore();
  ctx.setLineDash([18, 14]);
  ctx.beginPath();
  ctx.moveTo(cx, cy + 300);
  ctx.lineTo(cx + cw, cy + 300);
  ctx.stroke();
  ctx.setLineDash([]);

  // program pill
  ctx.font = `800 26px ${body}`;
  const pill = String(programName || "").toUpperCase();
  const pw = ctx.measureText(pill).width + 44;
  roundRect(ctx, cx + 56, cy + 56, pw, 50, 25);
  ctx.fillStyle = "#fff";
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.fillStyle = C.roseDeep;
  ctx.fillText(pill, cx + 78, cy + 82);

  // name
  ctx.fillStyle = "#fff";
  fitText(ctx, name, cw - 112, 84, 700, display);
  ctx.fillText(name, cx + 56, cy + 190);
  ctx.font = `700 32px ${body}`;
  ctx.fillText(`${stamps} of ${required} stamps`, cx + 56, cy + 255);

  // stamps
  const n = Math.min(required, 10);
  const perRow = n <= 5 ? n : Math.ceil(n / 2);
  const rows = Math.ceil(n / perRow);
  const size = Math.min(180, (cw - 112 - (perRow - 1) * 30) / perRow);
  const gap = 30;
  const rowW = perRow * size + (perRow - 1) * gap;
  const top = cy + 360 + (rows === 1 ? 40 : 0);
  for (let i = 0; i < n; i++) {
    const row = Math.floor(i / perRow);
    const col = i % perRow;
    const x = W / 2 - rowW / 2 + col * (size + gap) + size / 2;
    const y = top + row * (size + 40) + size / 2;
    const filled = i < stamps;
    ctx.beginPath();
    ctx.arc(x, y, size / 2, 0, Math.PI * 2);
    ctx.fillStyle = filled ? C.blush : "#fff";
    ctx.fill();
    ctx.lineWidth = 5;
    ctx.strokeStyle = filled ? C.roseDeep : C.line;
    if (!filled) ctx.setLineDash([14, 10]);
    ctx.stroke();
    ctx.setLineDash([]);
    if (filled) heart(ctx, x, y + 4, size * 0.62, C.roseDeep);
    else {
      ctx.fillStyle = C.muted;
      ctx.font = `600 ${Math.round(size * 0.32)}px ${display}`;
      ctx.textAlign = "center";
      ctx.fillText(String(i + 1), x, y + 2);
      ctx.textAlign = "left";
    }
  }

  // status
  const sy = cy + ch - 150;
  roundRect(ctx, cx + 56, sy, cw - 112, 100, 50);
  ctx.fillStyle = ready ? C.roseDeep : C.cream;
  ctx.fill();
  ctx.fillStyle = ready ? "#fff" : C.ink;
  ctx.textAlign = "center";
  const status = ready ? `Reward ready: ${rewardPercent}% OFF!` : `${left} more for ${rewardPercent}% off`;
  fitText(ctx, status, cw - 160, 46, 700, display);
  ctx.fillText(status, W / 2, sy + 52);
  ctx.restore();

  // footer rules
  ctx.textAlign = "center";
  ctx.fillStyle = C.muted;
  ctx.font = `700 30px ${body}`;
  const cap = rewardCap > 0 ? ` (up to ${formatINR(rewardCap)})` : "";
  ctx.fillText(`1 stamp on every bill of ${formatINR(minBill)} or more.`, W / 2, H - 150);
  ctx.fillText(`Collect ${required} and get ${rewardPercent}% off${cap} your next purchase.`, W / 2, H - 105);

  return new Promise((resolve, reject) => canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("Couldn't make the card image"))), "image/png"));
}
