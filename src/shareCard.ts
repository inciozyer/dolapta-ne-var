import type { Recipe } from './types';
import { formatAmount } from './utils';

/** Kart her zaman açık renklerle çizilir (karanlık modda da güzel görünsün diye). */
const LIGHT_TINTS: Record<string, string> = {
  'var(--tint-peach)': '#ffe3d3',
  'var(--tint-mint)': '#dff5e3',
  'var(--tint-butter)': '#fff2c2',
  'var(--tint-lilac)': '#ece4ff',
  'var(--tint-sky)': '#dff0ff',
  'var(--tint-rose)': '#ffe1e8',
};

const W = 1080;
const H = 1350;
const INK = '#2b2118';
const MUTED = '#8a7566';
const BRAND = '#ff6b4a';
const FONT = "'Nunito', ui-rounded, 'Segoe UI', system-ui, sans-serif";

function wrap(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let line = '';
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = w;
    } else line = test;
  }
  if (line) lines.push(line);
  return lines;
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function loadSvg(markup: string): Promise<HTMLImageElement> {
  const withNs = markup.includes('xmlns=') ? markup : markup.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"');
  const url = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(withNs)}`;
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = url;
  });
}

/**
 * Tarifi 1080×1350 (Instagram dikey) bir PNG karta çizer.
 * @param doodleSvg  Sayfadaki doodle'ın SVG işaretlemesi (outerHTML)
 */
export async function renderRecipeCard(recipe: Recipe, servings: number, doodleSvg: string, tint: string): Promise<Blob> {
  try {
    await document.fonts?.load(`900 40px Nunito`);
  } catch {
    /* yazı tipi yoksa sistem fontu */
  }
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d')!;

  // Zemin
  ctx.fillStyle = '#fff8f0';
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = LIGHT_TINTS[tint] ?? '#ffe3d3';
  roundRect(ctx, 40, 40, W - 80, 440, 56);
  ctx.fill();

  // Çizim
  try {
    const img = await loadSvg(doodleSvg);
    ctx.drawImage(img, W / 2 - 170, 70, 340, 340);
  } catch {
    /* çizim yüklenemezse boş bırak */
  }

  // Başlık
  let y = 560;
  ctx.fillStyle = INK;
  ctx.font = `900 64px ${FONT}`;
  for (const line of wrap(ctx, recipe.title, W - 160).slice(0, 2)) {
    ctx.fillText(line, 80, y);
    y += 74;
  }

  // Bilgi satırı
  ctx.font = `700 34px ${FONT}`;
  ctx.fillStyle = MUTED;
  ctx.fillText(`${recipe.prepTimeMinutes} dk  ·  ${recipe.difficulty}  ·  ${servings} kişilik`, 80, y + 4);
  y += 70;

  // Malzemeler (iki sütun)
  ctx.fillStyle = BRAND;
  ctx.font = `900 36px ${FONT}`;
  ctx.fillText('Malzemeler', 80, y);
  y += 52;
  const scale = servings / recipe.baseServings;
  ctx.font = `700 29px ${FONT}`;
  ctx.fillStyle = INK;
  const items = recipe.ingredients.map((i) => `${formatAmount(i.amount * scale)} ${i.unit} ${i.name}`);
  const maxRows = Math.min(Math.ceil(items.length / 2), 7);
  const colW = (W - 160) / 2;
  items.slice(0, maxRows * 2).forEach((text, idx) => {
    const col = idx < maxRows ? 0 : 1;
    const row = idx % maxRows;
    const x = 80 + col * colW;
    const ty = y + row * 44;
    ctx.fillStyle = BRAND;
    ctx.beginPath();
    ctx.arc(x + 8, ty - 9, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = INK;
    let t = text;
    while (ctx.measureText(t).width > colW - 40 && t.length > 4) t = `${t.slice(0, -2)}…`;
    ctx.fillText(t, x + 26, ty);
  });
  y += maxRows * 44 + 30;

  // Adımlar (sığdığı kadar)
  ctx.fillStyle = BRAND;
  ctx.font = `900 36px ${FONT}`;
  ctx.fillText('Hazırlanışı', 80, y);
  y += 50;
  ctx.font = `600 27px ${FONT}`;
  const bottom = H - 130;
  for (let i = 0; i < recipe.steps.length && y < bottom; i++) {
    const lines = wrap(ctx, recipe.steps[i].instruction, W - 220);
    ctx.fillStyle = BRAND;
    ctx.font = `900 27px ${FONT}`;
    ctx.fillText(`${i + 1}.`, 80, y);
    ctx.font = `600 27px ${FONT}`;
    ctx.fillStyle = INK;
    for (const line of lines) {
      if (y >= bottom) {
        ctx.fillText('…', 130, y);
        break;
      }
      ctx.fillText(line, 130, y);
      y += 36;
    }
    y += 10;
  }

  // Alt bilgi
  ctx.fillStyle = BRAND;
  roundRect(ctx, 40, H - 100, W - 80, 64, 32);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = `900 30px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.fillText('Dolapta Ne Var?', W / 2, H - 58);
  ctx.textAlign = 'left';

  return new Promise((resolve, reject) => canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('png'))), 'image/png'));
}

/** Görseli paylaşım menüsüyle gönderir; desteklenmiyorsa indirir. */
export async function shareOrDownload(blob: Blob, fileName: string, title: string): Promise<'shared' | 'downloaded'> {
  const file = new File([blob], fileName, { type: 'image/png' });
  if (navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file], title });
      return 'shared';
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') return 'shared';
    }
  }
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
  return 'downloaded';
}
