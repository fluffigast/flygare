import React from "react";
import { Link, useLocation } from "react-router";
import SEO from "../components/seo";

const NotFoundView: React.FC = () => {
  const { pathname } = useLocation();
  return (
    <div
      className="topo w-full max-w-[1200px] mx-auto px-4 md:px-10 pt-16 md:pt-24 pb-24 flex flex-col gap-6"
      style={{ "--topo-position": "center", "--topo-opacity": 0.09 } as React.CSSProperties}
    >
      <SEO title="Sidan hittades inte" path={pathname} noindex />
      <div className="flex items-center gap-4" aria-hidden="true">
        <span
          className="data-num leading-none select-none"
          style={{ fontSize: "clamp(88px, 14vw, 200px)", color: "transparent", WebkitTextStroke: "1.5px var(--accent, #3774a3)" }}
          data-reveal="1"
        >
          404
        </span>
        <svg viewBox="0 0 48 48" className="w-10 h-10 md:w-14 md:h-14 shrink-0" fill="none" stroke="var(--accent, #3774a3)" strokeWidth="1.5" data-reveal="2">
          <circle cx="24" cy="24" r="21" />
          <path d="M24 3v6M24 39v6M3 24h6M39 24h6" />
          <path d="M24 12l5 12-5 12-5-12z" fill="var(--accent, #3774a3)" fillOpacity="0.15" transform="rotate(38 24 24)" />
        </svg>
      </div>
      <h1
        className="font-serif font-bold leading-[0.96] tracking-tight"
        style={{ fontSize: "clamp(36px, 4vw, 64px)", color: "var(--ink-2, #0f172b)", letterSpacing: "-0.02em" }}
        data-reveal="2"
      >
        Sidan hittades inte
      </h1>
      <p className="text-base md:text-lg leading-relaxed max-w-[720px]" style={{ color: "var(--slate-3, #45556c)" }} data-reveal="3">
        Sidan du letar efter finns inte eller har flyttats.
      </p>
      <Link
        to="/"
        className="self-start text-base underline underline-offset-4 decoration-1 text-[var(--ink,#020618)] transition-colors hover:text-[var(--accent-strong,#2a5c82)]"
        data-reveal="4"
      >
        Till startsidan
      </Link>
    </div>
  );
};

export default NotFoundView;
