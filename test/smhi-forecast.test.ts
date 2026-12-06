import { afterEach, describe, expect, it, vi } from "vitest";
import fixture from "./fixtures/smhi-snow1g-are.json";
import {
  FLIGHT_WINDOW_HOURS,
  fetchSMHIForecast,
  forecastMeta,
  transformSMHIData,
  type SMHIForecastData,
} from "../src/utils/smhi-api";

// Fixturen är ett verkligt svar från /api/smhi (api/smhi/index.js körd i Node
// 2026-12-06), nedbantat till de fält som används.
const data = fixture as SMHIForecastData;

const stockholm = new Intl.DateTimeFormat("sv-SE", {
  timeZone: "Europe/Stockholm",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  hourCycle: "h23",
});

const localDayAndHour = (iso: string) => {
  const parts = Object.fromEntries(
    stockholm.formatToParts(new Date(iso)).map((p) => [p.type, p.value])
  );
  return { day: `${parts.year}-${parts.month}-${parts.day}`, hour: Number(parts.hour) };
};

const stepsInWindow = (day: string) =>
  data.timeSeries.filter((step) => {
    const local = localDayAndHour(step.time);
    return (
      local.day === day &&
      local.hour >= FLIGHT_WINDOW_HOURS.from &&
      local.hour <= FLIGHT_WINDOW_HOURS.to
    );
  });

const now = new Date(data.timeSeries[0].time);

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("fetchSMHIForecast", () => {
  it("skickar platsens koordinat utan att avrunda till 0,1°", async () => {
    const fetchMock = vi.fn(async () => new Response(JSON.stringify(data), { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);

    const result = await fetchSMHIForecast(63.4105, 13.0837);

    expect(fetchMock).toHaveBeenCalledWith("/api/smhi?lat=63.4105&lon=13.0837");
    expect(result.timeSeries.length).toBe(data.timeSeries.length);
  });

  it("kastar vid felstatus så att vyn visar felmeddelande i stället för en påhittad prognos", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => new Response("", { status: 502 })));
    await expect(fetchSMHIForecast(63.4, 13.1)).rejects.toThrow();
  });
});

describe("transformSMHIData", () => {
  const items = transformSMHIData(data, 3, now);

  it("ger högst tre dagar, i datumordning", () => {
    expect(items.length).toBeGreaterThan(0);
    expect(items.length).toBeLessThanOrEqual(3);
    const times = items.map((item) => item.date.getTime());
    expect([...times].sort((a, b) => a - b)).toEqual(times);
  });

  it("använder SMHI:s egna medelvind- och byvärden inom flygfönstret", () => {
    for (const item of items) {
      const day = `${item.date.getFullYear()}-${String(item.date.getMonth() + 1).padStart(2, "0")}-${String(item.date.getDate()).padStart(2, "0")}`;
      const steps = stepsInWindow(day);
      expect(steps.length).toBeGreaterThan(0);

      const winds = steps.map((s) => s.data.wind_speed).filter((v): v is number => v != null);
      const gusts = steps.map((s) => s.data.wind_speed_of_gust).filter((v): v is number => v != null);

      expect(item.windMeanMs).toEqual({ min: Math.min(...winds), max: Math.max(...winds) });
      expect(item.gustMaxMs).toBe(Math.max(...gusts));
    }
  });

  it("räknar inte fram ett spann som medel×1,3", () => {
    for (const item of items) {
      if (!item.windMeanMs) continue;
      const winds = data.timeSeries.map((s) => s.data.wind_speed);
      expect(winds).toContain(item.windMeanMs.max);
    }
  });

  it("anger huvudriktningen som en grad mellan 0 och 359", () => {
    for (const item of items) {
      expect(item.windFromDeg).not.toBeNull();
      expect(item.windFromDeg!).toBeGreaterThanOrEqual(0);
      expect(item.windFromDeg!).toBeLessThan(360);
    }
  });
});

describe("forecastMeta", () => {
  it("läser utfärdandetid och gridpunkt ur svaret", () => {
    const meta = forecastMeta(data);
    expect(meta.issued.toISOString().slice(0, 16)).toBe(data.createdTime.slice(0, 16));
    expect(meta.gridPoint).toEqual({
      lat: data.geometry.coordinates[1],
      lon: data.geometry.coordinates[0],
    });
  });
});
