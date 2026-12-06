import React from "react";
import { Link } from "react-router";
import SEO from "../../components/seo";
import PageHero from "../../components/page-hero";

type Topic = {
  title: string;
  description: string;
  to?: string;
  href?: string;
};

const TOPICS: Topic[] = [
  {
    title: "Foton",
    description: "Bilder från klubbens flygningar och evenemang, sorterade per år.",
    to: "/ovrigt/foton",
  },
  {
    title: "Dokumentarkiv",
    description: "Stadgar, protokoll och styrelsedokument — ladda ner som PDF.",
    to: "/ovrigt/dokument",
  },
  {
    title: "Skärmflygförbundet",
    description: "Nationella regler, licens, utbildning och tävlingar hos SSFF.",
    href: "https://www.paragliding.se",
  },
];

const OvrigtView: React.FC = () => (
  <div className="w-full relative">
    <SEO
      title="Övrigt"
      path="/ovrigt"
      description="Foton, dokumentarkiv och länkar till Skärmflygförbundet för Åre Skärm- och Drakflygklubb."
    />
    <PageHero eyebrow="Övrigt" title="Material och länkar" />

    <section className="max-w-[1200px] mx-auto px-4 md:px-10 pb-16 md:pb-24">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 md:gap-6">
        {TOPICS.map((topic, ti) => {
          const content = (
            <>
              <span className="section-index mb-4" aria-hidden="true">{String(ti + 1).padStart(2, "0")}</span>
              <h2 className="font-serif font-bold text-[22px] md:text-[26px] leading-tight mb-3 flex items-baseline gap-2" style={{ color: "var(--ink-2, #0f172b)" }}>
                {topic.title}
                {topic.href ? <><span aria-hidden="true">↗</span><span className="sr-only"> (öppnas i ny flik)</span></> : <span className="info-card-arrow" aria-hidden="true">→</span>}
              </h2>
              <p className="text-sm leading-relaxed" style={{ color: "var(--slate-3, #45556c)" }}>
                {topic.description}
              </p>
            </>
          );
          const className = "info-card-lift flex flex-col p-6 md:p-7 bg-[var(--paper,#fafbfc)] border border-[var(--border,#e2e8f0)] border-t-2 border-t-[var(--ink-2,#0f172b)] transition-colors hover:bg-white hover:border-t-[var(--accent,#3774a3)]";
          return topic.href ? (
            <a key={topic.title} href={topic.href} target="_blank" rel="noopener noreferrer" className={className}>
              {content}
            </a>
          ) : (
            <Link key={topic.title} to={topic.to!} className={className}>
              {content}
            </Link>
          );
        })}
      </div>
    </section>
  </div>
);

export default OvrigtView;
