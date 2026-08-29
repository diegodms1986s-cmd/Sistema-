import { describe, expect, it } from "vitest";
import { emptyState } from "./seed";
import { coverSize, isHeavyCover, isThumbnailCover, needsCoverShrink, shrinkStoredCovers } from "./images";

describe("capas leves", () => {
  it("reduz capa grande para no máximo 400px", () => {
    expect(coverSize(4000, 3000)).toEqual({ width: 400, height: 300 });
    expect(coverSize(300, 200)).toEqual({ width: 300, height: 200 });
  });

  it("marca capa pesada acima de 180kb", () => {
    expect(isHeavyCover(50_000)).toBe(false);
    expect(isHeavyCover(200_000)).toBe(true);
  });

  it("marca capa antiga grande para reduzir e não mexe na leve", async () => {
    expect(needsCoverShrink("")).toBe(false);
    expect(needsCoverShrink("x".repeat(300_000))).toBe(true);
    expect(needsCoverShrink("https://cdn.exemplo.com/capa-grande.jpg")).toBe(true);
    const thumb = `data:image/jpeg;base64,${"A".repeat(100)}`;
    expect(isThumbnailCover(thumb)).toBe(true);
    expect(needsCoverShrink(thumb)).toBe(false);
    const state = emptyState();
    state.products = [
      { id: "prd_1", name: "Dipirona", shelf: "farmacia", priceCents: 800, cover: "" },
    ];
    const result = await shrinkStoredCovers(state);
    expect(result.changed).toBe(0);
    expect(result.state.products[0].cover).toBe("");
  });
});
