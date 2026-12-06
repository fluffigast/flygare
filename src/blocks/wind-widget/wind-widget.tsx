import React, { useEffect, useState } from "react";
import { Link } from "react-router";
import { WindDirectionCompass } from "../../components/wind-direction-compass";
import {
  compassAbbrevSv,
  compassFromEnglish,
  formatMs,
  windThresholdColor,
} from "../../utils/wind-direction";

interface MeacData {
  wind_ms: number | null;
  wind_max: number | null;
  wind_avg: number | null;
  wind_min: number | null;
  wind_dir: number | null;
  temp_c: number | null;
  time: string | null;
}

interface SkistarReading {
  location: string;
  temp_c: number | null;
  wind_ms: number | null;
  gust_ms: number | null;
  wind_dir: string | null;
}

interface WindResponse {
  meac?: MeacData | null;
  skistar?: { readings: SkistarReading[]; updated: string | null; type?: string } | null;
  wind_ms?: number;
  wind_dir?: number;
  temp_c?: number;
  wind_max?: number;
  wind_avg?: number;
  wind_min?: number;
  time?: string;
}

// Skistar skriver t.ex. "Today, 21:57".
const skistarUpdatedSv = (updated: string): string =>
  updated.replace(/^Today,?\s*/i, "i dag ").replace(/^Yesterday,?\s*/i, "i går ");

const formatMsOrDash = (ms: number | null): string =>
  ms == null ? "—" : formatMs(ms);

// Beaufort-skalan → svenskt namn + färg-ton (max 12).
function beaufort(ms: number): { level: number; name: string; tone: string } {
  const scale: Array<[number, string, string]> = [
    [0.3, "Stilla", "#94a3b8"],
    [1.6, "Nästan stilla", "#94a3b8"],
    [3.4, "Lätt bris", "#38bdf8"],
    [5.5, "Måttlig bris", "#0ea5e9"],
    [8.0, "Frisk bris", "#0284c7"],
    [10.8, "Styv bris", "#0369a1"],
    [13.9, "Hård vind", "#075985"],
    [17.2, "Styv kuling", "#f59e0b"],
    [20.8, "Hård kuling", "#ea580c"],
    [24.5, "Halv storm", "#dc2626"],
    [28.5, "Storm", "#991b1b"],
    [32.7, "Svår storm", "#7f1d1d"],
  ];
  for (let i = 0; i < scale.length; i++) {
    if (ms <= scale[i][0]) return { level: i, name: scale[i][1], tone: scale[i][2] };
  }
  return { level: 12, name: "Orkan", tone: "#450a0a" };
}

// Enkel Beaufort-visualisering — 12 cellsegments där aktuell nivå färgläggs.
const BeaufortBar: React.FC<{ level: number; tone: string }> = ({ level, tone }) => (
  <div className="flex gap-[3px] h-2 items-stretch">
    {Array.from({ length: 12 }).map((_, i) => (
      <div
        key={i}
        className="flex-1 transition-colors"
        style={{
          background: i < level ? tone : "var(--border, #e2e8f0)",
          opacity: i < level ? 0.55 + (i / 12) * 0.45 : 1,
        }}
      />
    ))}
  </div>
);

const WindWidget: React.FC = () => {
  const [data, setData] = useState<WindResponse | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function load(attempt = 0) {
      try {
        const res = await fetch("/api/wind");
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const d = await res.json();
        if (cancelled) return;
        if (d.meac !== undefined) {
          setData(d);
        } else if (d.wind_ms !== undefined) {
          setData({ meac: d, skistar: null });
        }
      } catch {
        if (cancelled) return;
        if (attempt < 1) {
          setTimeout(() => load(attempt + 1), 2000);
        } else {
          setError(true);
        }
      }
    }

    load();
    return () => { cancelled = true; };
  }, []);

  const meac = data?.meac;
  const skistar = data?.skistar;
  const top = skistar?.readings?.find((r) => r.location === "top");
  const valley = skistar?.readings?.find((r) => r.location === "valley");

  const sourceLinks = (
    <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs" style={{ color: "var(--slate-3, #45556c)" }}>
      <a href="https://meac.se/sub_2/hummeln/wind.asp" target="_blank" rel="noopener noreferrer" className="link-sweep font-mono hover:text-[var(--accent-strong,#2a5c82)] transition-colors">MEAC</a>
      <a href="https://www.windguru.cz/" target="_blank" rel="noopener noreferrer" className="link-sweep font-mono hover:text-[var(--accent-strong,#2a5c82)] transition-colors">Windguru</a>
      <a href="https://www.yr.no/nb/detaljer/tabell/2-2720396" target="_blank" rel="noopener noreferrer" className="link-sweep font-mono hover:text-[var(--accent-strong,#2a5c82)] transition-colors">Yr.no</a>
      <a href="https://www.smhi.se/vader/prognoser-och-varningar" target="_blank" rel="noopener noreferrer" className="link-sweep font-mono hover:text-[var(--accent-strong,#2a5c82)] transition-colors">SMHI</a>
      <a href="https://xcmeteo.com/" target="_blank" rel="noopener noreferrer" className="link-sweep font-mono hover:text-[var(--accent-strong,#2a5c82)] transition-colors">XCMeteo</a>
    </div>
  );

  if (error) {
    return (
      <section className="flex flex-col gap-3">
        <h2 className="font-serif font-bold text-[26px] md:text-[32px] leading-none tracking-[-0.01em]" style={{ color: "var(--ink-2, #0f172b)" }}>Aktuellt väder</h2>
        <p className="text-muted-foreground text-sm">
          Vinddata kunde inte hämtas.{" "}
          <a href="https://meac.se/sub_2/hummeln/wind.asp" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
            Se MEAC direkt →
          </a>
        </p>
        {sourceLinks}
      </section>
    );
  }

  const bf = meac?.wind_ms != null ? beaufort(meac.wind_ms) : null;

  return (
    <section className="flex flex-col gap-3">
      <div className="flex justify-between items-end">
        <h2 className="font-serif font-bold text-[26px] md:text-[32px] leading-none tracking-[-0.01em]" style={{ color: "var(--ink-2, #0f172b)" }}>Aktuellt väder</h2>
        <Link to="/flyga-i-are/vader" className="group text-xs uppercase tracking-wider font-semibold transition-colors" style={{ color: "var(--accent-strong, #2a5c82)" }}>
          <span className="link-sweep">Alla vädertjänster</span> <span className="inline-block transition-transform group-hover:translate-x-1" aria-hidden="true">→</span>
        </Link>
      </div>

      {!data && (
        <p className="text-muted-foreground text-sm py-4">Hämtar vinddata…</p>
      )}

      {data && !meac && !top && !valley && (
        <p className="text-muted-foreground text-sm">
          Inga aktuella mätningar just nu.{" "}
          <a href="https://meac.se/sub_2/hummeln/wind.asp" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
            Se MEAC direkt →
          </a>
        </p>
      )}

      {data && (meac || top || valley) && (
        <div className="flex flex-col gap-3">

          {/* MEAC — huvudpanel med bakgrunds-streamlines */}
          {meac && (
            <div
              className="topo relative overflow-hidden p-5 md:p-6 bg-white border border-[var(--border,#e2e8f0)]"
              style={{ "--topo-position": "right 40%", "--topo-opacity": 0.05 } as React.CSSProperties}
            >
              <span className="absolute inset-x-0 top-0 h-[3px] bg-[var(--accent,#3774a3)]" aria-hidden="true" />
              <div className="relative flex justify-between items-start mb-4">
                <div className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-[var(--signal-ok,#16a34a)] motion-safe:animate-pulse" aria-hidden="true" />
                  <span className="font-mono text-xs font-medium uppercase tracking-[0.14em]" style={{ color: "var(--slate-3, #45556c)" }}>
                    MEAC Hummeln — Live
                  </span>
                </div>
                <span className="text-xs font-mono tabular-nums" style={{ color: "var(--slate-3, #45556c)" }}>{meac.time ?? ""}</span>
              </div>

              <div className="relative flex items-center gap-5">
                {/* Kompass — större */}
                {meac.wind_dir != null && (
                  <div className="flex flex-col items-center gap-1.5 shrink-0">
                    <WindDirectionCompass
                      windDir={meac.wind_dir}
                      size={96}
                      showLabels
                    />
                    <span className="font-mono text-xs tabular-nums" style={{ color: "var(--ink-2, #0f172b)" }}>
                      från {compassAbbrevSv(meac.wind_dir)} · {Math.round(meac.wind_dir)}°
                    </span>
                    <span className="font-mono text-[10px]" style={{ color: "var(--slate-3, #45556c)" }}>
                      pil = vart vinden blåser
                    </span>
                  </div>
                )}

                {/* Speed + Beaufort */}
                <div className="flex flex-col gap-2 flex-1 min-w-0">
                  <div className="flex items-baseline gap-1.5">
                    <span className="data-num text-5xl md:text-[64px] leading-none" style={{ color: "var(--ink-2, #0f172b)" }}>
                      {formatMsOrDash(meac.wind_ms)}
                    </span>
                    <span className="font-mono text-sm" style={{ color: "var(--slate-3, #45556c)" }}>m/s</span>
                  </div>
                  {bf && (
                    <div className="flex flex-col gap-1">
                      <div className="flex justify-between items-baseline">
                        <span className="text-xs font-semibold" style={{ color: bf.tone }}>
                          {bf.name}
                        </span>
                        <span className="font-mono text-[11px] tabular-nums" style={{ color: "var(--slate-3, #45556c)" }}>
                          Bft {bf.level}
                        </span>
                      </div>
                      <BeaufortBar level={bf.level} tone={bf.tone} />
                    </div>
                  )}
                </div>
              </div>

              {/* Stats-rad under */}
              <div className="relative mt-5 pt-4 flex justify-between text-sm" style={{ borderTop: "1px solid var(--border, #e2e8f0)" }}>
                <div className="flex flex-col items-center flex-1">
                  <p className="font-mono text-[10px] uppercase tracking-[0.14em]" style={{ color: "var(--slate-3, #45556c)" }}>Max</p>
                  <p className="data-num text-lg" style={{ color: "var(--ink-2, #0f172b)" }}>{formatMsOrDash(meac.wind_max)}<span className="font-mono text-xs tracking-normal ml-1" style={{ color: "var(--slate-3, #45556c)" }}>m/s</span></p>
                </div>
                <div className="flex flex-col items-center flex-1" style={{ borderLeft: "1px solid var(--border, #e2e8f0)" }}>
                  <p className="font-mono text-[10px] uppercase tracking-[0.14em]" style={{ color: "var(--slate-3, #45556c)" }}>Medel</p>
                  <p className="data-num text-lg" style={{ color: "var(--ink-2, #0f172b)" }}>{formatMsOrDash(meac.wind_avg)}<span className="font-mono text-xs tracking-normal ml-1" style={{ color: "var(--slate-3, #45556c)" }}>m/s</span></p>
                </div>
                <div className="flex flex-col items-center flex-1" style={{ borderLeft: "1px solid var(--border, #e2e8f0)" }}>
                  <p className="font-mono text-[10px] uppercase tracking-[0.14em]" style={{ color: "var(--slate-3, #45556c)" }}>Min</p>
                  <p className="data-num text-lg" style={{ color: "var(--ink-2, #0f172b)" }}>{formatMsOrDash(meac.wind_min)}<span className="font-mono text-xs tracking-normal ml-1" style={{ color: "var(--slate-3, #45556c)" }}>m/s</span></p>
                </div>
                <div className="flex flex-col items-center flex-1" style={{ borderLeft: "1px solid var(--border, #e2e8f0)" }}>
                  <p className="font-mono text-[10px] uppercase tracking-[0.14em]" style={{ color: "var(--slate-3, #45556c)" }}>Temp</p>
                  <p className="data-num text-lg" style={{ color: "var(--ink-2, #0f172b)" }}>{meac.temp_c != null ? `${formatMs(meac.temp_c)}°` : "—"}</p>
                </div>
              </div>
            </div>
          )}

          {/* Skistar stationer */}
          {(top || valley) && (
            <div className="flex flex-col gap-2">
              <div className="grid grid-cols-2 gap-3">
                {[
                  { label: "Skistar Toppen", data: top },
                  { label: "Skistar Dalen", data: valley },
                ].filter((s) => s.data).map((s) => {
                  const reading = s.data!;
                  const color =
                    reading.wind_ms == null
                      ? "var(--ink-2, #0f172b)"
                      : windThresholdColor(Math.max(reading.wind_ms, reading.gust_ms ?? 0));
                  return (
                    <div key={s.label} className="border border-[var(--border,#e2e8f0)] bg-white p-4">
                      <p className="font-mono text-[11px] font-medium uppercase tracking-[0.14em] mb-2" style={{ color: "var(--slate-3, #45556c)" }}>
                        {s.label}
                        {skistar?.type === "forecast" && <> · Prognos</>}
                      </p>
                      <div className="flex flex-wrap items-baseline gap-x-1.5">
                        <span className="data-num text-3xl leading-none" style={{ color }}>
                          {reading.wind_ms ?? "—"}
                        </span>
                        <span className="font-mono text-xs" style={{ color: "var(--slate-3, #45556c)" }}>m/s</span>
                        {reading.wind_dir && (
                          <span className="font-mono text-xs" style={{ color: "var(--ink-2, #0f172b)" }}>
                            från {compassFromEnglish(reading.wind_dir)}
                          </span>
                        )}
                      </div>
                      {reading.gust_ms != null && (
                        <p className="font-mono text-xs mt-1" style={{ color: "var(--slate-3, #45556c)" }}>byar {reading.gust_ms} m/s</p>
                      )}
                      {reading.temp_c != null && (
                        <p className="font-mono text-sm tabular-nums mt-2" style={{ color: "var(--slate-3, #45556c)" }}>{reading.temp_c} °C</p>
                      )}
                    </div>
                  );
                })}
              </div>
              <p className="font-mono text-[11px] tabular-nums" style={{ color: "var(--slate-3, #45556c)" }}>
                {skistar?.type === "forecast" ? "Skistar-värdena är en prognos, inte en mätning" : "Källa: Skistar"}
                {skistar?.updated ? ` · uppdaterad ${skistarUpdatedSv(skistar.updated)}` : ""}
              </p>
            </div>
          )}

        </div>
      )}

      {sourceLinks}
    </section>
  );
};

export default WindWidget;
