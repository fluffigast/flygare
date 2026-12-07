import React from "react";
import { ExternalLinkIcon } from "lucide-react";
import SEO from "../../components/seo";

export const XC_PLANNER_SRC = "/xc-planerare/index.html";

const XcPlanerareView: React.FC = () => (
  <div className="w-full">
    <SEO
      title="XC-planerare"
      path="/flyga-i-are/xc-planerare"
      description="Planera en sträckflygning från Åre: bana, termik, vind längs rutten, luftrum, NOTAM, drönarzoner och export till instrumentet."
    />
    <section className="max-w-[1480px] mx-auto px-4 md:px-10 pt-8 md:pt-10 pb-4 flex flex-wrap items-end justify-between gap-4">
      <div>
        <p className="font-serif italic text-lg" style={{ color: "var(--slate, #62748e)" }}>Flyga i Åre</p>
        <h1
          className="font-serif font-bold leading-[0.96] tracking-tight mt-1"
          style={{ fontSize: "clamp(32px, 3.5vw, 52px)", color: "var(--ink-2, #0f172b)", letterSpacing: "-0.02em" }}
        >
          XC-planerare
        </h1>
        <p className="max-w-2xl mt-3 text-base leading-relaxed" style={{ color: "var(--slate-3, #45556c)" }}>
          Ett planeringsstöd – inte en ersättning för egen kontroll av NOTAM, luftrum och väder före start.
        </p>
      </div>
      <a
        href={XC_PLANNER_SRC}
        target="_blank"
        rel="noopener"
        className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold border border-[var(--border,#e2e8f0)] hover:bg-[var(--hero-accent)] hover:text-white transition-colors"
      >
        Öppna i helskärm <ExternalLinkIcon size={16} />
      </a>
    </section>
    <div className="max-w-[1480px] mx-auto md:px-10 md:pb-10">
      <iframe
        src={XC_PLANNER_SRC}
        title="XC-planerare"
        allow="camera"
        className="block w-full md:rounded-xl md:border border-[var(--border,#e2e8f0)] h-[100dvh] md:h-[calc(100dvh-var(--header-height,64px)-64px)] min-h-[560px]"
      />
    </div>
  </div>
);

export default XcPlanerareView;
