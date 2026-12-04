import { describe, expect, it } from "vitest";
import { doorSideCoordinateCm } from "./positionReference";

describe("door-side position reference", () => {
  it("measures from the right-hand door side in the front view", () => {
    expect(doorSideCoordinateCm(360)).toBe(0);
    expect(doorSideCoordinateCm(100.5)).toBe(259.5);
    expect(doorSideCoordinateCm(245)).toBe(115);
    expect(doorSideCoordinateCm(0)).toBe(360);
  });

  it("converts displayed input back to the unchanged model coordinate", () => {
    for (const centerCm of [15, 100.5, 180, 245, 345]) {
      expect(doorSideCoordinateCm(doorSideCoordinateCm(centerCm))).toBe(centerCm);
    }
  });
});
