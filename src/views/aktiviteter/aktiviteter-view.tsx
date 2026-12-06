import React from "react";
import { Link } from "react-router";
import { format } from "date-fns";
import { sv } from "date-fns/locale";
import { useActivities } from "../../hooks/useCMS";
import SEO from "../../components/seo";
import SubnavGrid from "../../components/subnav-grid";
import PageHero from "../../components/page-hero";

// Samma etiketter som select-options för `type` i cms/src/collections/Activities.ts.
const TYPE_LABELS: Record<string, string> = {
  kalender: "Kalender",
  klubbresa: "Klubbresa",
  arsmote: "Årsmöte",
  ovrigt: "Övrigt",
};

const AktiviteterView: React.FC = () => {
  const { data: activities, loading } = useActivities([]);

  return (
    <div className="w-full">
      <SEO
        title="Aktiviteter"
        path="/aktiviteter"
        description="Klubbens aktiviteter: kalender, klubbresor, årsmöten och övriga sammankomster."
      />
      <PageHero
        eyebrow="Aktiviteter"
        title="Klubbens aktiviteter"
        lead="Kalender, klubbresor, årsmöten och övriga sammankomster."
      />

      <SubnavGrid sectionPath="/aktiviteter" />

      <div className="max-w-[1200px] mx-auto px-4 md:px-10 pb-16 pt-6">
        {loading && <p className="text-sm" style={{ color: "var(--slate, #62748e)" }}>Laddar…</p>}
        {!loading && activities.length === 0 && (
          <p className="flex flex-wrap items-center gap-3 px-5 py-8 text-sm border border-dashed border-[var(--border,#e2e8f0)]" style={{ color: "var(--slate-3, #45556c)" }}>
            <span className="shrink-0 w-[7px] h-[7px] rotate-45 border border-[var(--slate-2,#64758c)]" aria-hidden="true" />
            Inga aktiviteter publicerade ännu.
            <Link to="/nyheter" className="ml-auto link-sweep font-semibold" style={{ color: "var(--ink, #020618)" }}>Senaste nytt &rarr;</Link>
          </p>
        )}
        <div className="flex flex-col gap-4">
          {activities.map((activity: any) => (
            <Link
              key={activity.id ?? activity.slug}
              to={`/aktiviteter/${activity.slug}`}
              className="group flex flex-col gap-2 p-5 border border-[var(--border,#e2e8f0)] border-l-2 border-l-[var(--border,#e2e8f0)] transition-colors hover:bg-[var(--sky,#fafbfc)] hover:border-l-[var(--accent,#3774a3)]"
            >
              <div className="flex gap-3 items-center">
                <h3 className="font-serif font-bold text-base text-[var(--ink,#020618)] transition-colors group-hover:text-[var(--accent,#3774a3)]">
                  {activity.title}
                </h3>
                <span className="badge">
                  {TYPE_LABELS[activity.type] ?? activity.type}
                </span>
              </div>
              <p className="font-mono text-xs tabular-nums" style={{ color: "var(--slate-3, #45556c)" }}>
                {activity.date ? format(new Date(activity.date), "d MMMM yyyy", { locale: sv }) : ""}
              </p>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
};

export default AktiviteterView;
