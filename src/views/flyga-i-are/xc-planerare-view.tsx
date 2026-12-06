import React from "react";
import SEO from "../../components/seo";
import PageHero from "../../components/page-hero";

export const XC_PLANNER_SRC = "/xc-planerare/index.html";

// Undermenyns höjd (py-2 + länkrad). Verktyget fyller fönstret under sidhuvud och undermeny,
// så en scrollning förbi heron visar hela planeraren utan dubbla scrollytor.
const SUBNAV_HEIGHT = "51px";

const XcPlanerareView: React.FC = () => (
  <div className="w-full">
    <SEO
      title="XC-planerare"
      path="/flyga-i-are/xc-planerare"
      description="Planera en sträckflygning från Åre: bana, termik, vind längs rutten, luftrum, NOTAM, drönarzoner och export till instrumentet."
    />
    <PageHero eyebrow="Flyga i Åre" title="XC-planerare">
      <a
        href={XC_PLANNER_SRC}
        target="_blank"
        rel="noopener"
        className="link-sweep font-sans text-sm"
        style={{ color: "var(--accent-strong, #2a5c82)" }}
      >
        Öppna i helskärm ↗
      </a>
    </PageHero>
    <div className="max-w-[1480px] mx-auto md:px-10 pb-10">
      <iframe
        src={XC_PLANNER_SRC}
        title="XC-planerare"
        allow="camera"
        className="block w-full border-y md:border border-[var(--border,#e2e8f0)] min-h-[520px]"
        style={{
          height: `calc(100dvh - var(--header-height, 60px) - ${SUBNAV_HEIGHT})`,
          scrollMarginTop: `calc(var(--header-height, 60px) + ${SUBNAV_HEIGHT})`,
        }}
      />
      <p
        className="max-w-[68ch] mt-4 px-4 md:px-0 font-sans text-sm leading-relaxed"
        style={{ color: "var(--slate-3, #45556c)" }}
      >
        Ett planeringsstöd – inte en ersättning för egen kontroll av NOTAM, luftrum och väder före start.
      </p>
    </div>
  </div>
);

export default XcPlanerareView;
