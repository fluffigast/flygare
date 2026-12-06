import { describe, expect, it } from "vitest";
import { news } from "./news";

describe("fallback news", () => {
  it("is sorted newest first, like the CMS query (&sort=-date)", () => {
    const dates = news.map((n) => n.publishedAt);
    expect(dates.length).toBeGreaterThan(1);
    expect(dates).toEqual([...dates].sort().reverse());
  });
});
