import { describe, expect, it } from "vitest";
import { sites } from "../src/data/sites";

// SWEREF 99 TM (EPSG:3006): GRS80, central meridian 15°E, k0 0.9996, FE 500 000, FN 0.
// Lantmäteriets Gauss–Krüger-formler. Kontrollerad mot PROJ 9.8.1 EPSG:3006
// (avvikelse < 1 mm för Stockholm 59.3293/18.0686 och alla platser i sites.ts).
const toSweref99Tm = (lat: number, lon: number): { north: number; east: number } => {
  const a = 6378137;
  const f = 1 / 298.257222101;
  const k0 = 0.9996;
  const e2 = f * (2 - f);
  const n = f / (2 - f);
  const aRoof = (a / (1 + n)) * (1 + n ** 2 / 4 + n ** 4 / 64);
  const A = e2;
  const B = (5 * e2 ** 2 - e2 ** 3) / 6;
  const C = (104 * e2 ** 3 - 45 * e2 ** 4) / 120;
  const D = (1237 * e2 ** 4) / 1260;
  const b1 = n / 2 - (2 * n ** 2) / 3 + (5 * n ** 3) / 16 + (41 * n ** 4) / 180;
  const b2 = (13 * n ** 2) / 48 - (3 * n ** 3) / 5 + (557 * n ** 4) / 1440;
  const b3 = (61 * n ** 3) / 240 - (103 * n ** 4) / 140;
  const b4 = (49561 * n ** 4) / 161280;
  const phi = (lat * Math.PI) / 180;
  const dLambda = ((lon - 15) * Math.PI) / 180;
  const s = Math.sin(phi);
  const phiStar = phi - s * Math.cos(phi) * (A + B * s ** 2 + C * s ** 4 + D * s ** 6);
  const xi = Math.atan(Math.tan(phiStar) / Math.cos(dLambda));
  const eta = Math.atanh(Math.cos(phiStar) * Math.sin(dLambda));
  const series = (trig: (x: number) => number, hyp: (x: number) => number, base: number) =>
    base +
    [b1, b2, b3, b4].reduce((sum, b, i) => sum + b * trig(2 * (i + 1) * xi) * hyp(2 * (i + 1) * eta), 0);
  return {
    north: k0 * aRoof * series(Math.sin, Math.cosh, xi),
    east: k0 * aRoof * series(Math.cos, Math.sinh, eta) + 500000,
  };
};

describe("toSweref99Tm", () => {
  it("matches PROJ EPSG:3006 for a reference point", () => {
    const { north, east } = toSweref99Tm(59.3293, 18.0686);
    expect(north).toBeCloseTo(6580743.008, 2);
    expect(east).toBeCloseTo(674571.866, 2);
  });
});

describe("sites SWEREF 99 TM", () => {
  const positions = sites.flatMap((site) => [
    { label: `${site.slug} översikt`, position: site.overview.position },
    { label: `${site.slug} nödinformation`, position: site.emergency.position },
  ]);

  it.each(positions)("$label agrees with its WGS84 position", ({ position }) => {
    const { north, east } = toSweref99Tm(position.wgs84.lat, position.wgs84.lon);
    expect(Math.abs(position.sweref99.lat - north)).toBeLessThan(2);
    expect(Math.abs(position.sweref99.lon - east)).toBeLessThan(2);
  });
});
