import React, { useEffect, useState } from "react";

type Props = {
  eyebrow: string;
  title: string;
  lead?: string;
  /** CMS-fält för klick-för-att-redigera i live preview */
  titleField?: string;
  leadField?: string;
  /** Metadata under rubriken, t.ex. status, typ och datum */
  children?: React.ReactNode;
};

/**
 * Delad sidhuvud för alla sektionssidor. Konsekvent typskala, eyebrow
 * och lead. Mjuk entrance-animation och editorial hairline-avslut.
 */
const PageHero: React.FC<Props> = ({ eyebrow, title, lead, titleField, leadField, children }) => {
  // Med reducerad rörelse startar innehållet i slutläget, så ingen övergång körs.
  const [mounted, setMounted] = useState(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  useEffect(() => {
    const t = requestAnimationFrame(() => setMounted(true));
    return () => cancelAnimationFrame(t);
  }, []);

  const easeStyle = (delayMs: number): React.CSSProperties => ({
    opacity: mounted ? 1 : 0,
    transform: mounted ? "translateY(0)" : "translateY(8px)",
    transition: `opacity 480ms cubic-bezier(.2,.65,.3,1) ${delayMs}ms, transform 480ms cubic-bezier(.2,.65,.3,1) ${delayMs}ms`,
  });

  return (
    <section
      className="topo max-w-[1200px] mx-auto px-4 md:px-10 pt-12 md:pt-[100px] pb-8 md:pb-10"
      style={{ "--topo-position": "right top", "--topo-opacity": 0.06 } as React.CSSProperties}
    >
      <div className="flex items-center gap-3" style={easeStyle(0)}>
        <span
          className="inline-block w-6 h-px"
          style={{ background: "var(--hero-accent, #3774a3)" }}
          aria-hidden="true"
        />
        <p
          className="font-serif italic font-normal leading-none"
          style={{ fontSize: "clamp(24px, 2.5vw, 40px)", color: "var(--ink-2, #0f172b)" }}
        >
          {eyebrow}
        </p>
      </div>
      <h1
        className="font-serif font-bold mt-4 leading-[0.96]"
        style={{
          fontSize: "clamp(40px, 6vw, 96px)",
          color: "var(--ink-2, #0f172b)",
          letterSpacing: "-0.02em",
          paddingBottom: "0.08em",
          textWrap: "balance" as React.CSSProperties["textWrap"],
          ...easeStyle(70),
        }}
        data-payload-field={titleField}
      >
        {title}
      </h1>
      {lead && (
        <p
          className="max-w-[68ch] mt-5 text-base md:text-lg leading-relaxed"
          style={{ color: "var(--slate-3, #45556c)", ...easeStyle(140) }}
          data-payload-field={leadField}
        >
          {lead}
        </p>
      )}
      {children && (
        <div className="flex flex-wrap items-center gap-3 mt-6" style={easeStyle(170)}>
          {children}
        </div>
      )}
      <div
        className="mt-10 md:mt-12 h-px w-full"
        style={{ background: "var(--border, #e2e8f0)", ...easeStyle(200) }}
        aria-hidden="true"
      />
    </section>
  );
};

export default PageHero;
