import { describe, expect, test } from "bun:test";

import { metalForHour } from "./maqamy-watch";

describe("watch metal by hour", () => {
  test("7 to 13 is white gold", () => {
    for (const h of [7, 10, 13]) expect(metalForHour(h)).toBe("white");
  });
  test("14 to 22 is rose gold", () => {
    for (const h of [14, 18, 22]) expect(metalForHour(h)).toBe("rose");
  });
  test("the rest is yellow gold", () => {
    for (const h of [23, 0, 3, 6]) expect(metalForHour(h)).toBe("yellow");
  });
});
