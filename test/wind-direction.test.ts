import { describe, expect, it } from "vitest";
import {
  WIND_THRESHOLDS_MS,
  compassAbbrevSv,
  compassFromEnglish,
  formatMs,
  isAllDirections,
  windDirectionCaption,
  windRangeShortSv,
  windThresholdColor,
} from "../src/utils/wind-direction";
import {
  coordinateClipboardText,
  mapAppUrl,
} from "../src/views/sites/sites-single/position-actions";

describe("väderstreck", () => {
  it("använder svenska förkortningar med Ö", () => {
    expect([0, 45, 90, 135, 180, 225, 270, 315].map(compassAbbrevSv)).toEqual([
      "N", "NÖ", "Ö", "SÖ", "S", "SV", "V", "NV",
    ]);
    expect(compassAbbrevSv(359)).toBe("N");
    expect(compassAbbrevSv(-90)).toBe("V");
  });

  it("översätter Skistars engelska väderstreck", () => {
    expect(compassFromEnglish("W")).toBe("V");
    expect(compassFromEnglish("NE")).toBe("NÖ");
    expect(compassFromEnglish("sw")).toBe("SV");
  });

  it("skriver Alla riktningar för 0–360°, inte Nord till nord", () => {
    expect(isAllDirections(0, 360)).toBe(true);
    expect(windDirectionCaption(0, 360)).toBe("Alla riktningar");
    expect(windRangeShortSv(0, 360)).toBe("alla riktningar");
  });

  it("beskriver ett vanligt fönster med båda ändarna", () => {
    expect(isAllDirections(180, 225)).toBe(false);
    expect(windDirectionCaption(180, 225)).toBe("Syd till sydväst");
    expect(windRangeShortSv(225, 270)).toBe("SV–V");
    expect(windRangeShortSv(315, 360)).toBe("NV–N");
  });
});

describe("vindstyrka", () => {
  it("formaterar med decimalkomma", () => {
    expect(formatMs(4.25)).toMatch(/^4,[23]$/);
    expect(formatMs(10)).toBe("10,0");
  });

  it("färgar efter de gemensamma trösklarna", () => {
    const ok = windThresholdColor(WIND_THRESHOLDS_MS.caution - 0.1);
    const caution = windThresholdColor(WIND_THRESHOLDS_MS.caution);
    const danger = windThresholdColor(WIND_THRESHOLDS_MS.danger);
    expect(new Set([ok, caution, danger]).size).toBe(3);
    expect(windThresholdColor(null)).not.toBe(ok);
  });
});

describe("positionsåtgärder", () => {
  const p = { lat: 63.4105, lon: 13.0837 };

  it("kopierar koordinater med punkt så att kartappar kan läsa dem", () => {
    expect(coordinateClipboardText(p)).toBe("63.4105, 13.0837");
  });

  it("väljer kartlänk efter plattform", () => {
    expect(mapAppUrl(p, "Hummeln", "Mozilla/5.0 (Linux; Android 14)")).toMatch(/^geo:63\.4105,13\.0837/);
    expect(mapAppUrl(p, "Hummeln", "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0)")).toMatch(/^https:\/\/maps\.apple\.com\/\?ll=63\.4105,13\.0837/);
    expect(mapAppUrl(p, "Hummeln", "Mozilla/5.0 (X11; Linux x86_64)")).toMatch(/^https:\/\/www\.openstreetmap\.org\/\?mlat=63\.4105&mlon=13\.0837/);
  });
});
