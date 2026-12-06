/**
 * SMHI SNOW1gv1 Forecast API utility
 * Docs: https://opendata.smhi.se/metfcst/snow1gv1
 *
 * Fält i svaret (kontrollerat mot /api/smhi 2026-12-06): wind_speed,
 * wind_speed_of_gust, wind_from_direction, air_temperature,
 * precipitation_amount_mean, intervalParametersStartTime.
 */

export interface SMHIForecastData {
  createdTime: string;
  referenceTime: string;
  geometry: {
    type: string;
    coordinates: number[];
  };
  timeSeries: Array<{
    time: string;
    intervalParametersStartTime?: string;
    data: {
      air_temperature?: number;
      wind_speed?: number;
      wind_speed_of_gust?: number;
      wind_from_direction?: number;
      precipitation_amount_mean?: number;
      [key: string]: number | undefined;
    };
  }>;
}

export interface WeatherForecastItem {
  day: string;
  date: Date;
  windFromDeg: number | null;
  windMeanMs: { min: number; max: number } | null;
  gustMaxMs: number | null;
  temperatureC: number | null;
  precipitationMm: number | null;
}

export interface SMHIForecastMeta {
  issued: Date;
  gridPoint: { lat: number; lon: number } | null;
}

// Lokal tid, båda timmarna inräknade. Dygnsmedel med natten inräknad säger
// lite om flygbarheten.
export const FLIGHT_WINDOW_HOURS = { from: 9, to: 18 } as const;

const DAY_NAMES = ["Söndag", "Måndag", "Tisdag", "Onsdag", "Torsdag", "Fredag", "Lördag"];

const stockholmFormat = new Intl.DateTimeFormat("sv-SE", {
  timeZone: "Europe/Stockholm",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  hourCycle: "h23",
});

const stockholmDayAndHour = (date: Date): { dayKey: string; hour: number } => {
  const parts = stockholmFormat.formatToParts(date);
  const get = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((p) => p.type === type)?.value ?? "";
  return {
    dayKey: `${get("year")}-${get("month")}-${get("day")}`,
    hour: Number(get("hour")),
  };
};

export async function fetchSMHIForecast(
  latitude: number,
  longitude: number
): Promise<SMHIForecastData> {
  const url = `/api/smhi?lat=${latitude}&lon=${longitude}`;

  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Failed to fetch SMHI forecast: ${response.statusText}`);
  }

  return response.json();
}

export const forecastMeta = (data: SMHIForecastData): SMHIForecastMeta => {
  const [lon, lat] = data.geometry?.coordinates ?? [];
  return {
    issued: new Date(data.createdTime),
    gridPoint:
      typeof lat === "number" && typeof lon === "number" ? { lat, lon } : null,
  };
};

/**
 * Sammanfattar SMHI:s tidssteg per dag inom FLIGHT_WINDOW_HOURS: lägsta och
 * högsta medelvind, högsta byvind, huvudriktning (vektormedel av
 * "från"-riktningen), medeltemperatur och summerad nederbörd.
 */
export function transformSMHIData(
  data: SMHIForecastData,
  days: number = 3,
  now: Date = new Date()
): WeatherForecastItem[] {
  const todayKey = stockholmDayAndHour(now).dayKey;
  const byDay = new Map<string, SMHIForecastData["timeSeries"]>();

  for (const step of data.timeSeries) {
    const { dayKey, hour } = stockholmDayAndHour(new Date(step.time));
    if (dayKey < todayKey) continue;
    if (hour < FLIGHT_WINDOW_HOURS.from || hour > FLIGHT_WINDOW_HOURS.to) continue;
    const steps = byDay.get(dayKey) ?? [];
    steps.push(step);
    byDay.set(dayKey, steps);
  }

  return Array.from(byDay.keys())
    .sort()
    .slice(0, days)
    .map((dayKey) => {
      const steps = byDay.get(dayKey) ?? [];
      const values = (key: string) =>
        steps
          .map((s) => s.data[key])
          .filter((v): v is number => typeof v === "number" && Number.isFinite(v));

      const winds = values("wind_speed");
      const gusts = values("wind_speed_of_gust");
      const temps = values("air_temperature");
      const precip = values("precipitation_amount_mean");
      const dirs = values("wind_from_direction");

      const sin = dirs.reduce((sum, d) => sum + Math.sin((d * Math.PI) / 180), 0);
      const cos = dirs.reduce((sum, d) => sum + Math.cos((d * Math.PI) / 180), 0);
      const windFromDeg = dirs.length
        ? Math.round((((Math.atan2(sin, cos) * 180) / Math.PI) + 360) % 360)
        : null;

      const [year, month, day] = dayKey.split("-").map(Number);
      const date = new Date(year, month - 1, day, 12);

      return {
        day: dayKey === todayKey ? "I dag" : DAY_NAMES[new Date(Date.UTC(year, month - 1, day)).getUTCDay()],
        date,
        windFromDeg,
        windMeanMs: winds.length ? { min: Math.min(...winds), max: Math.max(...winds) } : null,
        gustMaxMs: gusts.length ? Math.max(...gusts) : null,
        temperatureC: temps.length
          ? Math.round(temps.reduce((a, b) => a + b, 0) / temps.length)
          : null,
        precipitationMm: precip.length
          ? Math.round(precip.reduce((a, b) => a + b, 0) * 10) / 10
          : null,
      };
    });
}
