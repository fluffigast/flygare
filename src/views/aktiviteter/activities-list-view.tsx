import React, { useMemo } from "react";
import { Link } from "react-router";
import { format } from "date-fns";
import { sv } from "date-fns/locale";
import { useActivitiesByType } from "../../hooks/useCMS";
import SEO from "../../components/seo";
import PageHero from "../../components/page-hero";

type ActivityType = "kalender" | "klubbresa" | "arsmote" | "ovrigt";

const HEADINGS: Record<ActivityType, { eyebrow: string; title: string; empty: string; onward: { to: string; label: string } }> = {
  kalender: {
    eyebrow: "Året runt",
    title: "Kalender",
    empty: "Inga aktiviteter publicerade ännu.",
    onward: { to: "/nyheter", label: "Senaste nytt" },
  },
  klubbresa: {
    eyebrow: "Reser tillsammans",
    title: "Klubbresor",
    empty: "Inga klubbresor publicerade ännu.",
    onward: { to: "/nyheter", label: "Senaste nytt" },
  },
  arsmote: {
    eyebrow: "Årsmötesdokument",
    title: "Årsmöten",
    empty: "Inga årsmöten publicerade ännu.",
    onward: { to: "/ovrigt/dokument", label: "Dokumentarkiv" },
  },
  ovrigt: {
    eyebrow: "Övrigt",
    title: "Övriga klubbaktiviteter",
    empty: "Inga aktiviteter publicerade ännu.",
    onward: { to: "/nyheter", label: "Senaste nytt" },
  },
};

const ActivitiesListView: React.FC<{ type: ActivityType; groupByYear?: boolean }> = ({
  type,
  groupByYear = false,
}) => {
  const { data: activities, loading } = useActivitiesByType(type, []);
  const h = HEADINGS[type];

  const grouped = useMemo(() => {
    if (!groupByYear) return null;
    const byYear = new Map<number, any[]>();
    for (const a of activities as any[]) {
      const year = a?.date ? new Date(a.date).getFullYear() : 0;
      if (!byYear.has(year)) byYear.set(year, []);
      byYear.get(year)!.push(a);
    }
    return [...byYear.entries()].sort((a, b) => b[0] - a[0]);
  }, [activities, groupByYear]);

  const renderRow = (a: any) => (
    <Link
      key={a.id ?? a.slug}
      to={`/aktiviteter/${a.slug}`}
      className="group flex items-start justify-between gap-6 p-5 border border-[var(--border,#e2e8f0)] border-l-2 border-l-[var(--border,#e2e8f0)] transition-colors hover:bg-[var(--sky,#eef4f8)] hover:border-l-[var(--accent,#3774a3)]"
    >
      <div className="flex-1 min-w-0">
        <h3
          className="font-serif font-bold text-base"
          style={{ color: "var(--ink, #020618)" }}
        >
          {a.title}
        </h3>
        {a.location && (
          <p className="text-xs mt-1" style={{ color: "var(--slate, #62748e)" }}>
            {a.location}
          </p>
        )}
      </div>
      <div className="shrink-0 text-right">
        <p className="font-mono text-xs uppercase tabular-nums tracking-[0.1em]" style={{ color: "var(--accent-strong, #2a5c82)" }}>
          {a.date ? format(new Date(a.date), "d MMMM yyyy", { locale: sv }) : ""}
        </p>
      </div>
    </Link>
  );

  return (
    <div className="w-full">
      <SEO
        title={h.title}
        path={`/aktiviteter/${type === "klubbresa" ? "klubbresor" : type === "arsmote" ? "arsmoten" : type === "ovrigt" ? "ovriga-aktiviteter" : "kalender"}`}
        description={`${h.title} — ${h.eyebrow}.`}
      />
      <PageHero eyebrow={h.eyebrow} title={h.title} />

      <div className="max-w-[1200px] mx-auto px-4 md:px-10 pb-16">
        {loading && (
          <p className="text-sm" style={{ color: "var(--slate, #62748e)" }}>Laddar…</p>
        )}
        {!loading && (activities as any[]).length === 0 && (
          <p className="topo flex flex-wrap items-center gap-3 px-5 py-8 text-sm border border-dashed border-[var(--slate-2,#64758c)]/50" style={{ color: "var(--slate-3, #45556c)", "--topo-opacity": 0.05 } as React.CSSProperties}>
          <span className="shrink-0 w-[7px] h-[7px] rotate-45 border border-[var(--accent,#3774a3)]" aria-hidden="true" />
          {h.empty}
          <Link to={h.onward.to} className="ml-auto link-sweep font-semibold" style={{ color: "var(--ink, #020618)" }}>{h.onward.label} &rarr;</Link>
          </p>
        )}

        {!loading && grouped && (
          <div className="flex flex-col gap-10">
            {grouped.map(([year, rows]) => (
              <div key={year} className="flex flex-col gap-3">
                <h2
                  className="data-num text-xl md:text-[28px] leading-none"
                  style={{ color: "var(--ink-2, #0f172b)" }}
                >
                  {year || "Odaterat"}
                </h2>
                <div className="flex flex-col gap-3">{rows.map(renderRow)}</div>
              </div>
            ))}
          </div>
        )}

        {!loading && !grouped && (
          <div className="flex flex-col gap-3">
            {(activities as any[]).map(renderRow)}
          </div>
        )}
      </div>
    </div>
  );
};

export default ActivitiesListView;
