import React, { useMemo } from "react";
import { Link } from "react-router";
import { useDocuments } from "../../hooks/useCMS";
import { cmsMediaUrl } from "../../lib/cms";
import SEO from "../../components/seo";
import PageHero from "../../components/page-hero";

// Dokumentarkiv per pptx. Grupperas per kategori (Årsmöte / Stadgar / Övrigt),
// sedan sorterat på år (nyast först) inom varje grupp.
const CATEGORY_ORDER = ["arsmote", "stadgar", "ovrigt"] as const;
const CATEGORY_LABEL: Record<string, string> = {
  arsmote: "Årsmötesprotokoll",
  stadgar: "Stadgar",
  ovrigt: "Övriga dokument",
};

const DokumentView: React.FC = () => {
  const { data: documents, loading } = useDocuments([]);

  const groups = useMemo(() => {
    const byCat = new Map<string, any[]>();
    for (const doc of documents as any[]) {
      const cat = doc?.category ?? "ovrigt";
      if (!byCat.has(cat)) byCat.set(cat, []);
      byCat.get(cat)!.push(doc);
    }
    const ordered = CATEGORY_ORDER.filter((k) => byCat.has(k)).map((k) => ({
      key: k,
      label: CATEGORY_LABEL[k],
      docs: (byCat.get(k) ?? []).sort((a, b) => (b.year ?? 0) - (a.year ?? 0)),
    }));
    // Om admin skapar en oväntad kategori: falla ihop under "Övrigt".
    const knownKeys = new Set(CATEGORY_ORDER as unknown as string[]);
    const extras = [...byCat.entries()].filter(([k]) => !knownKeys.has(k)).flatMap(([, v]) => v);
    if (extras.length) {
      const ovrigt = ordered.find((g) => g.key === "ovrigt");
      if (ovrigt) ovrigt.docs.push(...extras);
      else ordered.push({ key: "ovrigt", label: CATEGORY_LABEL.ovrigt, docs: extras });
    }
    return ordered;
  }, [documents]);

  return (
    <div className="w-full">
      <SEO
        title="Dokumentarkiv"
        path="/ovrigt/dokument"
        description="Dokumentarkiv — stadgar, årsmötesprotokoll och andra PDF-dokument från Åre Skärm- och Drakflygklubb."
      />
      <PageHero
        eyebrow="Övrigt"
        title="Dokumentarkiv"
        lead="Stadgar, årsmötesprotokoll och andra klubbdokument."
      />

      <div className="max-w-[1200px] mx-auto px-4 md:px-10 pb-16">
        {loading && <p className="text-sm" style={{ color: "var(--slate, #62748e)" }}>Laddar…</p>}
        {!loading && (documents as any[]).length === 0 && (
          <p className="topo flex flex-wrap items-center gap-3 px-5 py-8 text-sm border border-dashed border-[var(--slate-2,#64758c)]/50" style={{ color: "var(--slate-3, #45556c)", "--topo-opacity": 0.05 } as React.CSSProperties}>
            <span className="shrink-0 w-[7px] h-[7px] rotate-45 border border-[var(--accent,#3774a3)]" aria-hidden="true" />
            Inga dokument publicerade ännu.
            <Link to="/kontakt" className="ml-auto link-sweep font-semibold" style={{ color: "var(--ink, #020618)" }}>Kontakta klubben &rarr;</Link>
          </p>
        )}

        {!loading && groups.map((group) => (
          <section
            key={group.key}
            className="pt-8 mt-8"
            style={{ borderTop: "1px solid var(--border, #e2e8f0)" }}
          >
            <h2
              className="font-serif font-bold text-xl md:text-[28px] leading-none mb-5"
              style={{ color: "var(--ink-2, #0f172b)" }}
            >
              {group.label}
            </h2>
            <div className="flex flex-col gap-3">
              {group.docs.map((doc: any) => (
                <a
                  key={doc.id ?? doc.title}
                  href={cmsMediaUrl(doc.file?.url) ?? "#"}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex justify-between items-center p-4 md:p-5 border border-[var(--border,#e2e8f0)] border-l-2 border-l-[var(--border,#e2e8f0)] transition-colors hover:bg-[var(--sky,#eef4f8)] hover:border-l-[var(--accent,#3774a3)]"
                >
                  <div className="flex flex-col gap-1 min-w-0">
                    <p
                      data-payload-field="title"
                      className="text-sm font-semibold truncate"
                      style={{ color: "var(--ink, #020618)" }}
                    >
                      {doc.title}
                    </p>
                    {doc.year && (
                      <p className="text-xs font-mono tabular-nums tracking-[0.1em]" style={{ color: "var(--accent-strong, #2a5c82)" }}>
                        {doc.year}
                      </p>
                    )}
                  </div>
                  <span className="text-sm font-semibold shrink-0 ml-4 link-sweep" style={{ color: "var(--accent-strong, #2a5c82)" }}>
                    Ladda ner ↓<span className="sr-only"> (öppnas i ny flik)</span>
                  </span>
                </a>
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
};

export default DokumentView;
