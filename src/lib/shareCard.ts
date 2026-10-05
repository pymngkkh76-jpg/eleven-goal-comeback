import { SLOTS, type MatchResult, type Squad } from "@/game/engine";
import { flagCode, type Player } from "@/game/data";
import { representedSquadCrests } from "@/game/ucl/primary";

export const SHARE_W = 1080;
export const SHARE_H = 1920;

const GOLD = "#f0cf7a";
const GOLD_DEEP = "#c9a03c";
const SOFT = "rgba(240,230,205,0.72)";
const MUTED = "rgba(226,222,210,0.45)";

const display = (w: number, s: number) => `${w} ${s}px Cinzel, Georgia, serif`;
const body = (w: number, s: number) => `${w} ${s}px "Inter Tight", system-ui, sans-serif`;

function setSpacing(ctx: CanvasRenderingContext2D, px: number) {
  try {
    (ctx as unknown as { letterSpacing: string }).letterSpacing = `${px}px`;
  } catch {
    /* unsupported */
  }
}

function goldFill(ctx: CanvasRenderingContext2D, y: number, h: number) {
  const g = ctx.createLinearGradient(0, y - h, 0, y + h * 0.3);
  g.addColorStop(0, "#f8e6b4");
  g.addColorStop(1, GOLD_DEEP);
  return g;
}

function text(
  ctx: CanvasRenderingContext2D,
  str: string,
  x: number,
  y: number,
  opts: { font: string; fill?: string | CanvasGradient; align?: CanvasTextAlign; spacing?: number },
) {
  ctx.save();
  ctx.font = opts.font;
  ctx.fillStyle = opts.fill ?? SOFT;
  ctx.textAlign = opts.align ?? "left";
  ctx.textBaseline = "alphabetic";
  setSpacing(ctx, opts.spacing ?? 0);
  ctx.fillText(str, x, y);
  ctx.restore();
}

function rule(ctx: CanvasRenderingContext2D, x1: number, x2: number, y: number, alpha = 0.28) {
  const g = ctx.createLinearGradient(x1, 0, x2, 0);
  g.addColorStop(0, "rgba(240,207,122,0)");
  g.addColorStop(0.5, `rgba(240,207,122,${alpha})`);
  g.addColorStop(1, "rgba(240,207,122,0)");
  ctx.fillStyle = g;
  ctx.fillRect(x1, y, x2 - x1, 1.5);
}

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function fitText(ctx: CanvasRenderingContext2D, str: string, max: number) {
  let out = str;
  while (out.length > 3 && ctx.measureText(out).width > max) out = out.slice(0, -2) + "…";
  return out;
}

function drawPitch(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  squad: Squad,
  badges: Record<string, string>,
  flags: Record<string, HTMLImageElement>,
  ucl = false,
) {
  ctx.save();
  roundRect(ctx, x, y, w, h, 26);
  ctx.clip();
  const g = ctx.createRadialGradient(x + w / 2, y, 20, x + w / 2, y + h, h);
  g.addColorStop(0, "#123726");
  g.addColorStop(1, "#07120f");
  ctx.fillStyle = g;
  ctx.fillRect(x, y, w, h);

  ctx.strokeStyle = "rgba(255,255,255,0.10)";
  ctx.lineWidth = 2;
  ctx.strokeRect(x + 18, y + 18, w - 36, h - 36);
  ctx.beginPath();
  ctx.ellipse(x + w / 2, y + h / 2, w * 0.14, h * 0.1, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x + 18, y + h / 2);
  ctx.lineTo(x + w - 18, y + h / 2);
  ctx.stroke();
  ctx.restore();

  ctx.save();
  roundRect(ctx, x, y, w, h, 26);
  ctx.strokeStyle = "rgba(240,207,122,0.30)";
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();

  for (const s of SLOTS) {
    const p = squad[s.id];
    if (!p) continue;
    const cx = x + (0.06 + (s.x / 100) * 0.88) * w;
    const cy = y + (0.045 + (s.y / 100) * 0.9) * h;
    const r = 22;

    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(10,12,14,0.85)";
    ctx.fill();
    ctx.restore();

    const flag = flags[p.id];
    if (flag) {
      ctx.save();
      if (!ucl) {
        ctx.beginPath();
        ctx.arc(cx, cy, r - 1, 0, Math.PI * 2);
        ctx.clip();
      }
      const ar = flag.naturalWidth / flag.naturalHeight || 1.5;
      const dh = (r - 1) * 2;
      const dw = ucl ? Math.min(dh, dh * ar) : dh * ar;
      const height = ucl ? dw / ar : dh;
      if (ucl && flag.src.includes("juventus"))
        ctx.filter = "invert(1) brightness(1.6) saturate(0.4)";
      ctx.drawImage(flag, cx - dw / 2, cy - height / 2, dw, height);
      ctx.restore();
    }

    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.strokeStyle = "rgba(240,207,122,0.55)";
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();

    ctx.save();
    ctx.font = body(500, 20);
    const last = p.name.split(" ").slice(-1)[0];
    text(ctx, fitText(ctx, last, w * 0.24), cx, cy + r + 26, {
      font: body(500, 20),
      fill: "rgba(245,243,238,0.92)",
      align: "center",
    });
    ctx.restore();

    const b = badges[p.id];
    if (b) {
      text(ctx, b, cx, cy + r + 50, {
        font: body(400, 20),
        fill: "#fff",
        align: "center",
      });
    }
  }
}

function loadImage(src: string | null): Promise<HTMLImageElement | null> {
  if (!src) return Promise.resolve(null);
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

export async function renderShareCard(opts: {
  result: MatchResult;
  squad: Squad;
  rating: number;
  chem: number;
  headline: string;
  versus?: { you: string; opponent: string };
  ucl?: boolean;
}): Promise<Blob> {
  const { result, squad, rating, chem, headline, versus, ucl = false } = opts;

  if (typeof document !== "undefined" && document.fonts) {
    await Promise.all([
      document.fonts.load('900 64px "Cinzel"'),
      document.fonts.load('700 48px "Cinzel"'),
      document.fonts.load('300 20px "Inter Tight"'),
      document.fonts.load('500 22px "Inter Tight"'),
    ]).catch(() => undefined);
  }

  const c = document.createElement("canvas");
  c.width = SHARE_W;
  c.height = SHARE_H;
  const ctx = c.getContext("2d");
  if (!ctx) throw new Error("Canvas is unavailable");

  // background
  ctx.fillStyle = "#07080b";
  ctx.fillRect(0, 0, SHARE_W, SHARE_H);
  const night = ctx.createLinearGradient(0, 0, 0, SHARE_H);
  night.addColorStop(0, "rgba(24,28,38,1)");
  night.addColorStop(0.5, "rgba(11,13,18,1)");
  night.addColorStop(1, "rgba(6,7,10,1)");
  ctx.fillStyle = night;
  ctx.fillRect(0, 0, SHARE_W, SHARE_H);
  const flood = ctx.createRadialGradient(SHARE_W / 2, -140, 60, SHARE_W / 2, 420, 900);
  flood.addColorStop(0, "rgba(240,207,122,0.16)");
  flood.addColorStop(1, "rgba(240,207,122,0)");
  ctx.fillStyle = flood;
  ctx.fillRect(0, 0, SHARE_W, 1100);

  ctx.save();
  ctx.strokeStyle = "rgba(240,207,122,0.18)";
  ctx.lineWidth = 2;
  roundRect(ctx, 34, 34, SHARE_W - 68, SHARE_H - 68, 28);
  ctx.stroke();
  ctx.restore();

  const M = 96;
  const CX = SHARE_W / 2;

  // header
  text(
    ctx,
    versus
      ? `${versus.you.toUpperCase()} VS ${versus.opponent.toUpperCase()}`
      : "SECOND LEG · TRAILING 0–5",
    CX,
    150,
    {
      font: body(400, 20),
      fill: MUTED,
      align: "center",
      spacing: 8,
    },
  );
  text(ctx, "THE COMEBACK", CX, 232, {
    font: display(900, 68),
    fill: goldFill(ctx, 232, 68),
    align: "center",
    spacing: 12,
  });
  rule(ctx, M + 120, SHARE_W - M - 120, 268);

  // headline
  text(ctx, headline.toUpperCase(), CX, 372, {
    font: display(700, 44),
    fill: "rgba(248,244,235,0.95)",
    align: "center",
    spacing: 3,
  });

  // score block
  const boxY = 420;
  const boxH = 240;
  ctx.save();
  roundRect(ctx, M, boxY, SHARE_W - M * 2, boxH, 22);
  ctx.fillStyle = "rgba(255,255,255,0.035)";
  ctx.fill();
  ctx.strokeStyle = "rgba(240,207,122,0.22)";
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();

  const leftC = M + (SHARE_W - M * 2) / 4;
  const rightC = SHARE_W - M - (SHARE_W - M * 2) / 4;
  text(ctx, versus ? versus.you.toUpperCase() : "SECOND LEG", leftC, boxY + 62, {
    font: body(400, 19),
    fill: MUTED,
    align: "center",
    spacing: 6,
  });
  text(ctx, `${result.us} – ${result.them}`, leftC, boxY + 150, {
    font: display(900, 76),
    fill: "rgba(248,244,235,0.96)",
    align: "center",
  });
  text(ctx, versus ? versus.opponent.toUpperCase() : "AGGREGATE", rightC, boxY + 62, {
    font: body(400, 19),
    fill: MUTED,
    align: "center",
    spacing: 6,
  });
  text(
    ctx,
    versus ? `${result.them} – ${result.us}` : `${result.us} – ${result.them + 5}`,
    rightC,
    boxY + 150,
    {
      font: display(900, 76),
      fill: goldFill(ctx, boxY + 150, 76),
      align: "center",
    },
  );
  if (result.shootout) {
    text(ctx, `PENALTIES ${result.shootout.us} – ${result.shootout.them}`, CX, boxY + 205, {
      font: body(500, 22),
      fill: GOLD,
      align: "center",
      spacing: 5,
    });
  } else {
    text(
      ctx,
      result.won
        ? versus
          ? "VICTORY"
          : "TIE WON ON AGGREGATE"
        : versus
          ? "DEFEATED"
          : "ELIMINATED",
      CX,
      boxY + 205,
      {
        font: body(500, 20),
        fill: result.won ? GOLD : MUTED,
        align: "center",
        spacing: 5,
      },
    );
  }

  // goalscorers
  if (result.usXg !== undefined && result.themXg !== undefined) {
    text(ctx, `xG ${result.usXg.toFixed(2)} – ${result.themXg.toFixed(2)}`, CX, 704, {
      font: body(500, 22),
      fill: GOLD,
      align: "center",
    });
  }
  let y = 740;
  text(ctx, "GOALSCORERS", CX, y, { font: body(500, 20), fill: GOLD, align: "center", spacing: 8 });
  rule(ctx, M + 160, SHARE_W - M - 160, y + 18, 0.2);
  y += 58;

  const colW = (SHARE_W - M * 2) / 2 - 24;
  const cols: [string, { name: string; minutes: number[] }[], number][] = [
    [versus ? versus.you.toUpperCase() : "YOUR XI", result.ourScorers, M],
    [versus ? versus.opponent.toUpperCase() : "OPPOSITION", result.oppScorers, M + colW + 48],
  ];
  for (const [title, list, x] of cols) {
    text(ctx, title, x, y, { font: body(400, 18), fill: MUTED, spacing: 5 });
    let ly = y + 38;
    const shown = list.slice(0, 6);
    if (shown.length === 0) {
      text(ctx, "No goals", x, ly, { font: body(400, 22), fill: "rgba(226,222,210,0.35)" });
    }
    for (const l of shown) {
      ctx.font = body(400, 22);
      text(ctx, `⚽ ${fitText(ctx, l.name, colW - 130)}`, x, ly, {
        font: body(400, 22),
        fill: "rgba(245,243,238,0.9)",
      });
      text(ctx, l.minutes.map((m) => `${m}'`).join(" "), x + colW, ly, {
        font: display(700, 20),
        fill: GOLD,
        align: "right",
      });
      ly += 36;
    }
    if (list.length > 6) {
      text(ctx, `+${list.length - 6} more`, x, ly, { font: body(400, 19), fill: MUTED });
    }
  }

  // stats
  const statY = 960;
  text(ctx, "TEAM RATING", leftC, statY, {
    font: body(400, 19),
    fill: MUTED,
    align: "center",
    spacing: 6,
  });
  text(ctx, String(rating), leftC, statY + 66, {
    font: display(900, 58),
    fill: goldFill(ctx, statY + 66, 58),
    align: "center",
  });
  text(ctx, "CHEMISTRY", rightC, statY, {
    font: body(400, 19),
    fill: MUTED,
    align: "center",
    spacing: 6,
  });
  text(ctx, String(chem), rightC, statY + 66, {
    font: display(900, 58),
    fill: goldFill(ctx, statY + 66, 58),
    align: "center",
  });

  // pitch
  const badges: Record<string, string> = {};
  (Object.values(squad) as Player[]).forEach((p) => {
    const cb = result.contributions[p.id];
    let s = "";
    if (cb) {
      s += "⚽".repeat(Math.min(cb.goals, 3));
      s += "👟".repeat(Math.min(cb.assists, 2));
      if (cb.red && cb.yellow > 0) s += "🟨🟥";
      else if (cb.red) s += "🟥";
      else if (cb.yellow > 0) s += "🟨";
    }
    if (p.id === result.motm.id) s += "⭐";
    if (s) badges[p.id] = s;
  });

  const pitchW = 700;
  const pitchH = 560;
  const pitchX = CX - pitchW / 2;
  const pitchY = 1120;
  text(ctx, "YOUR XI", CX, pitchY - 38, {
    font: body(500, 20),
    fill: GOLD,
    align: "center",
    spacing: 8,
  });

  const players = Object.values(squad).filter(Boolean) as Player[];
  const crests = ucl ? representedSquadCrests(squad) : {};
  const loaded = await Promise.all(
    players.map((p) =>
      loadImage(
        ucl ? (crests[p.id] ?? null) : `https://flagcdn.com/w160/${flagCode(p.nation)}.png`,
      ),
    ),
  );
  const flags: Record<string, HTMLImageElement> = {};
  players.forEach((p, i) => {
    const img = loaded[i];
    if (img) flags[p.id] = img;
  });

  drawPitch(ctx, pitchX, pitchY, pitchW, pitchH, squad, badges, flags, ucl);

  // motm
  text(ctx, `⭐ MAN OF THE MATCH · ${result.motm.name.toUpperCase()}`, CX, pitchY + pitchH + 66, {
    font: body(500, 24),
    fill: "rgba(245,243,238,0.9)",
    align: "center",
    spacing: 4,
  });

  // footer
  rule(ctx, M + 200, SHARE_W - M - 200, SHARE_H - 118, 0.22);
  text(ctx, "Designed by Loke", CX, SHARE_H - 70, {
    font: body(300, 22),
    fill: "rgba(240,207,122,0.45)",
    align: "center",
    spacing: 3,
  });

  return await new Promise<Blob>((resolve, reject) =>
    c.toBlob(
      (b) => (b ? resolve(b) : reject(new Error("Could not render share card"))),
      "image/png",
    ),
  );
}
