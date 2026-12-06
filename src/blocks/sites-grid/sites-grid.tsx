import React from "react";
import type { Site } from "../../data/sites";
import SitesGridItem from "./sites-grid-item";

export interface SitesGridProps {
  sites: Site[];
  onHighlight?: (slug: string | null) => void;
  onShowOnMap?: (slug: string) => void;
}

const SitesGrid: React.FC<SitesGridProps> = ({ sites, onHighlight, onShowOnMap }) => {
  return (
    <section className="flex flex-col gap-4 w-full">
      <h2 className="sr-only">Alla platser</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {sites.map((site) => (
          <SitesGridItem
            key={site.id}
            site={site}
            onHighlight={onHighlight}
            onShowOnMap={onShowOnMap}
          />
        ))}
      </div>
    </section>
  );
};

export default SitesGrid;
