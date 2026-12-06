import React from "react";
import type { Site } from "../../data/sites";
import { getPlaceholderImage } from "../../utils/placeholder";
import { Link } from "react-router";

export interface SitesGridItemProps {
  site: Site;
}

const SitesGridItem: React.FC<SitesGridItemProps> = ({ site }) => {
  const { title, excerpt } = site;
  return (
    <article className="flex flex-col gap-2">
      <Link to={`/flyga-i-are/startplatser/${site.slug}`} key={site.id}>
        <img
          src={getPlaceholderImage(site.id)}
          alt={title}
          className="w-full aspect-3/4 object-cover"
        />
      </Link>
      <div className="pt-5 flex flex-col gap-2">
        <Link to={`/flyga-i-are/startplatser/${site.slug}`} key={site.id}>
          <h3 className="font-serif font-bold text-2xl md:text-[32px] leading-none text-[var(--ink)]">{title}</h3>
        </Link>
        <p className="text-base text-[var(--slate)]">{excerpt}</p>
      </div>
    </article>
  );
};

export default SitesGridItem;
