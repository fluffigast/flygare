import React from "react";
import { Link, useLocation } from "react-router";
import SEO from "../components/seo";
import PageHero from "../components/page-hero";

const NotFoundView: React.FC = () => {
  const { pathname } = useLocation();
  return (
    <div className="w-full">
      <SEO title="Sidan hittades inte" path={pathname} noindex />
      <PageHero eyebrow="Fel 404" title="Sidan hittades inte" lead="Sidan du letar efter finns inte eller har flyttats.">
        <Link to="/" className="text-base link-sweep" style={{ color: "var(--ink, #020618)" }}>
          Till startsidan &rarr;
        </Link>
      </PageHero>
    </div>
  );
};

export default NotFoundView;
