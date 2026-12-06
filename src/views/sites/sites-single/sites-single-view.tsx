import { format } from "date-fns";
import { sv } from "date-fns/locale";
import React from "react";
import { Link, useParams } from "react-router";

import HeroBanner from "../../../blocks/hero-banner/hero-banner";
import SEO from "../../../components/seo";
import PageHero from "../../../components/page-hero";
import { WindCompassWedge } from "../../../components/wind-compass-wedge";
import { hasPosition, sites as localSites, type Site } from "../../../data/sites";
import { formatSweref99, formatWgs84 } from "../../../utils/coordinates";
import { getPlaceholderImage } from "../../../utils/placeholder";
import {
  isAllDirections,
  windDirectionCaption,
  windRangeShortSv,
} from "../../../utils/wind-direction";
import WeatherForecast from "../../../blocks/weather-forecast/weather-forecast";
import Separator from "../../../components/separator";
import { useLaunches } from "../../../hooks/useCMS";
import { mapLaunchToSite } from "../../../lib/map-launch";
import NotFoundView from "../../not-found-view";
import PositionActions from "./position-actions";

const UNVERIFIED_POSITION_TEXT =
  "Position ej verifierad – kontrollera på plats / använd telefonens GPS vid larm";

const PositionWarning: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <p
    role="note"
    className="border-l-[3px] border-[var(--signal-safety,#b45309)] bg-[rgba(180,83,9,0.06)] px-4 py-2.5 font-sans text-[15px] font-semibold leading-snug text-[var(--ink-2,#0f172b)]"
  >
    {children}
  </p>
);

const CoordinateBox: React.FC<{ position: Site["overview"]["position"] }> = ({ position }) => (
  <div className="flex flex-col sm:flex-row font-sans border border-[var(--border,#e2e8f0)] bg-[#f6f9fb]">
    <div className="flex flex-col gap-1 flex-1 min-w-[10rem] px-4 py-3">
      <div className="font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--slate-3)]">WGS84</div>
      <div className="data-num text-[15px] text-[var(--ink-2)] select-all">
        {formatWgs84(position.wgs84)}
      </div>
    </div>
    {hasPosition(position.sweref99) && (
      <div className="flex flex-col gap-1 flex-1 min-w-[10rem] px-4 py-3 border-t sm:border-t-0 sm:border-l border-[var(--border,#e2e8f0)]">
        <div className="font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--slate-3)]">Sweref99</div>
        <div className="data-num text-[15px] text-[var(--ink-2)]">
          {formatSweref99(position.sweref99)}
        </div>
      </div>
    )}
  </div>
);

const PositionDetails: React.FC<{ site: Site; position: Site["overview"]["position"] }> = ({ site, position }) => {
  if (!hasPosition(position.wgs84)) {
    return <PositionWarning>Position saknas – använd telefonens GPS vid larm</PositionWarning>;
  }
  return (
    <div className="flex flex-col gap-3">
      {!site.positionVerified && <PositionWarning>{UNVERIFIED_POSITION_TEXT}</PositionWarning>}
      <CoordinateBox position={position} />
      <PositionActions position={position.wgs84} label={site.title} />
    </div>
  );
};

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
  const isLanding = sitesItem.kind === "landningsplats";
  const kindLabel = sitesItem.category.toLowerCase();
  return (
    <div className="w-full">
      <SEO
        title={sitesItem.title}
        path={`/flyga-i-are/startplatser/${sitesItem.slug}`}
        description={
          (Array.isArray(description) ? description.join(" ") : (description as unknown as string))
            ?.slice?.(0, 155) ??
          `${sitesItem.category} ${sitesItem.title} i Åre — höjd, väderstreck, risker och åtkomst.`
        }
      />
      <div className="relative">
        <HeroBanner
          imageUrl={
            getPlaceholderImage(slug ?? "fallback") ??
            `https://placehold.co/1920x1080?text=${sitesItem?.slug}`
          }
          alt={`${sitesItem.title} — ${kindLabel} i Åre`}
        />
        <div
          className="topo pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0f172b]/75 via-[#0f172b]/15 to-transparent"
          style={{ "--topo-color": "#fff", "--topo-opacity": 0.28, "--topo-position": "right center" } as React.CSSProperties}
          aria-hidden="true"
        >
          {hasPosition(overview.position.wgs84) && (
            <span className="absolute left-4 md:left-8 bottom-3 md:bottom-5 font-mono text-[11px] md:text-xs tracking-[0.12em] tabular-nums text-white/90">
              {formatWgs84(overview.position.wgs84)} · {overview.altitude.takeoffMetersAboveSea.toLocaleString("sv-SE")} m ö.h.
              {!sitesItem.positionVerified && " · position ej verifierad"}
            </span>
          )}
        </div>
      </div>
      <PageHero eyebrow={sitesItem.category} title={sitesItem.title} />
      <article className="mx-auto flex w-full max-w-[1200px] flex-col px-4 md:px-10 gap-8">
        <div className="flex flex-col gap-3">
          <Link
            to="/flyga-i-are/startplatser"
            className="self-start font-mono text-xs uppercase tracking-[0.12em] text-[var(--accent-strong,#2a5c82)] hover:text-[var(--ink-2,#0f172b)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--accent,#3774a3)]"
          >
            <span aria-hidden="true">← </span>Alla startplatser
          </Link>
          <aside
            aria-label="Nödläge"
            className="flex flex-col gap-2 border-l-[3px] border-[var(--signal-safety,#b45309)] bg-[#f6f9fb] px-4 py-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between"
          >
            <p className="font-sans text-base text-[var(--ink-2,#0f172b)]">
              Vid olycka ring{" "}
              <a
                href={`tel:${emergency.phoneNumber}`}
                className="data-num font-semibold underline underline-offset-4 text-[var(--signal-danger,#dc2626)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--signal-danger,#dc2626)]"
              >
                {emergency.phoneNumber}
              </a>
              {!sitesItem.positionVerified && (
                <span className="text-[var(--slate-3,#45556c)]"> · position ej verifierad</span>
              )}
            </p>
            <a
              href="#nodinformation"
              className="font-mono text-xs uppercase tracking-[0.12em] text-[var(--accent-strong,#2a5c82)] underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent,#3774a3)]"
            >
              Position och larminstruktion <span aria-hidden="true">↓</span>
            </a>
          </aside>
        </div>
        <div>
          <div className="flex w-full flex-col gap-12 lg:flex-row lg:gap-16 lg:items-start">
            <section className="flex flex-1 flex-col gap-8 lg:max-w-md">
              <h2 className="font-serif font-bold text-[32px] leading-none text-[var(--ink-2)]">Översikt</h2>
              <div className="flex flex-col gap-6">
                <div className="flex flex-col gap-2">
                  <h3 className="font-serif font-bold text-base text-[var(--ink-2)]">Position</h3>
                  <PositionDetails site={sitesItem} position={overview.position} />
                </div>

                <div className="flex flex-col gap-2">
                  <h3 className="font-serif font-bold text-base text-[var(--ink-2)]">Höjd</h3>
                  <div className="flex flex-col gap-1 font-sans text-base text-[var(--slate-3)]">
                    <div className="flex flex-wrap gap-x-2 gap-y-0.5">
                      <div>
                        {isLanding ? "Höjd" : "Start"} ca{" "}
                        <span className="data-num text-2xl text-[var(--ink-2)]">
                          {overview.altitude.takeoffMetersAboveSea.toLocaleString(
                            "sv-SE"
                          )}{" "}
                          m ö.h.
                        </span>
                      </div>
                    </div>
                    {!isLanding && (
                      <div className="flex flex-wrap gap-x-2 gap-y-0.5">
                        <div>
                          Höjd över landning ca{" "}
                          <span className="data-num text-2xl text-[var(--ink-2)]">
                            {overview.altitude.heightAboveLandingApproxMeters.toLocaleString(
                              "sv-SE"
                            )}{" "}
                            m
                          </span>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex flex-col gap-2">
                  <h3 className="font-serif font-bold text-base text-[var(--ink-2)]">
                    {isLanding ? "Vindriktningar" : "Optimala vindförhållanden"}
                  </h3>
                  <div className="flex flex-row items-center gap-4">
                    <span className="shrink-0 rounded-full border border-[var(--border,#e2e8f0)] bg-[#f6f9fb] p-1.5 [&_svg]:size-[104px]">
                      <WindCompassWedge
                        minDeg={overview.wind.directionRange.min}
                        maxDeg={overview.wind.directionRange.max}
                        size="md"
                        useLabels
                      />
                    </span>
                    <p className="font-sans text-base text-[var(--slate)] min-w-0">
                      {isAllDirections(overview.wind.directionRange.min, overview.wind.directionRange.max)
                        ? "Alla riktningar"
                        : `Vind från ${windDirectionCaption(
                            overview.wind.directionRange.min,
                            overview.wind.directionRange.max
                          ).toLowerCase()} (${windRangeShortSv(
                            overview.wind.directionRange.min,
                            overview.wind.directionRange.max
                          )})`}
                      {!isAllDirections(overview.wind.directionRange.min, overview.wind.directionRange.max) && (
                        <span className="block font-mono text-xs text-[var(--slate-3)]">
                          Sektorn visar varifrån vinden kommer, pilen vart den blåser.
                        </span>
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
                        className="w-3 h-0.5 shrink-0 mt-[0.65em] bg-[var(--signal-safety,#b45309)]"
                      />
                      {risk}
                    </li>
                  ))}
                </ul>
              </section>

              <section
                id="nodinformation"
                aria-labelledby="nodinformation-rubrik"
                className="flex scroll-mt-24 flex-col gap-4 border-l-[3px] border-[var(--signal-safety,#b45309)] pl-5 md:pl-6"
              >
                <h2 id="nodinformation-rubrik" className="font-serif font-bold text-[32px] leading-none text-[var(--ink-2)]">Nödinformation</h2>
                <div className="flex flex-col gap-4 font-sans text-base text-[var(--slate)]">
                  <p>
                    Vid olycka ring{" "}
                    <a
                      href={`tel:${emergency.phoneNumber}`}
                      className="data-num font-semibold underline underline-offset-4 text-[var(--signal-danger,#dc2626)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--signal-danger,#dc2626)]"
                    >
                      {emergency.phoneNumber}
                    </a>
                    . <br />
                    {emergency.locationInstruction}
                    <br />
                    {emergency.contactNote}{" "}
                    <Link
                      to="/kontakt"
                      className="underline underline-offset-4 text-[var(--accent-strong,#2a5c82)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent,#3774a3)]"
                    >
                      Till Kontakt
                    </Link>
                  </p>
                  <div className="flex flex-col gap-2">
                    <h3 className="font-serif font-bold text-base text-[var(--ink-2)]">Position</h3>
                    <PositionDetails site={sitesItem} position={emergency.position} />
                  </div>
                </div>
              </section>
            </div>
          </div>
        </div>
        <Separator />
        <WeatherForecast
          location={sitesItem.title}
          position={hasPosition(overview.position.wgs84) ? overview.position.wgs84 : undefined}
        />
      </article>
    </div>
  );
};

export default SitesSingleView;
