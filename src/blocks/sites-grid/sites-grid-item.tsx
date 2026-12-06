import React from "react";
import { hasPosition, type Site } from "../../data/sites";
import { getPlaceholderImage } from "../../utils/placeholder";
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
        <img
          src={getPlaceholderImage(site.id)}
          alt={title}
          className="info-card-img w-full aspect-3/4 object-cover"
        />
        {located && (
          <span
            className="absolute left-0 bottom-0 px-3 py-2 bg-[#0f172b]/85 text-white font-mono text-[11px] tracking-[0.08em] tabular-nums"
            aria-hidden="true"
          >
            {formatWgs84(site.overview.position.wgs84)}
            {!site.positionVerified && " · ej verifierad"}
          </span>
        )}
      </Link>
      <div className="pt-4 flex flex-col gap-2">
        <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--slate-3)]">
          {site.category}
        </p>
        <Link
          to={`/flyga-i-are/startplatser/${site.slug}`}
          key={site.id}
          className="focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--accent,#3774a3)]"
        >
          <h3 className="font-serif font-bold text-2xl md:text-[32px] leading-none text-[var(--ink)] inline-flex items-baseline gap-3">
            <span className="link-sweep">{title}</span>
            <span className="info-card-arrow text-xl text-[var(--accent-strong,#2a5c82)]" aria-hidden="true">→</span>
          </h3>
        </Link>
        <div className="flex items-center gap-3">
          <WindCompassWedge minDeg={min} maxDeg={max} size="sm" />
          <p className="font-mono text-[13px] tabular-nums text-[var(--ink-2)]">
            Vind från {windRangeShortSv(min, max)}
            <span className="block text-[var(--slate-3)]">
              {site.overview.altitude.takeoffMetersAboveSea.toLocaleString("sv-SE")} m ö.h.
            </span>
          </p>
        </div>
        <p className="text-base text-[var(--slate-3)]">{excerpt}</p>
        {located && onShowOnMap && (
          <button
            type="button"
            onClick={() => onShowOnMap(site.slug)}
            className="self-start font-mono text-xs uppercase tracking-[0.12em] text-[var(--accent-strong,#2a5c82)] underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent,#3774a3)]"
          >
            Visa på kartan <span aria-hidden="true">↑</span>
          </button>
        )}
      </div>
    </article>
  );
};

export default SitesGridItem;
