import React from "react";
import { format } from "date-fns";
import { sv } from "date-fns/locale";
import type { WeatherForecastItem as WeatherForecastItemProps } from "../../utils/smhi-api";
import {
  compassAbbrevSv,
  windThresholdColor,
} from "../../utils/wind-direction";

const formatRange = ({ min, max }: { min: number; max: number }): string => {
  const low = Math.round(min);
  const high = Math.round(max);
  return low === high ? `${low}` : `${low}–${high}`;
};

const WeatherForecastItem: React.FC<WeatherForecastItemProps> = ({
  day,
  date,
  windFromDeg,
  windMeanMs,
  gustMaxMs,
  temperatureC,
  precipitationMm,
}) => {
  const strongest = Math.max(windMeanMs?.max ?? 0, gustMaxMs ?? 0);
  const color = windMeanMs || gustMaxMs != null ? windThresholdColor(strongest) : windThresholdColor(null);
  const fromLabel = windFromDeg != null ? `från ${compassAbbrevSv(windFromDeg)}` : null;

  return (
    <div className="group relative flex flex-col gap-5 w-full p-5 md:p-6 h-full bg-white border border-[var(--border,#e2e8f0)]">
      <span className="absolute inset-x-0 top-0 h-[3px] opacity-70" style={{ background: color }} aria-hidden="true" />
      {/* Day + Date */}
      <div className="flex items-baseline justify-between gap-3">
        <h3 className="font-serif font-bold text-2xl md:text-[32px] leading-none tracking-[-0.01em]" style={{ color: "var(--ink-2, #0f172b)" }}>
          {day}
        </h3>
        <p className="font-mono text-xs uppercase tracking-[0.1em] tabular-nums" style={{ color: "var(--slate-3, #45556c)" }}>
          {format(date, "d MMMM", { locale: sv })}
        </p>
      </div>

      {/* Primary: wind strength with threshold color, direction dial */}
      <div className="flex items-center justify-between gap-4">
        <div className="flex flex-col gap-1.5 min-w-0">
          <p className="font-mono text-[11px] uppercase tracking-[0.14em]" style={{ color: "var(--slate-3, #45556c)" }}>
            Medelvind
          </p>
          <p className="data-num text-3xl md:text-[34px] leading-none" style={{ color }}>
            {windMeanMs ? formatRange(windMeanMs) : "—"}
            <span className="font-mono text-sm tracking-normal ml-1.5" style={{ color: "var(--slate-3, #45556c)" }}>m/s</span>
          </p>
          <p className="text-base" style={{ color: "var(--slate-3, #45556c)" }}>
            {gustMaxMs != null ? <>Byar upp till <span className="data-num" style={{ color }}>{Math.round(gustMaxMs)} m/s</span></> : "Byar saknas i prognosen"}
          </p>
        </div>
        {windFromDeg != null && (
          <span className="flex flex-col items-center gap-1 shrink-0">
            <svg width="52" height="52" viewBox="0 0 56 56" className="text-[var(--ink-2,#0f172b)]" aria-hidden="true">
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
              {/* windFromDeg är "från"-riktning; pilen pekar dit vinden blåser, samma konvention som WindDirectionCompass. */}
              <g transform={`rotate(${windFromDeg} 28 28)`}>
                <line x1="28" y1="13" x2="28" y2="40" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
                <path d="M23 36 L28 43 L33 36 Z" fill="var(--accent, #3774a3)" />
              </g>
              <circle cx="28" cy="28" r="2" fill="currentColor" />
            </svg>
            <span className="font-mono text-xs" style={{ color: "var(--ink-2, #0f172b)" }}>
              {fromLabel}
            </span>
          </span>
        )}
      </div>

      {/* Secondary: temp + precipitation */}
      <div
        className="grid grid-cols-2 mt-auto pt-4"
        style={{ borderTop: "1px solid var(--border, #e2e8f0)" }}
      >
        <div className="flex flex-col gap-1">
          <p className="font-mono text-[11px] uppercase tracking-[0.14em]" style={{ color: "var(--slate-3, #45556c)" }}>
            Temp
          </p>
          <p className="data-num text-lg" style={{ color: "var(--ink-2, #0f172b)" }}>
            {temperatureC != null ? `${temperatureC.toLocaleString("sv-SE")} °C` : "—"}
          </p>
        </div>
        <div className="flex flex-col gap-1 pl-4" style={{ borderLeft: "1px solid var(--border, #e2e8f0)" }}>
          <p className="font-mono text-[11px] uppercase tracking-[0.14em]" style={{ color: "var(--slate-3, #45556c)" }}>
            Nederbörd
          </p>
          <p className="data-num text-lg" style={{ color: "var(--ink-2, #0f172b)" }}>
            {precipitationMm != null ? `ca ${precipitationMm.toLocaleString("sv-SE", { maximumFractionDigits: 1 })} mm` : "—"}
          </p>
        </div>
      </div>
    </div>
  );
};

export default WeatherForecastItem;
