import { describe, expect, it } from "vitest";
import { PROJECT_LIMIT } from "./plans";

describe("project limits", () => {
  it("allows three projects for guests and ten for free accounts", () => {
    expect(PROJECT_LIMIT.guest).toBe(3);
    expect(PROJECT_LIMIT.free).toBe(10);
  });
});
