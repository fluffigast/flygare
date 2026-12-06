import { afterEach, describe, expect, it, vi } from "vitest";
import { competitions } from "../src/data/competitions";
import { pages } from "../src/data/pages";
import { navigation } from "../src/data/navigation";

const loadCms = async () => {
  vi.stubEnv("VITE_PAYLOAD_URL", "https://cms.test");
  vi.resetModules();
  return import("../src/lib/cms");
};

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe("tävlingsdata", () => {
  it("varje lokal tävling har en unik URL-säker slug", () => {
    const slugs = competitions.map((c) => c.slug);
    for (const slug of slugs) expect(slug).toMatch(/^[a-z0-9-]+$/);
    expect(new Set(slugs).size).toBe(slugs.length);
  });

  it("varje länk under /tavlingar i navigationen har en tävling eller en sida", () => {
    const section = navigation.sections.find((s) => s.path === "/tavlingar");
    expect(section?.children.length).toBeGreaterThan(0);
    for (const child of section!.children) {
      const slug = child.path.replace("/tavlingar/", "");
      const exists = competitions.some((c) => c.slug === slug) || pages.some((p) => p.slug === slug);
      expect(exists, child.path).toBe(true);
    }
  });
});

describe("tävlingar från CMS med lokal fallback", () => {
  it("använder lokala tävlingar (med slug) när CMS-anropet kastar", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("offline")));
    const { fetchCollection, fetchWithFallback } = await loadCms();
    const result = await fetchWithFallback(() => fetchCollection<{ slug?: string }>("competitions"), [...competitions]);
    expect(result.length).toBe(competitions.length);
    expect(result.every((c) => typeof c.slug === "string" && c.slug.length > 0)).toBe(true);
  });

  it("renderar tom lista när ett nåbart CMS svarar med tom collection", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(new Response(JSON.stringify({ docs: [], totalDocs: 0 }), { status: 200 })),
    );
    const { fetchCollection, fetchWithFallback } = await loadCms();
    const result = await fetchWithFallback(() => fetchCollection("competitions"), [...competitions]);
    expect(result).toEqual([]);
  });
});
