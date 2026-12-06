import { format } from "date-fns";
import { sv } from "date-fns/locale";
import React from "react";
import { useParams } from "react-router";

import HeroBanner from "../../../blocks/hero-banner/hero-banner";
import SEO from "../../../components/seo";
import { WindCompassWedge } from "../../../components/wind-compass-wedge";
import { sites as localSites, type Site } from "../../../data/sites";
import { formatSweref99, formatWgs84 } from "../../../utils/coordinates";
import { getPlaceholderImage } from "../../../utils/placeholder";
import { windDirectionCaption } from "../../../utils/wind-direction";
import WeatherForecast from "../../../blocks/weather-forecast/weather-forecast";
import Separator from "../../../components/separator";
import { useLaunches } from "../../../hooks/useCMS";
import { mapLaunchToSite } from "../../../lib/map-launch";
import NotFoundView from "../../not-found-view";

const SitesSingleView: React.FC = () => {
  let { slug } = useParams();
  const { data: cmsLaunches } = useLaunches([]);
  // Merge CMS over local by slug, so a slug missing from CMS falls back to local
  // instead of rendering "not found" (production CMS may not have every site yet).
  const bySlug = new Map<string, Site>();
  for (const site of localSites) bySlug.set(site.slug, site);
  for (const launch of cmsLaunches) {
    const mapped = mapLaunchToSite(launch);
    bySlug.set(mapped.slug, mapped);
  }
  const sitesItem = bySlug.get(slug ?? "");

  if (!sitesItem) {
    return <NotFoundView />;
  }
  const { overview, description, risks, emergency } = sitesItem;
  return (
    <>
      <SEO
        title={sitesItem.title}
        path={`/flyga-i-are/startplatser/${sitesItem.slug}`}
        description={
          (Array.isArray(description) ? description.join(" ") : (description as unknown as string))
            ?.slice?.(0, 155) ??
          `Startplats ${sitesItem.title} i Åre — höjd, väderstreck, risker och åtkomst.`
        }
      />
      <HeroBanner
        imageUrl={
          getPlaceholderImage(slug ?? "fallback") ??
          `https://placehold.co/1920x1080?text=${sitesItem?.slug}`
        }
        alt={`${sitesItem.title} — startplats i Åre`}
      />
      <article className="mx-auto flex w-full max-w-6xl flex-col px-4 gap-8 pt-12 md:pt-[100px]">
        <header className="flex flex-col gap-3.5">
          <p className="font-serif text-2xl md:text-[32px] leading-none italic text-[var(--slate)]">
            {sitesItem.category}
          </p>
          <h1 className="font-serif font-bold text-[40px] md:text-[64px] leading-none tracking-[-0.02em] text-[var(--ink-2)]">
            {sitesItem.title}
          </h1>
        </header>
        <div className="pt-4 md:pt-10 pl-0 md:pl-10">
          <div className="flex w-full flex-col gap-12 lg:flex-row lg:gap-16 lg:items-start">
            <section className="flex flex-1 flex-col gap-8 lg:max-w-md">
              <h2 className="font-serif font-bold text-[32px] leading-none text-[var(--ink-2)]">Översikt</h2>
              <div className="flex flex-col gap-6">
                <div className="flex flex-col gap-2">
                  <h3 className="font-serif font-bold text-base text-[var(--ink-2)]">Position</h3>
                  <div className="flex flex-wrap gap-4 font-sans">
                    <div className="flex flex-col flex-1">
                      <div className="italic font-serif text-[var(--ink-2)]">WGS84</div>
                      <div className="font-mono text-[14px] tabular-nums text-[var(--slate)]">
                        {formatWgs84(overview.position.wgs84)}
                      </div>
                    </div>
                    <div className="flex flex-col flex-1">
                      <div className="italic font-serif text-[var(--ink-2)]">Sweref99</div>
                      <div className="font-mono text-[14px] tabular-nums text-[var(--slate)]">
                        {formatSweref99(overview.position.sweref99)}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex flex-col gap-2">
                  <h3 className="font-serif font-bold text-base text-[var(--ink-2)]">Höjd</h3>
                  <div className="flex flex-col gap-1 font-sans text-base text-[var(--slate)]">
                    <div className="flex flex-wrap gap-x-2 gap-y-0.5">
                      <div>
                        Start ca{" "}
                        <span className="tabular-nums">
                          {overview.altitude.takeoffMetersAboveSea.toLocaleString(
                            "sv-SE"
                          )}{" "}
                          m ö.h.
                        </span>
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-x-2 gap-y-0.5">
                      <div>
                        Höjd över landning ca{" "}
                        <span className="tabular-nums">
                          {overview.altitude.heightAboveLandingApproxMeters.toLocaleString(
                            "sv-SE"
                          )}{" "}
                          m
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex flex-col gap-2">
                  <h3 className="font-serif font-bold text-base text-[var(--ink-2)]">Optimala vindförhållanden</h3>
                  <div className="flex flex-row items-center gap-3">
                    <WindCompassWedge
                      minDeg={overview.wind.directionRange.min}
                      maxDeg={overview.wind.directionRange.max}
                      size="md"
                      useLabels
                    />
                    <p className="font-sans text-base text-[var(--slate)] min-w-0">
                      {windDirectionCaption(
                        overview.wind.directionRange.min,
                        overview.wind.directionRange.max
                      )}
                    </p>
                  </div>
                  <p className="font-sans text-[15px] leading-[22px] text-[var(--slate)]">
                    {overview.wind.notes}
                  </p>
                </div>

                <div className="flex flex-col gap-2">
                  <h3 className="font-serif font-bold text-base text-[var(--ink-2)]">Rekommenderad erfarenhetsnivå</h3>
                  <p className="text-base text-[var(--slate)]">
                    {overview.experienceLevel.notes}
                  </p>
                </div>

                <div className="flex flex-col gap-1">
                  <h3 className="font-serif font-bold text-base text-[var(--ink-2)]">Senast uppdaterad</h3>
                  <p className="font-mono text-[14px] tabular-nums text-[var(--slate)]">
                    {format(overview.lastUpdated, "yyyy-MM-dd", { locale: sv })}
                  </p>
                </div>
              </div>
            </section>

            <div className="flex flex-1 flex-col gap-10 lg:max-w-xl">
              <section className="flex flex-col gap-4">
                <h2 className="font-serif font-bold text-[32px] leading-none text-[var(--ink-2)]">Beskrivning</h2>
                <div className="flex flex-col gap-3 font-sans text-base text-[var(--slate)]">
                  {description.map((paragraph: string, i: number) => (
                    <p key={i}>{paragraph}</p>
                  ))}
                </div>
              </section>

              <section className="flex flex-col gap-4">
                <h2 className="font-serif font-bold text-[32px] leading-none text-[var(--ink-2)]">
                  Potentiella risker och faror
                </h2>
                <ul className="flex flex-col gap-2 font-sans text-base text-[var(--slate)]">
                  {risks.map((risk: string, i: number) => (
                    <li key={i} className="flex gap-2 items-start">
                      <span
                        aria-hidden="true"
                        className="w-3 h-px shrink-0 mt-[0.7em] bg-[var(--slate-2)]"
                      />
                      {risk}
                    </li>
                  ))}
                </ul>
              </section>

              <section className="flex flex-col gap-4">
                <h2 className="font-serif font-bold text-[32px] leading-none text-[var(--ink-2)]">Nödinformation</h2>
                <div className="flex flex-col gap-4 font-sans text-base text-[var(--slate)]">
                  <p>
                    Vid olycka ring{" "}
                    <span className="tabular-nums">
                      {emergency.phoneNumber}
                    </span>
                    . <br />
                    {emergency.locationInstruction}
                    <br />
                    {emergency.contactNote}
                  </p>
                  <div className="flex flex-col gap-2">
                    <h3 className="font-serif font-bold text-base text-[var(--ink-2)]">Position</h3>
                    <div className="flex flex-wrap gap-4 font-sans">
                      <div className="flex flex-col flex-1">
                        <div className="italic font-serif text-[var(--ink-2)]">WGS84</div>
                        <div className="font-mono text-[14px] tabular-nums text-[var(--slate)]">
                          {formatWgs84(emergency.position.wgs84)}
                        </div>
                      </div>
                      <div className="flex flex-col flex-1">
                        <div className="italic font-serif text-[var(--ink-2)]">Sweref99</div>
                        <div className="font-mono text-[14px] tabular-nums text-[var(--slate)]">
                          {formatSweref99(emergency.position.sweref99)}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </section>
            </div>
          </div>
        </div>
        <Separator />
        <WeatherForecast location={sitesItem.title} />
      </article>
    </>
  );
};

export default SitesSingleView;
