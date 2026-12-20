import type { NarrationCue, SceneItem } from "../data/commercial";
import { TOTAL_DURATION_SEC } from "../data/commercial";

export interface RenderOptions {
  timeSec: number;
  scenes: SceneItem[];
  cues: NarrationCue[];
  images: Record<string, HTMLImageElement>;
  showSubtitles: boolean;
  isPortrait: boolean;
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

/**
 * Draws an image covering the target canvas rectangle with Ken Burns transform
 * and smart focal positioning so subjects remain perfectly framed in both 16:9 and 9:16.
 */
function drawCoverImage(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  width: number,
  height: number,
  scene: SceneItem,
  progress: number,
  alpha: number
) {
  if (!img.complete || img.naturalWidth === 0) return;

  const eased = easeInOutCubic(progress);
  let scale = 1.04;
  let offsetX = 0;
  let offsetY = 0;

  switch (scene.motion) {
    case "zoom-in":
      scale = 1.02 + 0.08 * eased;
      break;
    case "zoom-out":
      scale = 1.11 - 0.08 * eased;
      break;
    case "pan-right":
      scale = 1.08;
      offsetX = (-0.025 + 0.05 * eased) * width;
      break;
    case "pan-left":
      scale = 1.08;
      offsetX = (0.025 - 0.05 * eased) * width;
      break;
    case "drift-up":
      scale = 1.07 + 0.04 * eased;
      offsetY = (0.02 - 0.04 * eased) * height;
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

  const excessW = Math.max(0, drawW - width);
  const excessH = Math.max(0, drawH - height);
  const x = -excessW * scene.focalX + offsetX;
  const y = -excessH * scene.focalY + offsetY;

  ctx.save();
  ctx.globalAlpha = clamp01(alpha);
  ctx.drawImage(img, x, y, drawW, drawH);

  // Subtle cohesive emerald-tinted cinematic grade
  const tint = ctx.createLinearGradient(0, 0, width, height);
  tint.addColorStop(0, "rgba(12, 46, 34, 0.14)");
  tint.addColorStop(0.55, "rgba(18, 62, 45, 0.04)");
  tint.addColorStop(1, "rgba(8, 30, 22, 0.22)");
  ctx.fillStyle = tint;
  ctx.fillRect(0, 0, width, height);
  ctx.restore();
}

/**
 * Draws delicate minimal botanical leaves on the deep green outro card.
 */
function drawBotanicalAccent(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  size: number,
  alpha: number,
  flip = 1
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(flip, 1);
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = "#C8A96A";
  ctx.lineWidth = Math.max(1.5, size * 0.018);
  ctx.lineCap = "round";

  // Elegant slender stem curve
  ctx.beginPath();
  ctx.moveTo(-size * 0.85, size * 0.35);
  ctx.quadraticCurveTo(-size * 0.2, -size * 0.05, size * 0.55, -size * 0.35);
  ctx.stroke();

  // Three minimalist leaf contours
  const leaves = [
    { x: -size * 0.45, y: size * 0.1, rot: -0.95, r: size * 0.22 },
    { x: -size * 0.1, y: -size * 0.08, rot: -0.55, r: size * 0.26 },
    { x: size * 0.24, y: -size * 0.22, rot: -0.25, r: size * 0.18 },
  ];

  for (const leaf of leaves) {
    ctx.save();
    ctx.translate(leaf.x, leaf.y);
    ctx.rotate(leaf.rot);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(leaf.r * 0.5, -leaf.r * 0.48, leaf.r, 0);
    ctx.quadraticCurveTo(leaf.r * 0.5, leaf.r * 0.48, 0, 0);
    ctx.stroke();
    ctx.restore();
  }

  ctx.restore();
}

/**
 * Draws the luxury deep emerald green brand outro end card:
 * "PROJECTO CORPO LEVE" + "A sua transformação começa hoje!"
 */
function drawOutroCard(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  localTime: number,
  duration: number,
  isPortrait: boolean,
  alpha: number
) {
  const reveal = easeOutQuart(localTime / 1.35);
  const tagReveal = easeOutQuart((localTime - 0.55) / 1.1);
  const pulse = Math.sin(clamp01(localTime / duration) * Math.PI) * 0.04;

  ctx.save();
  ctx.globalAlpha = clamp01(alpha);

  // Rich deep forest emerald radial gradient backdrop
  const bg = ctx.createRadialGradient(
    width * 0.5,
    height * (0.44 - pulse),
    width * 0.05,
    width * 0.5,
    height * 0.5,
    Math.max(width, height) * 0.78
  );
  bg.addColorStop(0, "#1A5942");
  bg.addColorStop(0.45, "#0F3D2E");
  bg.addColorStop(1, "#071F17");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);

  // Subtle architectural framing border
  const margin = Math.round(Math.min(width, height) * 0.055);
  ctx.strokeStyle = "rgba(200, 169, 106, 0.28)";
  ctx.lineWidth = Math.max(1.5, width * 0.0012);
  ctx.strokeRect(margin, margin, width - margin * 2, height - margin * 2);

  // Botanical line accents top-left and bottom-right
  const leafSize = Math.min(width, height) * (isPortrait ? 0.22 : 0.19);
  drawBotanicalAccent(
    ctx,
    margin + leafSize * 0.65,
    margin + leafSize * 0.52,
    leafSize,
    0.26 * reveal,
    1
  );
  drawBotanicalAccent(
    ctx,
    width - margin - leafSize * 0.65,
    height - margin - leafSize * 0.52,
    leafSize,
    0.26 * reveal,
    -1
  );

  // Center emblem + wordmark
  const centerX = width * 0.5;
  const centerY = height * 0.49;

  // Minimalist circular monogram above title
  ctx.save();
  ctx.translate(centerX, centerY - (isPortrait ? 185 : 138) + (1 - reveal) * 14);
  ctx.globalAlpha = alpha * reveal;
  ctx.strokeStyle = "#C8A96A";
  ctx.lineWidth = Math.max(2, width * 0.0016);
  const emblemR = isPortrait ? 42 : 34;
  ctx.beginPath();
  ctx.arc(0, 0, emblemR, 0, Math.PI * 2);
  ctx.stroke();

  // Inner organic leaf curve inside circle
  ctx.beginPath();
  ctx.moveTo(-emblemR * 0.36, emblemR * 0.34);
  ctx.quadraticCurveTo(emblemR * 0.02, -emblemR * 0.48, emblemR * 0.38, -emblemR * 0.3);
  ctx.quadraticCurveTo(emblemR * 0.3, emblemR * 0.36, -emblemR * 0.36, emblemR * 0.34);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-emblemR * 0.3, emblemR * 0.28);
  ctx.quadraticCurveTo(0, 0, emblemR * 0.24, -emblemR * 0.18);
  ctx.stroke();
  ctx.restore();

  // Brand title: PROJECTO CORPO LEVE
  const titleSize = isPortrait ? Math.round(width * 0.088) : Math.round(width * 0.056);
  const lineGap = titleSize * 1.15;

  ctx.save();
  ctx.translate(centerX, centerY + (1 - reveal) * 18);
  ctx.globalAlpha = alpha * reveal;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#F7F8F5";

  ctx.font = `500 ${Math.round(titleSize * 0.42)}px "DM Sans", sans-serif`;
  ctx.fillStyle = "#C8A96A";
  ctx.letterSpacing = `${Math.round(titleSize * 0.22)}px`;
  ctx.fillText("PROJECTO", 0, -lineGap * 0.72);

  ctx.font = `600 ${titleSize}px "Cormorant Garamond", Georgia, serif`;
  ctx.fillStyle = "#F7F8F5";
  ctx.letterSpacing = `${Math.round(titleSize * 0.08)}px`;
  ctx.fillText("CORPO LEVE", 0, 8);
  ctx.restore();

  // Champagne hairline rule expanding horizontally
  const ruleHalfWidth = (isPortrait ? width * 0.26 : width * 0.15) * easeOutQuart((localTime - 0.3) / 0.9);
  const ruleY = centerY + (isPortrait ? 105 : 88);
  ctx.save();
  ctx.globalAlpha = alpha * tagReveal;
  ctx.strokeStyle = "#C8A96A";
  ctx.lineWidth = Math.max(1.5, width * 0.0012);
  ctx.beginPath();
  ctx.moveTo(centerX - ruleHalfWidth, ruleY);
  ctx.lineTo(centerX + ruleHalfWidth, ruleY);
  ctx.stroke();
  ctx.restore();

  // Closing tagline: "A sua transformação começa hoje!"
  const tagSize = isPortrait ? Math.round(width * 0.04) : Math.round(width * 0.0235);
  ctx.save();
  ctx.translate(centerX, ruleY + (isPortrait ? 72 : 56) + (1 - tagReveal) * 12);
  ctx.globalAlpha = alpha * tagReveal;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = `400 ${tagSize}px "DM Sans", sans-serif`;
  ctx.fillStyle = "#E7EDE8";
  ctx.letterSpacing = "0.5px";
  ctx.fillText("A sua transformação começa hoje!", 0, 0);
  ctx.restore();

  ctx.restore();
}

/**
 * Word-wraps text nicely across at most 2-3 balanced lines inside maxWidth.
 */
function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const words = text.split(" ");
  const lines: string[] = [];
  let current = "";

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines.slice(0, 3);
}

function drawSubtitles(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  text: string,
  alpha: number,
  isPortrait: boolean
) {
  if (!text || alpha <= 0.01) return;

  const fontSize = isPortrait ? Math.round(width * 0.036) : Math.round(width * 0.022);
  const maxWidth = isPortrait ? width * 0.84 : width * 0.72;
  const bottomPad = isPortrait ? height * 0.14 : height * 0.095;

  ctx.save();
  ctx.font = `500 ${fontSize}px "DM Sans", sans-serif`;
  const lines = wrapText(ctx, text, maxWidth);
  const lineHeight = fontSize * 1.38;

  // Measured contrast scrim behind lower caption area
  const scrimH = bottomPad + lines.length * lineHeight + fontSize * 3.2;
  const scrim = ctx.createLinearGradient(0, height - scrimH, 0, height);
  scrim.addColorStop(0, "rgba(7, 26, 19, 0)");
  scrim.addColorStop(0.55, "rgba(7, 26, 19, 0.56)");
  scrim.addColorStop(1, "rgba(7, 26, 19, 0.78)");
  ctx.globalAlpha = clamp01(alpha);
  ctx.fillStyle = scrim;
  ctx.fillRect(0, height - scrimH, width, scrimH);

  // Subtle champagne center accent line above caption
  const firstLineY = height - bottomPad - (lines.length - 1) * lineHeight;
  ctx.strokeStyle = "rgba(200, 169, 106, 0.65)";
  ctx.lineWidth = Math.max(1.5, width * 0.0012);
  ctx.beginPath();
  ctx.moveTo(width * 0.5 - fontSize * 1.2, firstLineY - fontSize * 1.05);
  ctx.lineTo(width * 0.5 + fontSize * 1.2, firstLineY - fontSize * 1.05);
  ctx.stroke();

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#F9FAF8";
  ctx.shadowColor = "rgba(0, 0, 0, 0.35)";
  ctx.shadowBlur = 10;
  ctx.shadowOffsetY = 2;

  lines.forEach((line, idx) => {
    ctx.fillText(line, width * 0.5, firstLineY + idx * lineHeight);
  });

  ctx.restore();
}

function drawSceneCornerMark(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  scene: SceneItem,
  alpha: number,
  isPortrait: boolean
) {
  if (scene.isOutro || alpha <= 0.01) return;

  const padX = Math.round(width * 0.045);
  const padY = Math.round(height * (isPortrait ? 0.055 : 0.068));

  ctx.save();
  ctx.globalAlpha = alpha * 0.92;

  // Soft top vignette so crisp white wordmark stays 4.5:1+ readable
  const topScrim = ctx.createLinearGradient(0, 0, 0, padY + 90);
  topScrim.addColorStop(0, "rgba(7, 26, 19, 0.45)");
  topScrim.addColorStop(1, "rgba(7, 26, 19, 0)");
  ctx.fillStyle = topScrim;
  ctx.fillRect(0, 0, width, padY + 90);

  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.font = `600 ${isPortrait ? Math.round(width * 0.028) : Math.round(width * 0.0145)}px "Cormorant Garamond", Georgia, serif`;
  ctx.fillStyle = "#FFFFFF";
  ctx.letterSpacing = "2px";
  ctx.fillText("PROJECTO CORPO LEVE", padX, padY);

  ctx.textAlign = "right";
  ctx.font = `500 ${isPortrait ? Math.round(width * 0.02) : Math.round(width * 0.0105)}px "DM Sans", sans-serif`;
  ctx.fillStyle = "rgba(235, 240, 236, 0.85)";
  ctx.letterSpacing = "1.2px";
  ctx.fillText(scene.kicker, width - padX, padY);

  ctx.restore();
}

export function renderCommercialFrame(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  options: RenderOptions
): void {
  const { timeSec, scenes, cues, images, showSubtitles, isPortrait } = options;
  const t = Math.max(0, Math.min(timeSec, TOTAL_DURATION_SEC));
  const crossfadeDur = 0.72;

  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = "#08241A";
  ctx.fillRect(0, 0, width, height);

  // Determine active scene and previous scene for crossfade
  let activeIdx = scenes.findIndex((s) => t >= s.startSec && t < s.endSec);
  if (activeIdx === -1) activeIdx = scenes.length - 1;
  const active = scenes[activeIdx];
  const prev = activeIdx > 0 ? scenes[activeIdx - 1] : null;
  const localTime = t - active.startSec;
  const sceneDur = Math.max(0.1, active.endSec - active.startSec);
  const progress = clamp01(localTime / sceneDur);

  const isTransitioning = prev !== null && localTime < crossfadeDur;
  const blend = isTransitioning ? easeInOutCubic(localTime / crossfadeDur) : 1;

  // Draw previous scene underneath during transition
  if (isTransitioning && prev) {
    const prevDur = Math.max(0.1, prev.endSec - prev.startSec);
    if (prev.isOutro) {
      drawOutroCard(ctx, width, height, prevDur, prevDur, isPortrait, 1);
    } else if (prev.imageUrl && images[prev.imageUrl]) {
      drawCoverImage(ctx, images[prev.imageUrl], width, height, prev, 1, 1);
    }
  }

  // Draw active scene
  if (active.isOutro) {
    drawOutroCard(ctx, width, height, localTime, sceneDur, isPortrait, blend);
  } else if (active.imageUrl && images[active.imageUrl]) {
    drawCoverImage(ctx, images[active.imageUrl], width, height, active, progress, blend);
  } else {
    // Styled emerald gradient fallback
    const grad = ctx.createLinearGradient(0, 0, width, height);
    grad.addColorStop(0, "#144937");
    grad.addColorStop(1, "#09261D");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);
  }

  // Opening fade-in from deep green (0.0 -> 0.6s)
  if (t < 0.6) {
    ctx.save();
    ctx.fillStyle = `rgba(7, 26, 19, ${1 - easeOutQuart(t / 0.6)})`;
    ctx.fillRect(0, 0, width, height);
    ctx.restore();
  }

  // Corner brand mark during lifestyle scenes
  const cornerAlpha = active.isOutro ? 0 : Math.min(1, t / 0.7);
  drawSceneCornerMark(ctx, width, height, active, cornerAlpha, isPortrait);

  // Subtle emerald horizontal playback hairline across bottom edge
  const barH = Math.max(3, Math.round(height * 0.0045));
  ctx.save();
  ctx.fillStyle = "rgba(255, 255, 255, 0.16)";
  ctx.fillRect(0, height - barH, width, barH);
  ctx.fillStyle = "#C8A96A";
  ctx.fillRect(0, height - barH, width * (t / TOTAL_DURATION_SEC), barH);
  ctx.restore();

  // Dynamic subtitles synced to the Portuguese narration cues (hidden on final outro card)
  if (showSubtitles && !active.isOutro) {
    const cue = cues.find((c) => t >= c.startSec && t < c.endSec);
    if (cue) {
      const cueIn = clamp01((t - cue.startSec) / 0.28);
      const cueOut = clamp01((cue.endSec - t) / 0.24);
      const cueAlpha = Math.min(cueIn, cueOut);
      drawSubtitles(ctx, width, height, cue.text, cueAlpha, isPortrait);
    }
  }
}
