import type { AppState } from "../types";

export const COVER_MAX_EDGE = 400;
export const COVER_QUALITY = 0.72;
export const COVER_MAX_BYTES = 180_000;

export function coverSize(width: number, height: number, maxEdge = COVER_MAX_EDGE) {
  const edge = Math.max(width, height, 1);
  if (edge <= maxEdge) return { width, height };
  const scale = maxEdge / edge;
  return {
    width: Math.max(1, Math.round(width * scale)),
    height: Math.max(1, Math.round(height * scale)),
  };
}

export function isHeavyCover(bytes: number): boolean {
  return bytes > COVER_MAX_BYTES;
}

export function coverPayloadBytes(cover: string): number {
  if (!cover.startsWith("data:")) return cover.length;
  const comma = cover.indexOf(",");
  const base64 = comma >= 0 ? cover.slice(comma + 1) : cover;
  return Math.ceil((base64.length * 3) / 4);
}

export function isThumbnailCover(cover: string): boolean {
  return cover.startsWith("data:image/jpeg") && coverPayloadBytes(cover) <= COVER_MAX_BYTES;
}

export function needsCoverShrink(cover: string): boolean {
  if (!cover || isThumbnailCover(cover)) return false;
  if (/^https?:\/\//i.test(cover)) return true;
  return isHeavyCover(coverPayloadBytes(cover)) || cover.length > 240_000;
}

function canvasToCover(canvas: HTMLCanvasElement): string {
  const dataUrl = canvas.toDataURL("image/jpeg", COVER_QUALITY);
  if (isHeavyCover(coverPayloadBytes(dataUrl))) {
    const tighter = canvas.toDataURL("image/jpeg", 0.55);
    if (isHeavyCover(coverPayloadBytes(tighter))) {
      throw new Error("Essa foto ainda ficou pesada. Tente outra capa.");
    }
    return tighter;
  }
  return dataUrl;
}

async function drawFileToCanvas(file: File): Promise<HTMLCanvasElement> {
  if (typeof createImageBitmap === "function") {
    const bitmap = await createImageBitmap(file);
    const size = coverSize(bitmap.width, bitmap.height);
    const canvas = document.createElement("canvas");
    canvas.width = size.width;
    canvas.height = size.height;
    const context = canvas.getContext("2d");
    if (!context) {
      bitmap.close();
      throw new Error("Não consegui reduzir a capa.");
    }
    context.drawImage(bitmap, 0, 0, size.width, size.height);
    bitmap.close();
    return canvas;
  }
  const url = URL.createObjectURL(file);
  try {
    const image = await loadImage(url);
    const size = coverSize(image.naturalWidth || image.width, image.naturalHeight || image.height);
    const canvas = document.createElement("canvas");
    canvas.width = size.width;
    canvas.height = size.height;
    const context = canvas.getContext("2d");
    if (!context) throw new Error("Não consegui reduzir a capa.");
    context.drawImage(image, 0, 0, size.width, size.height);
    return canvas;
  } finally {
    URL.revokeObjectURL(url);
  }
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("Não consegui abrir essa foto."));
    image.src = src;
  });
}

export async function compressCover(file: File): Promise<string> {
  return canvasToCover(await drawFileToCanvas(file));
}

export async function compressCoverFromSrc(src: string): Promise<string> {
  const response = await fetch(src);
  const blob = await response.blob();
  const file = new File([blob], "capa.jpg", { type: blob.type || "image/jpeg" });
  return compressCover(file);
}

export async function shrinkStoredCovers(state: AppState): Promise<{ state: AppState; changed: number }> {
  const products = state.products ?? [];
  if (products.length === 0) return { state, changed: 0 };
  let changed = 0;
  const next = await Promise.all(
    products.map(async (product) => {
      if (!needsCoverShrink(product.cover)) return product;
      try {
        const cover = await compressCoverFromSrc(product.cover);
        if (cover === product.cover) return product;
        changed += 1;
        return { ...product, cover };
      } catch {
        return product;
      }
    }),
  );
  return changed ? { state: { ...state, products: next }, changed } : { state, changed: 0 };
}
