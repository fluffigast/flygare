import React from "react";
import { hasPosition, type Site } from "../../data/sites";
import { Link } from "react-router";
import { formatWgs84 } from "../../utils/coordinates";
import { WindCompassWedge } from "../../components/wind-compass-wedge";
import { windRangeShortSv } from "../../utils/wind-direction";

export interface SitesGridItemProps {
  site: Site;
  onHighlight?: (slug: string | null) => void;
  onShowOnMap?: (slug: string) => void;
}

const SitesGridItem: React.FC<SitesGridItemProps> = ({ site, onHighlight, onShowOnMap }) => {
  const { title, excerpt } = site;
  const { min, max } = site.overview.wind.directionRange;
  const located = hasPosition(site.overview.position.wgs84);
  const highlight = () => onHighlight?.(site.slug);
  const clearHighlight = () => onHighlight?.(null);
  return (
    <article
      className="group info-card-lift flex flex-col gap-2"
      data-reveal-scroll
      onMouseEnter={highlight}
      onMouseLeave={clearHighlight}
      onFocus={highlight}
      onBlur={clearHighlight}
    >
      <Link
        to={`/flyga-i-are/startplatser/${site.slug}`}
        key={site.id}
        className="relative block overflow-hidden focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--accent,#3774a3)]"
      >
        <div className="flex w-full aspect-[4/3] flex-col items-center justify-center gap-1 border border-[var(--border,#e2e8f0)] bg-[#fafbfc] px-4 text-center">
          <span className="font-serif italic text-lg text-[var(--slate-3,#45556c)]">{title}</span>
          <span className="text-sm text-[var(--slate-2,#64758c)]">Foto saknas</span>
        </div>
      </Link>
      <div className="pt-4 flex flex-col gap-2">
        <p>
          <span className="badge">{site.category}</span>
        </p>
        <Link
          to={`/flyga-i-are/startplatser/${site.slug}`}
          key={site.id}
          className="focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--accent,#3774a3)]"
        >
          <h3 className="font-serif font-bold text-[22px] md:text-[26px] leading-none text-[var(--ink)] inline-flex items-baseline gap-3 transition-colors duration-200 group-hover:text-[var(--accent,#3774a3)]">
            <span>{title}</span>
            <span className="info-card-arrow text-xl text-[var(--ink,#020618)]" aria-hidden="true">→</span>
          </h3>
        </Link>
        <div className="flex items-center gap-3">
          <WindCompassWedge minDeg={min} maxDeg={max} size="sm" />
          <p className="text-sm text-[var(--slate-3,#45556c)]">
            Vind från{" "}
            <span className="font-mono text-[13px] tabular-nums text-[var(--ink-2)]">{windRangeShortSv(min, max)}</span>
            <span className="block font-mono text-[13px] tabular-nums">
              {site.overview.altitude.takeoffMetersAboveSea.toLocaleString("sv-SE")} m ö.h.
            </span>
            {located && (
              <span className="block font-mono text-[13px] tabular-nums">
                {formatWgs84(site.overview.position.wgs84)}
                {!site.positionVerified && <span className="font-sans text-sm"> · ej verifierad</span>}
              </span>
            )}
          </p>
        </div>
        <p className="text-base text-[var(--slate-3)]">{excerpt}</p>
        {located && onShowOnMap && (
          <button
            type="button"
            onClick={() => onShowOnMap(site.slug)}
            className="self-start text-sm text-[var(--ink-2,#0f172b)] underline-offset-4 hover:text-[var(--accent,#3774a3)] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent,#3774a3)]"
          >
            Visa på kartan <span aria-hidden="true">↑</span>
          </button>
        )}
      </div>
    </article>
  );
};

export default SitesGridItem;
