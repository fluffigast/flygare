import React from "react";
import type { Site } from "../../data/sites";
import { getPlaceholderImage } from "../../utils/placeholder";
import { Link } from "react-router";
import { formatWgs84 } from "../../utils/coordinates";

export interface SitesGridItemProps {
  site: Site;
}

const SitesGridItem: React.FC<SitesGridItemProps> = ({ site }) => {
  const { title, excerpt } = site;
  return (
    <article className="group info-card-lift flex flex-col gap-2" data-reveal-scroll>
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
        {site.overview.position.wgs84.lat !== 0 && (
          <span
            className="absolute left-0 bottom-0 px-3 py-2 bg-[#0f172b]/85 text-white font-mono text-[11px] tracking-[0.08em] tabular-nums"
            aria-hidden="true"
          >
            {formatWgs84(site.overview.position.wgs84)}
          </span>
        )}
      </Link>
      <div className="pt-4 flex flex-col gap-2">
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
        <p className="text-base text-[var(--slate-3)]">{excerpt}</p>
      </div>
    </article>
  );
};

export default SitesGridItem;
