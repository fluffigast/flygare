import React, { useState } from "react";

type LatLon = { lat: number; lon: number };

// Punkt som decimalavskiljare: texten ska gå att klistra in i kart- och GPS-appar.
export const coordinateClipboardText = (p: LatLon): string => `${p.lat}, ${p.lon}`;

// geo: öppnar kartappen på Android men gör ingenting i iOS och på desktop.
export const mapAppUrl = (p: LatLon, label: string, userAgent: string): string => {
  if (/iPhone|iPad|iPod|Macintosh/.test(userAgent)) {
    return `https://maps.apple.com/?ll=${p.lat},${p.lon}&q=${encodeURIComponent(label)}`;
  }
  if (/Android/.test(userAgent)) {
    return `geo:${p.lat},${p.lon}?q=${p.lat},${p.lon}(${encodeURIComponent(label)})`;
  }
  return `https://www.openstreetmap.org/?mlat=${p.lat}&mlon=${p.lon}#map=15/${p.lat}/${p.lon}`;
};

const actionClass =
  "inline-flex min-h-11 items-center gap-2 border border-[var(--border,#e2e8f0)] bg-white px-3 py-2 font-mono text-[11px] uppercase tracking-[0.12em] text-[var(--ink-2,#0f172b)] transition-colors hover:border-[var(--accent,#3774a3)] hover:bg-[#eef4f8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent,#3774a3)]";

export interface PositionActionsProps {
  position: LatLon;
  label: string;
}

const PositionActions: React.FC<PositionActionsProps> = ({ position, label }) => {
  const [status, setStatus] = useState<"idle" | "copied" | "failed">("idle");
  const href = mapAppUrl(position, label, typeof navigator === "undefined" ? "" : navigator.userAgent);
  const external = href.startsWith("https:");

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(coordinateClipboardText(position));
      setStatus("copied");
    } catch {
      setStatus("failed");
    }
  };

  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={copy} className={actionClass}>
          Kopiera koordinater
        </button>
        <a
          href={href}
          className={actionClass}
          {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
        >
          Öppna i kartapp{external && <span aria-hidden="true">↗</span>}
        </a>
      </div>
      <p className="font-mono text-xs text-[var(--slate-3,#45556c)]" role="status">
        {status === "copied" && `Kopierat: ${coordinateClipboardText(position)}`}
        {status === "failed" && "Kunde inte kopiera. Markera koordinaterna ovan och kopiera för hand."}
      </p>
    </div>
  );
};

export default PositionActions;
