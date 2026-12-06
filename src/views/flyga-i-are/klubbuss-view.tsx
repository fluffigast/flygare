import React from "react";
import { useBusRules, useGlobalLivePreview } from "../../hooks/useCMS";
import { busRules as localBusRules } from "../../data/bus-rules";
import SEO from "../../components/seo";

const KlubbussView: React.FC = () => {
  const { data: cmsBusRules } = useBusRules(localBusRules);
  const liveBusRules = useGlobalLivePreview(cmsBusRules);
  const busRules = liveBusRules.rules?.length ? liveBusRules : localBusRules;

  return (
    <div className="w-full">
      <SEO
        title="Klubbuss & räddningsbåt"
        path="/flyga-i-are/klubbuss"
        description="Regler, avgifter och behörighet för Åre Skärm- och Drakflygklubbs klubbuss och räddningsbåt."
      />
      <section
        className="topo max-w-[900px] mx-auto px-4 md:px-14 pt-16 md:pt-24 pb-8"
        style={{ "--topo-position": "right top", "--topo-opacity": 0.06 } as React.CSSProperties}
      >
        <p className="section-index" data-reveal="1">Flyga i Åre</p>
        <h1
          className="font-serif font-bold leading-none mt-4 text-balance"
          style={{ fontSize: "clamp(36px, 4vw, 64px)", color: "var(--ink-2, #0f172b)", letterSpacing: "-0.02em" }}
          data-reveal="2"
        >
          Klubbuss & räddningsbåt
        </h1>
      </section>

      <div className="max-w-[900px] mx-auto px-4 md:px-14 pb-16">
        {busRules.intro && (
          <p
            className="text-base md:text-lg leading-relaxed mb-10 pl-5 border-l-2 border-[var(--accent,#3774a3)]"
            style={{ color: "var(--slate-3, #45556c)" }}
          >
            {typeof busRules.intro === "string"
              ? busRules.intro
              : busRules.intro?.root?.children?.map((b: any) => b.children?.map((c: any) => c.text ?? "").join("")).join("\n") ?? ""}
          </p>
        )}
        <ul className="flex flex-col border-t border-[var(--border,#e2e8f0)]">
          {busRules.rules.map((rule: any, i: number) => (
            <li
              key={i}
              className="grid grid-cols-[2.5rem_1fr] gap-3 items-baseline py-4 md:py-5 text-base leading-relaxed border-b border-[var(--border,#e2e8f0)]"
              style={{ color: "var(--slate-3, #45556c)" }}
            >
              <span
                aria-hidden="true"
                className="font-mono text-xs tracking-[0.14em] tabular-nums text-[var(--slate-2,#64758c)]"
              >
                {String(i + 1).padStart(2, "0")}
              </span>
              <span>{rule.text}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};

export default KlubbussView;
