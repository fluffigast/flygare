import React from "react";
import { Link, useParams } from "react-router";
import { format } from "date-fns";
import { sv } from "date-fns/locale";
import { useActivities } from "../../hooks/useCMS";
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

// Samma etiketter som select-options för `type` i cms/src/collections/Activities.ts.
const TYPE_LABELS: Record<string, string> = {
  kalender: "Kalender",
  klubbresa: "Klubbresa",
  arsmote: "Årsmöte",
  ovrigt: "Övrigt",
};

const AktivitetSingleView: React.FC = () => {
  const { slug } = useParams();
  const { data: activities, loading } = useActivities([]);

  const activity = activities.find((a: any) => a.slug === slug);

  if (loading) {
    return (
      <div className="w-full px-4 py-16">
        <p style={{ color: "var(--slate, #62748e)" }}>Laddar...</p>
      </div>
    );
  }

  if (!activity) {
    return (
      <div className="w-full max-w-[900px] mx-auto px-4 md:px-14 pt-16 md:pt-24 pb-16 flex flex-col gap-6">
        <SEO title="Aktiviteten hittades inte" path={`/aktiviteter/${slug ?? ""}`} noindex />
        <h1
          className="font-serif font-bold leading-[0.96] tracking-tight"
          style={{ fontSize: "clamp(36px, 4vw, 64px)", color: "var(--ink-2, #0f172b)", letterSpacing: "-0.02em" }}
        >
          Aktiviteten hittades inte
        </h1>
        <Link to="/aktiviteter" className="text-base underline hover:opacity-70 transition-opacity" style={{ color: "var(--ink, #020618)" }}>
          Tillbaka till aktiviteter
        </Link>
      </div>
    );
  }

  const bodyText = richTextToString(activity.body ?? activity.description ?? "");

  return (
    <div className="w-full">
      <SEO
        title={activity.title}
        path={`/aktiviteter/${slug ?? ""}`}
        description={bodyText.slice(0, 155) || `Aktivitet i Åre Skärm- och Drakflygklubb: ${activity.title}.`}
        type="article"
      />
      <section
        className="topo max-w-[900px] mx-auto px-4 md:px-14 pt-16 md:pt-24 pb-10"
        style={{ "--topo-position": "right top", "--topo-opacity": 0.06 } as React.CSSProperties}
      >
        <Link to="/aktiviteter" className="text-sm mb-4 inline-block hover:underline" style={{ color: "var(--slate, #62748e)" }}>
          &larr; Aktiviteter
        </Link>
        <div className="flex gap-3 items-center mb-2">
          <h1
            className="font-serif font-bold leading-[0.96] tracking-tight"
            style={{ fontSize: "clamp(36px, 4vw, 64px)", color: "var(--ink-2, #0f172b)", letterSpacing: "-0.02em" }}
          >
            {activity.title}
          </h1>
        </div>
        <div className="flex gap-3 items-center mt-4">
          <span className="font-mono text-[11px] uppercase tracking-[0.1em] px-2 py-0.5" style={{ border: "1px solid var(--slate-2, #64758c)", color: "var(--slate-3, #45556c)" }}>
            {TYPE_LABELS[activity.type] ?? activity.type}
          </span>
          <span className="font-mono text-xs uppercase tabular-nums tracking-[0.1em]" style={{ color: "var(--accent-strong, #2a5c82)" }}>
            {activity.date ? format(new Date(activity.date), "d MMMM yyyy", { locale: sv }) : ""}
          </span>
        </div>
      </section>

      <div className="max-w-[900px] mx-auto px-4 md:px-14 pb-16">
        {bodyText.split("\n\n").filter((p: string) => p.trim()).map((p: string, i: number) => (
          <p
            key={i}
            className="max-w-[68ch] text-base md:text-[17px] leading-[1.75] mb-5"
            style={{ color: "var(--slate-3, #45556c)" }}
          >
            {p}
          </p>
        ))}
      </div>
    </div>
  );
};

export default AktivitetSingleView;
