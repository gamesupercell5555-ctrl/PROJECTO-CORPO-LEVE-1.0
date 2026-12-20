import type { VideoSceneFrame } from "../data/media";

export interface TimedCue {
  id: string;
  startSec: number;
  endSec: number;
  text: string;
}

export interface ClosingRenderParams {
  timeSec: number;
  totalDurationSec: number;
  frames: VideoSceneFrame[];
  cues: TimedCue[];
  images: Record<string, HTMLImageElement>;
  showSubtitles: boolean;
  isMale: boolean;
}

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function easeInOutCubic(t: number): number {
  const x = clamp01(t);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}

function easeOutQuart(t: number): number {
  const x = clamp01(t);
  return 1 - Math.pow(1 - x, 4);
}

export function buildTimedCues(
  text: string,
  startSec: number,
  endSec: number
): TimedCue[] {
  const cleaned = text.replace(/\s+/g, " ").trim();
  if (!cleaned) return [];

  const sentences = cleaned
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter(Boolean);

  const chunks: string[] = [];
  for (const s of sentences) {
    if (s.length <= 76) {
      chunks.push(s);
      continue;
    }
    const parts = s.split(/(?<=,)\s+/).map((p) => p.trim()).filter(Boolean);
    let buf = "";
    for (const p of parts) {
      if (!buf) buf = p;
      else if (`${buf} ${p}`.length <= 76) buf = `${buf} ${p}`;
      else {
        chunks.push(buf);
        buf = p;
      }
    }
    if (buf) chunks.push(buf);
  }

  const totalChars = chunks.reduce((acc, c) => acc + Math.max(c.length, 8), 0);
  const windowDur = Math.max(endSec - startSec, 3);
  let cursor = startSec;

  return chunks.map((chunk, idx) => {
    const share = Math.max(chunk.length, 8) / totalChars;
    const dur = share * windowDur;
    const s = cursor;
    const e = idx === chunks.length - 1 ? endSec : cursor + dur;
    cursor = e;
    return { id: `cue-${idx}`, startSec: s, endSec: e, text: chunk };
  });
}

function drawCoverPhoto(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  width: number,
  height: number,
  frame: VideoSceneFrame,
  progress: number,
  alpha: number
) {
  if (!img.complete || img.naturalWidth === 0) return;
  const e = easeInOutCubic(progress);
  let scale = 1.04;
  let ox = 0;
  let oy = 0;

  switch (frame.motion) {
    case "zoom-in":
      scale = 1.02 + 0.08 * e;
      break;
    case "zoom-out":
      scale = 1.11 - 0.08 * e;
      break;
    case "pan-left":
      scale = 1.08;
      ox = (0.025 - 0.05 * e) * width;
      break;
    case "pan-right":
      scale = 1.08;
      ox = (-0.025 + 0.05 * e) * width;
      break;
    case "drift-up":
      scale = 1.07 + 0.04 * e;
      oy = (0.02 - 0.04 * e) * height;
      break;
  }

  const imgRatio = img.naturalWidth / img.naturalHeight;
  const canvasRatio = width / height;
  let drawW: number;
  let drawH: number;
  if (imgRatio > canvasRatio) {
    drawH = height * scale;
    drawW = drawH * imgRatio;
  } else {
    drawW = width * scale;
    drawH = drawW / imgRatio;
  }

  const x = -Math.max(0, drawW - width) * frame.focalX + ox;
  const y = -Math.max(0, drawH - height) * frame.focalY + oy;

  ctx.save();
  ctx.globalAlpha = clamp01(alpha);
  ctx.drawImage(img, x, y, drawW, drawH);

  // Harmonized green editorial overlay
  const grad = ctx.createLinearGradient(0, 0, width, height);
  grad.addColorStop(0, "rgba(20, 83, 45, 0.16)");
  grad.addColorStop(0.55, "rgba(35, 139, 69, 0.05)");
  grad.addColorStop(1, "rgba(12, 46, 26, 0.28)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);
  ctx.restore();
}

function drawGreenOutro(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  localTime: number,
  isMale: boolean,
  alpha: number
) {
  const reveal = easeOutQuart(localTime / 1.2);
  const subReveal = easeOutQuart((localTime - 0.45) / 1.0);

  ctx.save();
  ctx.globalAlpha = clamp01(alpha);

  const bg = ctx.createRadialGradient(
    width * 0.5,
    height * 0.44,
    width * 0.06,
    width * 0.5,
    height * 0.5,
    Math.max(width, height) * 0.78
  );
  bg.addColorStop(0, "#238B45");
  bg.addColorStop(0.55, "#14532D");
  bg.addColorStop(1, "#0B331B");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);

  // Refined inner border
  const pad = Math.round(Math.min(width, height) * 0.055);
  ctx.strokeStyle = "rgba(232, 245, 233, 0.28)";
  ctx.lineWidth = Math.max(1.5, width * 0.0012);
  ctx.strokeRect(pad, pad, width - pad * 2, height - pad * 2);

  // Centered emblem
  const cx = width * 0.5;
  const cy = height * 0.48;
  const emblemR = Math.round(height * 0.048);

  ctx.save();
  ctx.translate(cx, cy - height * 0.145 + (1 - reveal) * 14);
  ctx.globalAlpha = alpha * reveal;
  ctx.strokeStyle = "#E8F5E9";
  ctx.lineWidth = Math.max(2, width * 0.0018);
  ctx.beginPath();
  ctx.arc(0, 0, emblemR, 0, Math.PI * 2);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(-emblemR * 0.36, emblemR * 0.34);
  ctx.quadraticCurveTo(emblemR * 0.05, -emblemR * 0.48, emblemR * 0.38, -emblemR * 0.3);
  ctx.quadraticCurveTo(emblemR * 0.3, emblemR * 0.36, -emblemR * 0.36, emblemR * 0.34);
  ctx.stroke();
  ctx.restore();

  // Brand lockup
  const titleSize = Math.round(width * 0.052);
  ctx.save();
  ctx.translate(cx, cy + (1 - reveal) * 14);
  ctx.globalAlpha = alpha * reveal;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  ctx.font = `600 ${Math.round(titleSize * 0.36)}px "DM Sans", sans-serif`;
  ctx.fillStyle = "#E8F5E9";
  ctx.fillText("PROJECTO", 0, -titleSize * 0.72);

  ctx.font = `600 ${titleSize}px "Cormorant Garamond", Georgia, serif`;
  ctx.fillStyle = "#FFFFFF";
  ctx.fillText("CORPO LEVE", 0, 8);
  ctx.restore();

  // Hairline rule
  const ruleW = width * 0.16 * subReveal;
  const ruleY = cy + height * 0.105;
  ctx.save();
  ctx.globalAlpha = alpha * subReveal;
  ctx.strokeStyle = "rgba(232, 245, 233, 0.7)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(cx - ruleW, ruleY);
  ctx.lineTo(cx + ruleW, ruleY);
  ctx.stroke();
  ctx.restore();

  // Tagline
  const tagSize = Math.round(width * 0.023);
  ctx.save();
  ctx.translate(cx, ruleY + height * 0.075 + (1 - subReveal) * 10);
  ctx.globalAlpha = alpha * subReveal;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = `500 ${tagSize}px "DM Sans", sans-serif`;
  ctx.fillStyle = "#E8F5E9";
  ctx.fillText(
    isMale
      ? "O teu plano Corpo Leve está preparado!"
      : "A tua jornada Corpo Leve começa agora!",
    0,
    0
  );
  ctx.restore();

  ctx.restore();
}

function wrapLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const words = text.split(" ");
  const lines: string[] = [];
  let line = "";
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width <= maxWidth) line = test;
    else {
      if (line) lines.push(line);
      line = w;
    }
  }
  if (line) lines.push(line);
  return lines.slice(0, 3);
}

function drawCaption(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  text: string,
  alpha: number
) {
  if (!text || alpha <= 0.01) return;
  const fontSize = Math.round(width * 0.0225);
  const maxWidth = width * 0.74;
  const bottomPad = height * 0.095;

  ctx.save();
  ctx.font = `500 ${fontSize}px "DM Sans", sans-serif`;
  const lines = wrapLines(ctx, text, maxWidth);
  const lineH = fontSize * 1.4;
  const scrimH = bottomPad + lines.length * lineH + fontSize * 3.2;

  const scrim = ctx.createLinearGradient(0, height - scrimH, 0, height);
  scrim.addColorStop(0, "rgba(11, 51, 27, 0)");
  scrim.addColorStop(0.55, "rgba(11, 51, 27, 0.62)");
  scrim.addColorStop(1, "rgba(11, 51, 27, 0.86)");
  ctx.globalAlpha = clamp01(alpha);
  ctx.fillStyle = scrim;
  ctx.fillRect(0, height - scrimH, width, scrimH);

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#FFFFFF";
  ctx.shadowColor = "rgba(0, 0, 0, 0.3)";
  ctx.shadowBlur = 8;

  const y0 = height - bottomPad - (lines.length - 1) * lineH;
  lines.forEach((l, i) => ctx.fillText(l, width * 0.5, y0 + i * lineH));
  ctx.restore();
}

export function renderClosingVideoFrame(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  params: ClosingRenderParams
): void {
  const { timeSec, totalDurationSec, frames, cues, images, showSubtitles, isMale } = params;
  const t = Math.max(0, Math.min(timeSec, totalDurationSec));
  const outroDur = Math.min(5.2, totalDurationSec * 0.16);
  const photoFrames = frames.filter((f) => !f.isOutro);
  const outroFrame = frames.find((f) => f.isOutro);
  const photoWindow = Math.max(1, totalDurationSec - outroDur);
  const perPhoto = photoWindow / Math.max(1, photoFrames.length);
  const crossfade = 0.7;

  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = "#14532D";
  ctx.fillRect(0, 0, width, height);

  if (t >= photoWindow && outroFrame) {
    const local = t - photoWindow;
    const blend = local < crossfade ? easeInOutCubic(local / crossfade) : 1;
    if (blend < 1 && photoFrames.length > 0) {
      const last = photoFrames[photoFrames.length - 1];
      if (last.imageUrl && images[last.imageUrl]) {
        drawCoverPhoto(ctx, images[last.imageUrl], width, height, last, 1, 1);
      }
    }
    drawGreenOutro(ctx, width, height, local, isMale, blend);
  } else {
    const idx = Math.min(photoFrames.length - 1, Math.floor(t / perPhoto));
    const local = t - idx * perPhoto;
    const active = photoFrames[idx];
    const prev = idx > 0 ? photoFrames[idx - 1] : null;
    const blend = prev && local < crossfade ? easeInOutCubic(local / crossfade) : 1;

    if (prev && blend < 1 && prev.imageUrl && images[prev.imageUrl]) {
      drawCoverPhoto(ctx, images[prev.imageUrl], width, height, prev, 1, 1);
    }
    if (active.imageUrl && images[active.imageUrl]) {
      drawCoverPhoto(
        ctx,
        images[active.imageUrl],
        width,
        height,
        active,
        clamp01(local / perPhoto),
        blend
      );
    }

    // Minimalist top brand watermark during lifestyle scenes
    const padX = Math.round(width * 0.045);
    const padY = Math.round(height * 0.068);
    ctx.save();
    const topScrim = ctx.createLinearGradient(0, 0, 0, padY + 75);
    topScrim.addColorStop(0, "rgba(11, 51, 27, 0.45)");
    topScrim.addColorStop(1, "rgba(11, 51, 27, 0)");
    ctx.fillStyle = topScrim;
    ctx.fillRect(0, 0, width, padY + 75);

    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.font = `600 ${Math.round(width * 0.014)}px "Cormorant Garamond", Georgia, serif`;
    ctx.fillStyle = "#FFFFFF";
    ctx.fillText("PROJECTO CORPO LEVE", padX, padY);

    ctx.textAlign = "right";
    ctx.font = `500 ${Math.round(width * 0.01)}px "DM Sans", sans-serif`;
    ctx.fillStyle = "rgba(232, 245, 233, 0.9)";
    ctx.fillText(active.label, width - padX, padY);
    ctx.restore();
  }

  // Opening fade-in
  if (t < 0.5) {
    ctx.save();
    ctx.fillStyle = `rgba(11, 51, 27, ${1 - easeOutQuart(t / 0.5)})`;
    ctx.fillRect(0, 0, width, height);
    ctx.restore();
  }

  // Progress hairline along bottom
  const barH = Math.max(4, Math.round(height * 0.005));
  ctx.fillStyle = "rgba(255, 255, 255, 0.18)";
  ctx.fillRect(0, height - barH, width, barH);
  ctx.fillStyle = "#43A66A";
  ctx.fillRect(0, height - barH, width * (t / totalDurationSec), barH);

  // Synced Portuguese subtitles (hidden on final outro card)
  if (showSubtitles && t < photoWindow) {
    const cue = cues.find((c) => t >= c.startSec && t < c.endSec);
    if (cue) {
      const aIn = clamp01((t - cue.startSec) / 0.25);
      const aOut = clamp01((cue.endSec - t) / 0.22);
      drawCaption(ctx, width, height, cue.text, Math.min(aIn, aOut));
    }
  }
}
