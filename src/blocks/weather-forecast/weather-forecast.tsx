import React, { useEffect, useState } from "react";
import { format } from "date-fns";
import { sv } from "date-fns/locale";
import WeatherForecastItem from "./weather-forecast-item";
import {
  FLIGHT_WINDOW_HOURS,
  fetchSMHIForecast,
  forecastMeta,
  transformSMHIData,
  type SMHIForecastMeta,
  type WeatherForecastItem as WeatherItem,
} from "../../utils/smhi-api";
import { formatCoordNum } from "../../utils/coordinates";
import { WIND_THRESHOLD_LEGEND } from "../../utils/wind-direction";

export interface WeatherForecastProps {
  location?: string;
  position?: { lat: number; lon: number };
}

// Åreskutan coordinates
const ARESKUTAN_LAT = 63.4313938;
const ARESKUTAN_LON = 13.0932779;

const pad = (n: number) => String(n).padStart(2, "0");

const WeatherForecast: React.FC<WeatherForecastProps> = ({
  location = "Åreskutan",
  position,
}) => {
  const [forecastItems, setForecastItems] = useState<WeatherItem[]>([]);
  const [meta, setMeta] = useState<SMHIForecastMeta | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const lat = position?.lat ?? ARESKUTAN_LAT;
  const lon = position?.lon ?? ARESKUTAN_LON;

  useEffect(() => {
    let cancelled = false;
    const loadForecast = async () => {
      try {
        setLoading(true);
        setError(null);
        const data = await fetchSMHIForecast(lat, lon);
        if (cancelled) return;
        setForecastItems(transformSMHIData(data, 3));
        setMeta(forecastMeta(data));
      } catch (err) {
        if (cancelled) return;
        setError(
          err instanceof Error ? err.message : "Failed to load forecast"
        );
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    loadForecast();
    return () => { cancelled = true; };
  }, [lat, lon]);

  return (
    <section className="flex flex-col gap-4">
      {/* Header */}
      <div className="flex flex-col gap-3">
        <p className="section-index">Väder</p>
        <h2 className="font-serif font-bold text-2xl md:text-[32px] leading-none tracking-[-0.01em] text-[var(--ink-2)]">
          Väderprognos nära {location}
        </h2>
        {meta && !error && (
          <p className="font-mono text-xs leading-relaxed tabular-nums text-[var(--slate-3)]">
            SMHI punktprognos · utfärdad {format(meta.issued, "d MMMM 'kl.' HH:mm", { locale: sv })}
            {meta.gridPoint && (
              <> · gridpunkt {formatCoordNum(meta.gridPoint.lat)}° N, {formatCoordNum(meta.gridPoint.lon)}° Ö</>
            )}
            {" "}· kl. {pad(FLIGHT_WINDOW_HOURS.from)}–{pad(FLIGHT_WINDOW_HOURS.to)} lokal tid
          </p>
        )}
      </div>

      {/* Loading skeleton */}
      {loading && (
        <div className="flex flex-col md:flex-row gap-4 md:gap-5">
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className="flex-1 animate-pulse flex flex-col gap-3 p-5 md:p-6"
              style={{
                background: "#fafbfc",
                border: "1px solid var(--border, #e2e8f0)",
                minHeight: 236,
              }}
              aria-hidden="true"
            >
              <div className="h-5 w-24 rounded" style={{ background: "var(--border, #e2e8f0)" }} />
              <div className="h-8 w-32 rounded mt-2" style={{ background: "var(--border, #e2e8f0)" }} />
              <div className="h-4 w-40 rounded" style={{ background: "var(--border, #e2e8f0)" }} />
              <div className="mt-auto grid grid-cols-2 gap-4 pt-4" style={{ borderTop: "1px solid var(--border, #e2e8f0)" }}>
                <div className="h-4 w-full rounded" style={{ background: "var(--border, #e2e8f0)" }} />
                <div className="h-4 w-full rounded" style={{ background: "var(--border, #e2e8f0)" }} />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Ingen reservprognos vid fel: en påhittad prognos är farligare än ingen. */}
      {error && !loading && (
        <p className="text-base text-[var(--slate-3)]" role="status">
          Prognosen från SMHI kunde inte hämtas just nu.{" "}
          <a
            href="https://www.smhi.se/q/%C3%85re/2726586"
            target="_blank"
            rel="noopener noreferrer"
            className="underline underline-offset-2 text-[var(--ink-2)]"
          >
            Se prognosen för Åre på smhi.se
          </a>
        </p>
      )}

      {/* Forecast Items */}
      {!loading && !error && (
        <>
          <div className="flex flex-col md:flex-row gap-4 md:gap-5">
            {forecastItems.map((item, index) => (
              <div key={item.date.toISOString()} className="flex-1" data-reveal={String(Math.min(index + 1, 4))}>
                <WeatherForecastItem {...item} />
              </div>
            ))}
          </div>
          <p className="text-xs leading-relaxed text-[var(--slate-3)]">
            Vind vid marken enligt SMHI, inte på starthöjd. Pilen visar vart vinden blåser.
            Färgen följer det högsta av medelvind och byar: {WIND_THRESHOLD_LEGEND}.
          </p>
        </>
      )}
    </section>
  );
};

export default WeatherForecast;
