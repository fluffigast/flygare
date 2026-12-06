import React, { Suspense, useCallback, useMemo, useRef, useState } from "react";
import SitesGrid from "../../blocks/sites-grid/sites-grid";
import Separator from "../../components/separator";

// Code-split MapLibre — 150 kB+ laddas bara när /startplatser besöks.
const SitesMap = React.lazy(() => import("../../blocks/sites-map/sites-map"));
import { sites as localSites, sitesIntro } from "../../data/sites";
import { useLaunches, useOtherSites } from "../../hooks/useCMS";
import { mapLaunchToSite } from "../../lib/map-launch";
import SEO from "../../components/seo";
import PageHero from "../../components/page-hero";

type OtherSiteDoc = {
  name: string;
  direction?: string | null;
  elevationDrop?: string | null;
  description?: string | null;
};

const otherSiteSummary = (site: OtherSiteDoc): string => {
  if (site.description && typeof site.description === "string") return site.description;
  const parts = [site.direction, site.elevationDrop].filter(
    (p): p is string => !!p && p.length > 0,
  );
  if (parts.length > 0) return parts.join(", ");
  return "";
};

const SitesView: React.FC = () => {
  const { data: cmsLaunches } = useLaunches([]);
  // Stabil referens: kartan byggs om när `sites` byter identitet.
  const sites = useMemo(() => {
    const bySlug = new Map(localSites.map((s) => [s.slug, s]));
    for (const launch of cmsLaunches) {
      const mapped = mapLaunchToSite(launch);
      bySlug.set(mapped.slug, mapped);
    }
    return Array.from(bySlug.values());
  }, [cmsLaunches]);
  const [highlightedSlug, setHighlightedSlug] = useState<string | null>(null);
  const [selected, setSelected] = useState<{ slug: string; at: number } | null>(null);
  const mapSectionRef = useRef<HTMLElement>(null);
  const showOnMap = useCallback((slug: string) => {
    mapSectionRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    setSelected({ slug, at: Date.now() });
  }, []);

  const generalAreas = sitesIntro.areas.slice(0, 2);
  const otherSitesFallback: OtherSiteDoc[] = sitesIntro.areas.slice(2).map((a) => ({
    name: a.title,
    description: a.description,
  }));
  const { data: cmsOtherSites } = useOtherSites(otherSitesFallback);

  return (
    <div className="w-full">
      <SEO
        title="Startplatser"
        path="/flyga-i-are/startplatser"
        description="Startplatser i Åre — Åreskutan, Mörvikshummeln, Tegefjäll och närliggande områden. Karta, koordinater, väderstreck och risker."
      />
      <section ref={mapSectionRef} className="w-full h-[clamp(340px,52vh,560px)] scroll-mt-20">
        <Suspense fallback={<div className="w-full h-full animate-pulse" style={{ background: "#fafbfc", border: "1px solid var(--border, #e2e8f0)" }} aria-hidden="true" />}>
          <SitesMap
            sites={sites}
            highlightedSlug={highlightedSlug}
            selected={selected}
            className="relative bg-[#fafbfc] w-full h-full overflow-hidden border border-border"
          />
        </Suspense>
      </section>

      <PageHero eyebrow="Flyga i Åre" title={sitesIntro.title} />

      <div className="max-w-[1200px] mx-auto px-4 md:px-10 pb-16 flex flex-col gap-10">
        <section className="max-w-[720px] flex flex-col gap-4">
          <div className="flex flex-col gap-3 text-base leading-relaxed pl-5 border-l border-[var(--border,#e2e8f0)]" style={{ color: "var(--slate-3, #45556c)" }}>
            {sitesIntro.rules.map((rule, i) => (
              <p key={i}>{rule}</p>
            ))}
          </div>
        </section>

        <SitesGrid sites={sites} onHighlight={setHighlightedSlug} onShowOnMap={showOnMap} />

        <section className="max-w-[720px] flex flex-col gap-6">
          {generalAreas.map((area) => (
            <React.Fragment key={area.title}>
              <Separator />
              <div>
                <h3 className="font-serif font-bold text-xl mb-2" style={{ color: "var(--ink-2, #0f172b)" }}>{area.title}</h3>
                <p className="text-sm leading-relaxed" style={{ color: "var(--slate-3, #45556c)" }}>
                  {area.description}
                </p>
              </div>
            </React.Fragment>
          ))}
          {cmsOtherSites.map((site: OtherSiteDoc) => (
            <React.Fragment key={site.name}>
              <Separator />
              <div>
                <h3 className="font-serif font-bold text-xl mb-2" style={{ color: "var(--ink-2, #0f172b)" }}>{site.name}</h3>
                <p className="text-sm leading-relaxed" style={{ color: "var(--slate-3, #45556c)" }}>
                  {otherSiteSummary(site)}
                </p>
              </div>
            </React.Fragment>
          ))}
        </section>
      </div>
    </div>
  );
};

export default SitesView;
