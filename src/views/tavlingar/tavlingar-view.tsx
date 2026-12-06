import React from "react";
import { Link } from "react-router";
import { competitions as localCompetitions } from "../../data/competitions";
import { useCompetitions } from "../../hooks/useCMS";
import SEO from "../../components/seo";
import SubnavGrid from "../../components/subnav-grid";
import PageHero from "../../components/page-hero";

/** Extract plain text from a Lexical richText object or return string as-is */
function richTextToString(value: any): string {
  if (typeof value === "string") return value;
  if (value?.root?.children) {
    return value.root.children
      .map((block: any) =>
        block.children?.map((child: any) => child.text ?? "").join("") ?? ""
      )
      .join("\n");
  }
  return "";
}

const TavlingarView: React.FC = () => {
  const { data: competitions } = useCompetitions([...localCompetitions]);

  return (
    <div className="w-full">
      <SEO
        title="Tävlingar"
        path="/tavlingar"
        description="Klubbens tävlingar: Åre PPC, Topplandning, Sverige Cup, tävlingsstipendium. Anmälan, resultat och vinnare per år."
      />
      <PageHero
        eyebrow="Tävlingar"
        title="Tävla och utmana dig själv"
        lead="Från distansrekord till första topplandningen — det finns alltid något att jaga."
      />

      <SubnavGrid sectionPath="/tavlingar" />

      <div className="max-w-[1200px] mx-auto px-4 md:px-10 pb-16 pt-6">
        {competitions.map((comp: any, i: number) => (
          <section
            key={comp.name}
            className="py-10"
            style={i > 0 ? { borderTop: "1px solid var(--border, #e2e8f0)" } : undefined}
          >
            <span className="section-index" aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>
            <div className="flex flex-wrap gap-x-4 gap-y-2 items-center mt-3 mb-2">
              <h2 data-payload-field="name" className="font-serif font-bold text-[22px] md:text-[26px] leading-tight" style={{ color: "var(--ink-2, #0f172b)" }}>
                {comp.slug ? (
                  <Link to={`/tavlingar/${comp.slug}`} className="link-sweep">{comp.name}</Link>
                ) : (
                  comp.name
                )}
              </h2>
              <span className="font-mono text-[11px] uppercase tracking-[0.1em] px-2 py-0.5" style={{ border: "1px solid var(--slate-2, #64758c)", color: "var(--slate-3, #45556c)" }}>
                {comp.status}
              </span>
            </div>
            <p className="font-serif italic text-sm mb-4" style={{ color: "var(--slate, #62748e)" }}>
              {comp.subtitle}
            </p>
            <p data-payload-field="description" className="max-w-[68ch] text-base leading-relaxed mb-6" style={{ color: "var(--slate-3, #45556c)" }}>
              {richTextToString(comp.description)}
            </p>

            {"winners" in comp && comp.winners && (
              <div className="w-full overflow-x-auto" style={{ border: "1px solid var(--border, #e2e8f0)", borderTop: "2px solid var(--ink-2, #0f172b)" }}>
                <table className="w-full text-sm" style={{ borderCollapse: "collapse" }}>
                  <thead>
                    <tr className="text-left uppercase font-mono text-[0.68rem] tracking-[0.14em]" style={{ color: "var(--slate-3, #45556c)", background: "var(--sky, #eef4f8)", borderBottom: "1px solid var(--border, #e2e8f0)" }}>
                      <th scope="col" className="py-3 px-4 font-semibold">År</th>
                      <th scope="col" className="py-3 px-4 font-semibold">Vinnare</th>
                      <th scope="col" className="py-3 px-4 font-semibold">Resultat</th>
                    </tr>
                  </thead>
                  <tbody>
                    {comp.winners.map((winner: any, wi: number) => (
                      <tr key={winner.year} className={`transition-colors hover:bg-[var(--sky,#eef4f8)] ${wi % 2 === 1 ? "bg-[#fafbfc]" : ""}`} style={{ borderTop: wi > 0 ? "1px solid var(--border, #e2e8f0)" : undefined }}>
                        <td className="py-3 px-4 font-mono tabular-nums" style={{ color: "var(--ink-2, #0f172b)" }}>{winner.year}</td>
                        <td className="py-3 px-4" style={{ color: "var(--ink-2, #0f172b)" }}>{winner.name}</td>
                        <td className="py-3 px-4 font-mono tabular-nums" style={{ color: "var(--slate-3, #45556c)" }}>{"result" in winner ? winner.result : ""}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        ))}
      </div>
    </div>
  );
};

export default TavlingarView;
