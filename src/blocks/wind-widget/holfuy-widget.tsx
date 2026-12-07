import React, { useEffect, useState } from "react";
import {
  WIND_THRESHOLD_LEGEND,
  compassAbbrevSv,
  formatMs,
  windThresholdColor,
} from "../../utils/wind-direction";

type HolfuyReading = {
  stationName: string;
  stationId: number;
  windKmh?: number;
  gustKmh?: number;
  directionDeg?: number;
  temperatureC?: number;
  measuredAt?: string;
  age?: string;
  url: string;
};

const STATIONS: Array<{ id: number; label: string; url: string }> = [
  {
    // Holfuy-station 302 heter "Åreskutan" (215 är Skäret NO).
    id: 302,
    label: "Åreskutan",
    url: "https://holfuy.com/en/weather/302",
  },
  {
    id: 1230,
    label: "Draklanda",
    url: "https://holfuy.com/en/weather/1230",
  },
];

// Konvertera km/h → m/s
const toMs = (kmh?: number): number | undefined =>
  kmh == null ? undefined : kmh / 3.6;

const compass = (deg?: number): string =>
  deg == null ? "" : compassAbbrevSv(deg);

/**
 * Live vind-widget som läser från Holfuy (via deras public JSON-endpoint).
 * Cachar 10 minuter via localStorage. Vid fel visas senast kända värden
 * och en tyst "Live-data otillgänglig"-rad, aldrig tom ruta.
 */
type Props = {
  /** Visa ingenting (inte heller wrap) när ingen station har data, t.ex. på startsidan. */
  hideWhenUnavailable?: boolean;
  /** Omslag som bara renderas när widgeten visas, t.ex. sektionsrubrik. */
  wrap?: (content: React.ReactNode) => React.ReactNode;
};

const HolfuyWidget: React.FC<Props> = ({ hideWhenUnavailable = false, wrap = (c) => c }) => {
  const [readings, setReadings] = useState<HolfuyReading[]>([]);
  const [loading, setLoading] = useState(true);
  const [stale, setStale] = useState(false);

  useEffect(() => {
    let cancelled = false;

    const cacheKey = "flygare-holfuy-v1";
    const CACHE_MS = 10 * 60 * 1000;

    const loadFromCache = (): HolfuyReading[] | null => {
      try {
        const raw = window.localStorage.getItem(cacheKey);
        if (!raw) return null;
        const parsed = JSON.parse(raw) as { at: number; data: HolfuyReading[] };
        if (Date.now() - parsed.at > CACHE_MS * 6) return null;
        return parsed.data;
      } catch {
        return null;
      }
    };

    const saveCache = (data: HolfuyReading[]) => {
      try {
        window.localStorage.setItem(cacheKey, JSON.stringify({ at: Date.now(), data }));
      } catch {
        /* ignore */
      }
    };

    const fetchStation = async (station: typeof STATIONS[number]): Promise<HolfuyReading> => {
      const url = `https://api.holfuy.com/live/?s=${station.id}&pw=anon&m=JSON&tu=KMH&su=C`;
      try {
        const res = await fetch(url, { signal: AbortSignal.timeout(6000) });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const json = await res.json();
        return {
          stationId: station.id,
          stationName: station.label,
          windKmh: json?.wind?.speed,
          gustKmh: json?.wind?.gust,
          directionDeg: json?.wind?.direction,
          temperatureC: json?.temperature,
          measuredAt: json?.dateTime,
          url: station.url,
        };
      } catch {
        return {
          stationId: station.id,
          stationName: station.label,
          url: station.url,
        };
      }
    };

    const cached = loadFromCache();
    if (cached) {
      setReadings(cached);
      setLoading(false);
    }

    (async () => {
      const results = await Promise.all(STATIONS.map(fetchStation));
      if (cancelled) return;
      const anySuccess = results.some((r) => r.windKmh != null);
      if (anySuccess) {
        setReadings(results);
        saveCache(results);
        setStale(false);
      } else {
        setStale(true);
        if (!cached) setReadings(results);
      }
      setLoading(false);
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  const hasData = readings.some((r) => r.windKmh != null);
  if (hideWhenUnavailable && !hasData) return null;

  if (loading && readings.length === 0) {
    return wrap(
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {[0, 1].map((i) => (
          <div
            key={i}
            className="animate-pulse p-5"
            style={{
              background: "#fafbfc",
              border: "1px solid var(--border, #e2e8f0)",
              minHeight: 140,
            }}
            aria-hidden="true"
          >
            <div className="h-4 w-24 mb-3" style={{ background: "var(--border, #e2e8f0)" }} />
            <div className="h-8 w-32 mb-2" style={{ background: "var(--border, #e2e8f0)" }} />
            <div className="h-3 w-full" style={{ background: "var(--border, #e2e8f0)" }} />
          </div>
        ))}
      </div>
    );
  }

  return wrap(
    <div className="flex flex-col gap-3">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {readings.map((r) => {
          const ms = toMs(r.windKmh);
          const gustMs = toMs(r.gustKmh);
          const color = ms == null ? windThresholdColor(null) : windThresholdColor(Math.max(ms, gustMs ?? 0));
          return (
            <a
              key={r.stationId}
              href={r.url}
              target="_blank"
              rel="noopener noreferrer"
              className="group relative flex flex-col gap-4 p-5 md:p-6 bg-white border border-[var(--border,#e2e8f0)] transition-colors duration-300 hover:border-[var(--accent,#3774a3)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent,#3774a3)] focus-visible:ring-offset-2"
              style={{ color: "inherit", textDecoration: "none" }}
            >
              <div className="flex items-center justify-between gap-3">
                <p className="inline-flex items-center gap-2 text-sm" style={{ color: "var(--slate-3, #45556c)" }}>
                  <span
                    className={`inline-block w-1.5 h-1.5 rounded-full shrink-0 ${ms != null ? "motion-safe:animate-pulse" : ""}`}
                    style={{ background: color }}
                    aria-hidden="true"
                  />
                  {r.stationName}
                </p>
                <span className="text-sm transition-colors group-hover:text-[var(--accent,#3774a3)]" style={{ color: "var(--slate-3, #45556c)" }}>
                  Holfuy ↗
                </span>
              </div>
              {ms != null ? (
                <>
                  <div className="flex items-center justify-between gap-4">
                    <p
                      className="data-num text-5xl md:text-[56px] leading-none"
                      style={{ color }}
                      aria-label={`Vindstyrka ${formatMs(ms)} meter per sekund${r.directionDeg != null ? `, från ${compass(r.directionDeg)}` : ""}`}
                    >
                      {formatMs(ms)}
                      <span className="font-mono text-sm tracking-normal ml-1.5" style={{ color: "var(--slate-3, #45556c)" }}> m/s</span>
                    </p>
                    {r.directionDeg != null && (
                      <span className="flex flex-col items-center gap-1 shrink-0">
                        <svg width="56" height="56" viewBox="0 0 56 56" aria-hidden="true" className="text-[var(--ink-2,#0f172b)]">
                          <circle cx="28" cy="28" r="26" fill="none" stroke="currentColor" strokeOpacity="0.25" />
                          {Array.from({ length: 12 }).map((_, i) => (
                            <line
                              key={i}
                              x1="28"
                              y1="2"
                              x2="28"
                              y2={i % 3 === 0 ? 8 : 5}
                              stroke="currentColor"
                              strokeOpacity={i % 3 === 0 ? 0.8 : 0.35}
                              transform={`rotate(${i * 30} 28 28)`}
                            />
                          ))}
                          <g
                            className="transition-transform duration-700 ease-[var(--ease-out)] motion-reduce:transition-none"
                            style={{ transform: `rotate(${r.directionDeg}deg)`, transformOrigin: "28px 28px" }}
                          >
                            <line x1="28" y1="13" x2="28" y2="40" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
                            <path d="M23 36 L28 43 L33 36 Z" fill="var(--accent, #3774a3)" />
                          </g>
                          <circle cx="28" cy="28" r="2" fill="currentColor" />
                        </svg>
                        <span className="font-mono text-xs" style={{ color: "var(--ink-2, #0f172b)" }}>
                          från {compass(r.directionDeg)}
                        </span>
                      </span>
                    )}
                  </div>
                  <div aria-hidden="true" className="flex flex-col gap-1">
                    <div className="relative h-1.5">
                      <div className="absolute inset-y-0 left-0 w-[45%] bg-[var(--signal-ok,#16a34a)] opacity-25" />
                      <div className="absolute inset-y-0 left-[45%] w-[30%] bg-[var(--signal-safety,#b45309)] opacity-25" />
                      <div className="absolute inset-y-0 left-[75%] right-0 bg-[var(--signal-danger,#dc2626)] opacity-25" />
                      <div
                        className="absolute -top-1 -bottom-1 w-0.5"
                        style={{ left: `calc(${Math.min(ms, 20) * 5}% - 1px)`, background: color }}
                      />
                    </div>
                    <div className="relative h-3 font-mono text-[10px] tabular-nums" style={{ color: "var(--slate-3, #45556c)" }}>
                      <span className="absolute left-0">0</span>
                      <span className="absolute left-[45%] -translate-x-1/2">9</span>
                      <span className="absolute left-[75%] -translate-x-1/2">15</span>
                      <span className="absolute right-0">20</span>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-x-5 gap-y-1 pt-3 border-t border-[var(--border,#e2e8f0)] font-mono text-sm tabular-nums" style={{ color: "var(--slate-3, #45556c)" }}>
                    {gustMs != null && gustMs > (ms ?? 0) + 0.3 && (
                      <span>byar {formatMs(gustMs)} m/s</span>
                    )}
                    {r.temperatureC != null && (
                      <span>{formatMs(r.temperatureC)} °C</span>
                    )}
                  </div>
                </>
              ) : (
                <p className="text-sm" style={{ color: "var(--slate-3, #45556c)" }}>
                  Live-data otillgänglig — öppna Holfuy direkt.
                </p>
              )}
            </a>
          );
        })}
      </div>
      {readings.some((r) => r.windKmh != null) && (
        <p className="text-xs" style={{ color: "var(--slate-3, #45556c)" }}>
          Pilen visar vart vinden blåser. Färgen följer det högsta av medelvind och byar: {WIND_THRESHOLD_LEGEND}.
        </p>
      )}
      {stale && readings.some((r) => r.windKmh != null) && (
        <p className="text-xs" style={{ color: "var(--slate, #62748e)" }} role="status">
          Live-anrop misslyckades — visar cachad data.
        </p>
      )}
    </div>
  );
};

export default HolfuyWidget;
