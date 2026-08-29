import { describe, expect, it } from "vitest";
import { coverSize, isHeavyCover } from "./images";

describe("capas leves", () => {
  it("reduz capa grande para no máximo 400px", () => {
    expect(coverSize(4000, 3000)).toEqual({ width: 400, height: 300 });
    expect(coverSize(300, 200)).toEqual({ width: 300, height: 200 });
  });

  it("marca capa pesada acima de 180kb", () => {
    expect(isHeavyCover(50_000)).toBe(false);
    expect(isHeavyCover(200_000)).toBe(true);
  });
});
