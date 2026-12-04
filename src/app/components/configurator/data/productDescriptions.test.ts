import { describe, expect, it } from "vitest";
import { productDescriptions } from "./productDescriptions";
import { products } from "./products";

describe("configurator product descriptions", () => {
  it("provides a description in every language for each product", () => {
    expect(Object.keys(productDescriptions).sort()).toEqual(products.map((product) => product.id).sort());
    Object.values(productDescriptions).forEach((translations) => {
      expect(translations).toHaveLength(3);
      translations.forEach((description) => expect(description.trim().length).toBeGreaterThan(20));
    });
  });

  it("explains the key fryer, sink and hood restrictions", () => {
    expect(productDescriptions.fryer[0]).toContain("38 cm");
    expect(productDescriptions.fryer[0]).toContain("Spüle");
    expect(productDescriptions["double-fryer"][0]).toContain("erforderliche Dunstabzug");
    expect(productDescriptions["wall-cabinet"][0]).toContain("nie mit einem Dunstabzug");
  });
});
