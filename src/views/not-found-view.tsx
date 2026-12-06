import React from "react";
import { Link, useLocation } from "react-router";
import SEO from "../components/seo";

const NotFoundView: React.FC = () => {
  const { pathname } = useLocation();
  return (
    <div className="w-full max-w-[1200px] mx-auto px-4 md:px-10 pt-16 md:pt-24 pb-24 flex flex-col gap-6">
      <SEO title="Sidan hittades inte" path={pathname} noindex />
      <h1
        className="font-serif font-bold leading-[0.96] tracking-tight"
        style={{ fontSize: "clamp(36px, 4vw, 64px)", color: "var(--ink-2, #0f172b)", letterSpacing: "-0.02em" }}
      >
        Sidan hittades inte
      </h1>
      <p className="text-base md:text-lg leading-relaxed max-w-[720px]" style={{ color: "var(--slate, #62748e)" }}>
        Sidan du letar efter finns inte eller har flyttats.
      </p>
      <Link to="/" className="self-start text-base underline hover:opacity-70 transition-opacity" style={{ color: "var(--ink, #020618)" }}>
        Till startsidan
      </Link>
    </div>
  );
};

export default NotFoundView;
