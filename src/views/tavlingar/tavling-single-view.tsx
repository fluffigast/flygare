import React from "react";
import { useParams } from "react-router";
import { useCompetitions } from "../../hooks/useCMS";
import PageView from "../page/page-view";
import SEO from "../../components/seo";

function richTextToString(value: any): string {
  if (typeof value === "string") return value;
  if (value?.root?.children) {
    return value.root.children
      .map((block: any) =>
        block.children?.map((child: any) => child.text ?? "").join("") ?? ""
      )
      .join("\n\n");
  }
  return "";
}

// Om en Competitions-rad har matchande slug: rendra tävlingsdetalj (namn,
// beskrivning, ev. anmälan-länk, vinnare-tabell). Annars: falla tillbaka på
// PageView så platshållar-sidan (pages.ts / seeded Pages-entry) visas.
const TavlingSingleView: React.FC = () => {
  const { slug } = useParams();
  const { data: competitions, loading } = useCompetitions([]);
  const comp = (competitions as any[]).find((c) => c.slug === slug);

  if (loading) {
    return (
      <div className="max-w-2xl px-4 py-16 w-full">
        <p style={{ color: "var(--slate, #62748e)" }}>Laddar…</p>
      </div>
    );
  }

  if (!comp) return <PageView />;

  const description = richTextToString(comp.description);
  const paragraphs = description.split("\n\n").filter((p) => p.trim());

  return (
    <div className="w-full">
      <SEO title={comp.name} path={`/tavlingar/${slug}`} description={paragraphs[0]} />
      <section
        className="topo max-w-[900px] mx-auto px-4 md:px-14 pt-16 md:pt-24 pb-10"
        style={{ "--topo-position": "right top", "--topo-opacity": 0.06 } as React.CSSProperties}
      >
        <p
          className="font-serif italic leading-none mb-3.5"
          style={{ fontSize: "clamp(20px, 2.4vw, 32px)", color: "var(--slate, #62748e)" }}
        >
          Tävling
        </p>
        <div className="flex items-baseline gap-3">
          <h1
            className="font-serif font-bold leading-[0.96] tracking-tight"
            style={{
              fontSize: "clamp(36px, 4vw, 64px)",
              color: "var(--ink-2, #0f172b)",
              letterSpacing: "-0.02em",
            }}
            data-payload-field="name"
          >
            {comp.name}
          </h1>
          <span
            className="font-mono text-[11px] uppercase tracking-[0.1em] px-2 py-0.5"
            style={{ border: "1px solid var(--slate-2, #64758c)", color: "var(--slate-3, #45556c)" }}
          >
            {comp.status}
          </span>
        </div>
        {comp.subtitle && (
          <p
            className="font-serif italic text-base md:text-lg mt-4"
            style={{ color: "var(--slate, #62748e)" }}
            data-payload-field="subtitle"
          >
            {comp.subtitle}
          </p>
        )}
      </section>

      <div className="max-w-[900px] mx-auto px-4 md:px-14 pb-16">
        {paragraphs.length > 0 && (
          <div className="mb-10" data-payload-field="description">
            {paragraphs.map((p, i) => (
              <p key={i} className="text-base leading-relaxed mb-4" style={{ color: "var(--slate-3, #45556c)" }}>
                {p}
              </p>
            ))}
          </div>
        )}

        {comp.signupUrl && (
          <a
            href={comp.signupUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center font-semibold text-sm text-white rounded-full mb-10"
            style={{ background: "var(--ink, #020618)", padding: "9px 22px" }}
          >
            Till anmälan ↗
          </a>
        )}

        {(comp.rules?.length ?? 0) > 0 && (
          <section className="mb-10" style={{ borderTop: "1px solid var(--border, #e2e8f0)", paddingTop: 24 }}>
            <h2
              className="font-serif font-bold text-xl md:text-[28px] leading-none mb-5"
              style={{ color: "var(--ink-2, #0f172b)" }}
            >
              Regler
            </h2>
            <ul className="flex flex-col gap-2 list-disc pl-5">
              {comp.rules.map((r: any, i: number) => (
                <li key={i} className="text-sm leading-relaxed" style={{ color: "var(--slate-3, #45556c)" }}>
                  {r.text}
                </li>
              ))}
            </ul>
          </section>
        )}

        {(comp.winners?.length ?? 0) > 0 && (
          <section style={{ borderTop: "1px solid var(--border, #e2e8f0)", paddingTop: 24 }}>
            <h2
              className="font-serif font-bold text-xl md:text-[28px] leading-none mb-5"
              style={{ color: "var(--ink-2, #0f172b)" }}
            >
              Tävlingsresultat
            </h2>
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
                  {[...comp.winners]
                    .sort((a: any, b: any) => (b.year ?? 0) - (a.year ?? 0))
                    .map((w: any, wi: number) => (
                      <tr key={`${w.year}-${w.name}`} className={`transition-colors hover:bg-[var(--sky,#eef4f8)] ${wi % 2 === 1 ? "bg-[#fafbfc]" : ""}`} style={{ borderTop: wi > 0 ? "1px solid var(--border, #e2e8f0)" : undefined }}>
                        <td className="py-3 px-4 font-mono tabular-nums" style={{ color: "var(--ink-2, #0f172b)" }}>{w.year}</td>
                        <td className="py-3 px-4" style={{ color: "var(--ink-2, #0f172b)" }}>{w.name}</td>
                        <td className="py-3 px-4 font-mono tabular-nums" style={{ color: "var(--slate-3, #45556c)" }}>{w.result}</td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </section>
        )}
      </div>
    </div>
  );
};

export default TavlingSingleView;
