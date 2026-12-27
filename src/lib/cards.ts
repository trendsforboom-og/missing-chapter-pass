// Draws the certificate, the Investigator Pass and the experience card as images,
// so what people see on screen is exactly the file they download.
// The certificate and pass use the organisers' artwork with the sample text cleared;
// the positions below are measured on that artwork.

import certificateArt from "@/assets/certificate-template.png.asset.json";
import higuenFont from "@/assets/higuen-serif.otf.asset.json";
import passDarkBack from "@/assets/pass-dark-back.webp.asset.json";
import passDarkFront from "@/assets/pass-dark-front.png.asset.json";
import passLightBack from "@/assets/pass-light-back.webp.asset.json";
import passLightFront from "@/assets/pass-light-front.png.asset.json";
import { applyPalette, GIFEncoder, quantize } from "gifenc";

const DISPLAY = '"Gloock", Georgia, serif';
const CERT_USER = '"Libre Baskerville", Georgia, serif';
// Higuen is the organisers' own font file; Caudex only covers a failed load.
const CERT_NAME = '"Higuen", "Caudex", Georgia, serif';
// Closest match to Kingred Modern, the lettering on the pass artwork.
const PASS_TEXT = '"Aref Ruqaa", Georgia, serif';
const SERIF = '"Cormorant Garamond", Georgia, serif';
const MONO = '"Space Mono", ui-monospace, monospace';
const HASHTAGS = "#TheMissingChapter  #besevboom  #TrendsforBoom";

const WHITE = "#ffffff";
const GOLD = "#c9a05f";
const LAVENDER = "#dab6f9";
const PURPLE = "#643a86";
const NIGHT = "#0e0d10";

export type PassVariant = "light" | "dark";

export interface CardPerson {
  name: string;
  /** Shown as typed, with a leading @. */
  username: string;
}

export const PASS_ART: Record<PassVariant, { front: string; back: string }> = {
  light: { front: passLightFront.url, back: passLightBack.url },
  dark: { front: passDarkFront.url, back: passDarkBack.url },
};

let higuenLoaded = false;

async function fontsReady() {
  if (!("fonts" in document)) return;
  try {
    if (!higuenLoaded) {
      const face = new FontFace("Higuen", `url(${higuenFont.url})`);
      document.fonts.add(await face.load());
      higuenLoaded = true;
    }
  } catch {
    // The look-alike stands in.
  }
  try {
    await Promise.all(
      [
        `400 40px ${DISPLAY}`,
        `400 40px ${CERT_NAME}`,
        `400 40px ${CERT_USER}`,
        `400 40px ${PASS_TEXT}`,
        `600 40px ${SERIF}`,
        `italic 500 40px ${SERIF}`,
        `400 20px ${MONO}`,
      ].map((font) => document.fonts.load(font)),
    );
  } catch {
    // Fall back to system fonts.
  }
}

function makeCanvas(width: number, height: number) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas is not available");
  ctx.textBaseline = "alphabetic";
  return { canvas, ctx };
}

function toBlob(canvas: HTMLCanvasElement): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("Could not create image"))), "image/png");
  });
}

function spacing(ctx: CanvasRenderingContext2D, px: number) {
  (ctx as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = `${px}px`;
}

function text(
  ctx: CanvasRenderingContext2D,
  value: string,
  x: number,
  y: number,
  font: string,
  color: string,
  align: CanvasTextAlign = "center",
  letterSpacing = 0,
) {
  ctx.font = font;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  spacing(ctx, letterSpacing);
  ctx.fillText(value, x, y);
  spacing(ctx, 0);
}

/** Largest font size, from start down to min, at which value fits maxWidth. */
function fitSize(
  ctx: CanvasRenderingContext2D,
  value: string,
  maxWidth: number,
  font: (size: number) => string,
  start: number,
  min: number,
) {
  let size = start;
  while (size > min) {
    ctx.font = font(size);
    if (ctx.measureText(value).width <= maxWidth) break;
    size -= 1;
  }
  return size;
}

function wrap(ctx: CanvasRenderingContext2D, value: string, maxWidth: number): string[] {
  const lines: string[] = [];
  for (const paragraph of value.split(/\n+/)) {
    let line = "";
    for (const word of paragraph.split(/\s+/).filter(Boolean)) {
      let piece = word;
      // Break words that are wider than the line on their own.
      while (ctx.measureText(piece).width > maxWidth && piece.length > 1) {
        let cut = piece.length - 1;
        while (cut > 1 && ctx.measureText(piece.slice(0, cut)).width > maxWidth) cut -= 1;
        if (line) lines.push(line);
        lines.push(piece.slice(0, cut));
        line = "";
        piece = piece.slice(cut);
      }
      const next = line ? `${line} ${piece}` : piece;
      if (ctx.measureText(next).width <= maxWidth) {
        line = next;
      } else {
        if (line) lines.push(line);
        line = piece;
      }
    }
    if (line) lines.push(line);
  }
  return lines;
}

function hash(value: string) {
  let h = 5381;
  for (let i = 0; i < value.length; i += 1) h = ((h << 5) + h + value.charCodeAt(i)) >>> 0;
  return h;
}

/** A stable ten-digit pass number for a username, e.g. 482-193-5521. */
export function passNumber(username: string) {
  const key = username.replace(/^@+/, "").toLowerCase();
  const a = String(hash(key) % 1000).padStart(3, "0");
  const b = String(hash(`${key}#`) % 1000).padStart(3, "0");
  const c = String(hash(`${key}##`) % 10000).padStart(4, "0");
  return `${a}-${b}-${c}`;
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Could not load image"));
    img.src = src;
  });
}

export async function renderCertificate(person: CardPerson): Promise<Blob> {
  const [art] = await Promise.all([loadImage(certificateArt.url), fontsReady()]);
  const { canvas, ctx } = makeCanvas(art.naturalWidth, art.naturalHeight);
  ctx.drawImage(art, 0, 0);

  const nameFont = (s: number) => `400 ${s}px ${CERT_NAME}`;
  const nameSize = fitSize(ctx, person.name, 560, nameFont, 170, 40);
  text(ctx, person.name, 704, 795 - (170 - nameSize) * 0.3, nameFont(nameSize), GOLD);

  const userFont = (s: number) => `400 ${s}px ${CERT_USER}`;
  const userSize = fitSize(ctx, person.username, 560, userFont, 33, 20);
  text(ctx, person.username, 707, 853, userFont(userSize), WHITE);
  return toBlob(canvas);
}

async function drawPassFront(
  person: CardPerson,
  variant: PassVariant,
  photoSrc: string | null,
): Promise<HTMLCanvasElement> {
  const [art] = await Promise.all([loadImage(PASS_ART[variant].front), fontsReady()]);
  const { canvas, ctx } = makeCanvas(art.naturalWidth, art.naturalHeight);
  ctx.drawImage(art, 0, 0);
  const ink = variant === "light" ? PURPLE : LAVENDER;

  if (photoSrc) {
    try {
      const photo = await loadImage(photoSrc);
      const px = 72;
      const py = 458;
      const pw = 356;
      const ph = 529;
      const scale = Math.max(pw / photo.naturalWidth, ph / photo.naturalHeight);
      const sw = pw / scale;
      const sh = ph / scale;
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(px, py, pw, ph, 36);
      ctx.clip();
      ctx.drawImage(
        photo,
        (photo.naturalWidth - sw) / 2,
        (photo.naturalHeight - sh) / 2,
        sw,
        sh,
        px,
        py,
        pw,
        ph,
      );
      ctx.restore();
    } catch {
      // Keep the empty photo slot.
    }
  }

  const passFont = (s: number) => `400 ${s}px ${PASS_TEXT}`;
  const name = person.name.toUpperCase();
  const nameSize = fitSize(ctx, name, 350, passFont, 48, 20);
  text(ctx, name, 506, 517, passFont(nameSize), ink, "left");
  const userSize = fitSize(ctx, person.username, 350, passFont, 49, 20);
  text(ctx, person.username, 509, 643, passFont(userSize), ink, "left");

  text(ctx, `No. ${passNumber(person.username)}`, 668, 1468, `400 24px ${MONO}`, WHITE);
  return canvas;
}

export async function renderPassFront(
  person: CardPerson,
  variant: PassVariant,
  photoSrc: string | null,
): Promise<Blob> {
  return toBlob(await drawPassFront(person, variant, photoSrc));
}

/** A looping animation of the pass turning from front to back and round again. */
export async function renderPassGif(
  person: CardPerson,
  variant: PassVariant,
  photoSrc: string | null,
): Promise<Blob> {
  const [front, back] = await Promise.all([
    drawPassFront(person, variant, photoSrc),
    loadImage(PASS_ART[variant].back),
  ]);
  const W = 360;
  const H = Math.round((W * front.height) / front.width);
  const { ctx } = makeCanvas(W, H);

  function frame(angle: number) {
    const c = Math.cos(angle);
    const face = c >= 0 ? front : back;
    const width = Math.max(2, Math.round(W * Math.abs(c)));
    const x = Math.round((W - width) / 2);
    ctx.fillStyle = NIGHT;
    ctx.fillRect(0, 0, W, H);
    ctx.drawImage(face, x, 0, width, H);
    ctx.fillStyle = `rgba(0, 0, 0, ${(1 - Math.abs(c)) * 0.5})`;
    ctx.fillRect(x, 0, width, H);
    return ctx.getImageData(0, 0, W, H).data;
  }

  // One palette from both faces keeps the colours steady through the turn.
  const frontPixels = frame(0);
  const backPixels = frame(Math.PI);
  const both = new Uint8ClampedArray(frontPixels.length + backPixels.length);
  both.set(frontPixels, 0);
  both.set(backPixels, frontPixels.length);
  const palette = quantize(both, 256);

  const TURN = 10;
  const gif = GIFEncoder();
  for (const half of [0, 1]) {
    for (let i = 0; i < TURN; i += 1) {
      const pixels = frame(Math.PI * (half + i / TURN));
      gif.writeFrame(applyPalette(pixels, palette), W, H, {
        palette,
        delay: i === 0 ? 1500 : 45,
      });
    }
  }
  gif.finish();
  return new Blob([gif.bytes().slice()], { type: "image/gif" });
}

export async function renderExperience(person: CardPerson, experience: string): Promise<Blob> {
  await fontsReady();
  const W = 1080;
  const H = 1350;
  const { canvas, ctx } = makeCanvas(W, H);
  ctx.fillStyle = NIGHT;
  ctx.fillRect(0, 0, W, H);
  for (const [gx, gy] of [
    [W / 2, -80],
    [W / 2, H + 80],
  ] as const) {
    const glow = ctx.createRadialGradient(gx, gy, 0, gx, gy, 760);
    glow.addColorStop(0, "rgba(98, 44, 170, 0.85)");
    glow.addColorStop(1, "rgba(98, 44, 170, 0)");
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, W, H);
  }
  ctx.strokeStyle = LAVENDER;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(40, 40, W - 80, H - 80, 28);
  ctx.stroke();
  const cx = W / 2;

  text(ctx, "MY EXPERIENCE", cx, 130, `400 24px ${MONO}`, LAVENDER, "center", 12);
  text(ctx, "The Missing Chapter", cx, 218, `400 68px ${DISPLAY}`, WHITE);
  ctx.fillStyle = GOLD;
  ctx.fillRect(cx - 150, 256, 300, 2);
  text(ctx, "\u201C", cx, 440, `400 200px ${DISPLAY}`, GOLD);

  const boxTop = 420;
  const boxHeight = 600;
  let size = 66;
  let lines: string[] = [];
  let lineHeight = 0;
  for (; size >= 26; size -= 2) {
    ctx.font = `italic 500 ${size}px ${SERIF}`;
    lines = wrap(ctx, experience, 840);
    lineHeight = Math.round(size * 1.28);
    if (lines.length * lineHeight <= boxHeight) break;
  }
  let y = boxTop + (boxHeight - lines.length * lineHeight) / 2 + size;
  ctx.fillStyle = WHITE;
  ctx.textAlign = "center";
  for (const line of lines) {
    ctx.fillText(line, cx, y);
    y += lineHeight;
  }

  const nameFont = (s: number) => `400 ${s}px ${DISPLAY}`;
  const signed = `\u2014 ${person.name}`;
  const nameSize = fitSize(ctx, signed, 840, nameFont, 46, 26);
  text(ctx, signed, cx, 1124, nameFont(nameSize), GOLD);
  text(ctx, person.username, cx, 1172, `400 28px ${MONO}`, LAVENDER);
  text(ctx, HASHTAGS, cx, 1262, `400 22px ${MONO}`, LAVENDER);
  return toBlob(canvas);
}

/** Shrinks a chosen photo so it can be kept between visits and drawn quickly. */
export async function shrinkPhoto(file: File, maxSide = 1000): Promise<string> {
  const url = URL.createObjectURL(file);
  try {
    const img = await loadImage(url);
    const scale = Math.min(1, maxSide / Math.max(img.naturalWidth, img.naturalHeight));
    const { canvas, ctx } = makeCanvas(
      Math.round(img.naturalWidth * scale),
      Math.round(img.naturalHeight * scale),
    );
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL("image/jpeg", 0.85);
  } finally {
    URL.revokeObjectURL(url);
  }
}
