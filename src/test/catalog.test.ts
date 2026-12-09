import { describe, expect, it } from "vitest";
import { cartTotal, priceCart } from "@/lib/catalog";

describe("vizitka pricing", () => {
  it("laminated costs 800 so'm each", () => {
    expect(cartTotal(priceCart([{ id: "vizitka-lam", qty: 100 }]))).toBe(80000);
  });
  it("non-laminated costs 600 so'm each below 300", () => {
    expect(cartTotal(priceCart([{ id: "vizitka-nolam", qty: 100 }]))).toBe(60000);
  });
  it("combines lines and ignores unknown or non-positive items", () => {
    const lines = priceCart([
      { id: "vizitka-lam", qty: 10 },
      { id: "vizitka-nolam", qty: 20 },
      { id: "taklifnoma", qty: 5 },
      { id: "vizitka-lam", qty: 0 },
    ]);
    expect(cartTotal(lines)).toBe(20000);
  });
});
