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
            className="font-serif italic text-xl md:text-2xl leading-[1.3] mb-10 max-w-[720px]"
            style={{ color: "var(--ink-2, #0f172b)" }}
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
              className="grid grid-cols-[1.25rem_1fr] gap-3 items-baseline py-4 md:py-5 text-base leading-relaxed border-b border-[var(--border,#e2e8f0)]"
              style={{ color: "var(--slate-3, #45556c)" }}
            >
              <span aria-hidden="true" className="block w-3 h-px self-start mt-[0.8em] bg-[var(--slate-2,#64758c)]" />
              <span>{rule.text}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};

export default KlubbussView;
