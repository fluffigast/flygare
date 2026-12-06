import { describe, expect, it } from "vitest";
import { mapLaunchToSite } from "../src/lib/map-launch";
import { hasPosition, sites } from "../src/data/sites";

const launch = (overrides: Record<string, unknown> = {}) => ({
  id: 7,
  slug: "test-plats",
  name: "Testplats",
  type: "Starter",
  position: { wgs84Lat: 63.41, wgs84Lon: 13.08, sweref99Lat: 7032700, sweref99Lon: 404300 },
  windDirMin: 180,
  windDirMax: 225,
  ...overrides,
});

describe("mapLaunchToSite", () => {
  it("behandlar alla CMS-positioner som overifierade", () => {
    expect(mapLaunchToSite(launch()).positionVerified).toBe(false);
  });

  it("använder CMS-fältet type för kategori", () => {
    const landing = mapLaunchToSite(launch({ type: "Landning" }));
    expect(landing.kind).toBe("landningsplats");
    expect(landing.category).toBe("Landningsplats");

    const takeoff = mapLaunchToSite(launch({ type: "Starter" }));
    expect(takeoff.kind).toBe("startplats");
    expect(takeoff.category).toBe("Startplats");
  });

  it("faller tillbaka till startplats när type saknas", () => {
    const site = mapLaunchToSite(launch({ type: undefined }));
    expect(site.kind).toBe("startplats");
  });

  it("markerar saknad position så att hasPosition blir falsk", () => {
    const missing = mapLaunchToSite(launch({ position: undefined }));
    expect(hasPosition(missing.overview.position.wgs84)).toBe(false);
    expect(hasPosition(missing.emergency.position.wgs84)).toBe(false);
  });

  it("räknar en halv koordinat som saknad i stället för att lägga platsen på 0° längd", () => {
    const half = mapLaunchToSite(launch({ position: { wgs84Lat: 63.41, wgs84Lon: null } }));
    expect(hasPosition(half.overview.position.wgs84)).toBe(false);
  });

  it("behåller en giltig position", () => {
    const site = mapLaunchToSite(launch());
    expect(hasPosition(site.overview.position.wgs84)).toBe(true);
    expect(site.emergency.position).toEqual(site.overview.position);
  });
});

describe("lokala startplatser", () => {
  it("har position på alla platser", () => {
    for (const site of sites) {
      expect(hasPosition(site.overview.position.wgs84), site.slug).toBe(true);
    }
  });

  it("markerar positionVerified bara där koordinaten har en källhänvisning", () => {
    const verified = sites.filter((site) => site.positionVerified);
    expect(verified.length).toBeGreaterThan(0);
    expect(verified.length).toBeLessThan(sites.length);
  });
});
