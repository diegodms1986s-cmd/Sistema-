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

function dataUrlBytes(dataUrl: string): number {
  const comma = dataUrl.indexOf(",");
  const base64 = comma >= 0 ? dataUrl.slice(comma + 1) : dataUrl;
  return Math.ceil((base64.length * 3) / 4);
}

export async function compressCover(file: File): Promise<string> {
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
  const dataUrl = canvas.toDataURL("image/jpeg", COVER_QUALITY);
  if (isHeavyCover(dataUrlBytes(dataUrl))) {
    const tighter = canvas.toDataURL("image/jpeg", 0.55);
    if (isHeavyCover(dataUrlBytes(tighter))) {
      throw new Error("Essa foto ainda ficou pesada. Tente outra capa.");
    }
    return tighter;
  }
  return dataUrl;
}
