import React from "react";
import { useBusRules, useGlobalLivePreview } from "../../hooks/useCMS";
import { busRules as localBusRules } from "../../data/bus-rules";
import SEO from "../../components/seo";
import PageHero from "../../components/page-hero";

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
      <PageHero eyebrow="Flyga i Åre" title="Klubbuss & räddningsbåt" />

      <div className="max-w-[1200px] mx-auto px-4 md:px-10 pb-16">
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
