import React from "react";
import SEO from "../../components/seo";
import PageHero from "../../components/page-hero";

export const XC_PLANNER_SRC = "/xc-planerare/index.html";

const XcPlanerareView: React.FC = () => (
  <div className="w-full">
    <SEO
      title="XC-planerare"
      path="/flyga-i-are/xc-planerare"
      description="Planera en sträckflygning från Åre: bana, termik, vind längs rutten, luftrum, NOTAM, drönarzoner och export till instrumentet."
    />
    <PageHero
      eyebrow="Flyga i Åre"
      title="XC-planerare"
      lead="Ett planeringsstöd – inte en ersättning för egen kontroll av NOTAM, luftrum och väder före start."
    >
      <a
        href={XC_PLANNER_SRC}
        target="_blank"
        rel="noopener"
        className="link-sweep font-mono text-xs uppercase tracking-[0.14em]"
        style={{ color: "var(--accent-strong, #2a5c82)" }}
      >
        Öppna i helskärm ↗
      </a>
    </PageHero>
    <div className="max-w-[1200px] mx-auto px-4 md:px-10 pb-10">
      <iframe
        src={XC_PLANNER_SRC}
        title="XC-planerare"
        allow="camera"
        className="w-full border border-[var(--border,#e2e8f0)] h-[calc(100dvh-var(--header-height,60px)-64px)] min-h-[560px]"
      />
    </div>
  </div>
);

export default XcPlanerareView;
