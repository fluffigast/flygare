import React, { useEffect, useState } from "react";
import { Link } from "react-router";
import { ArrowRightIcon } from "lucide-react";
import Header from "../../components/header";
import NewsSlider from "../../blocks/news-slider/news-slider";
import SafetyBanner from "../../blocks/safety-banner/safety-banner";
import WindWidget from "../../blocks/wind-widget/wind-widget";
import HolfuyWidget from "../../blocks/wind-widget/holfuy-widget";
import Footer from "../../components/footer";
import SEO from "../../components/seo";
import CountUp from "../../components/count-up";
import { useSiteSettings, useGlobalLivePreview } from "../../hooks/useCMS";

const INFO_CARDS = [
  {
    to: "/flyga-i-are/startplatser",
    title: "Startplatser",
    desc: "Etablerade start- och landningsplatser i Åreområdet med karta, koordinater och lokala förhållanden.",
    img: "/assets/takeoff-hero.jpg",
  },
  {
    to: "/flyga-i-are/klubbuss",
    title: "Klubbussen",
    desc: "Regler och avgifter. Fullvärdigt medlemskap krävs, max 4 passagerare.",
    img: "/assets/klubbussen.jpg",
  },
  {
    to: "/flyga-i-are/xc",
    title: "Cross country & luftrum",
    desc: "XC-rutiner, kontrollerat luftrum (ESNZ TMA), ATS-avtal och telefonnummer.",
    img: "/assets/luftrum.jpg",
  },
];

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

const localSiteSettings = {
  heroTagline: "Skandinaviens mest spektakulära flygplats",
  heroDescription: "Skärm- och drakflyg från Åreskutan",
  foundedYear: 1976,
  aboutTitle: "Välkommen till Åre Skärm- och Drakflygklubb!",
  aboutText: "Åre Skärm- och Drakflygklubb bildades 1976 som drakflygklubb och har sedan 1988 även omfattat skärmflyg. Med ca 100 aktiva medlemmar och 9 startplatser på Åreskutan är vi en av Sveriges mest aktiva flygklubbar.",
  statsMembers: "~100",
  statsDistanceRecord: "230 km",
  statsLaunchSites: "9",
};

const HomeView: React.FC = () => {
  const { data: site } = useSiteSettings(localSiteSettings);
  const liveSite = useGlobalLivePreview(site);

  const [heroIn, setHeroIn] = useState(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  useEffect(() => {
    const t = setTimeout(() => setHeroIn(true), 60);
    return () => clearTimeout(t);
  }, []);

  const aboutText = richTextToString(liveSite.aboutText);

  return (
    <div className="w-full overflow-x-clip">
      <SEO
        path="/"
        description="Skärm- och drakflyg från Åreskutan sedan 1976. 9 startplatser, aktivt klubbliv, tävlingar, distansflygning. Skandinaviens mest spektakulära flygplats."
      />
      <Header />
      <main id="main" tabIndex={-1} className="outline-none">

      {/* ═══ HERO ═══ */}
      <section
        className="relative w-full overflow-hidden"
        style={{ height: "clamp(420px, 72vh, 720px)", background: "#1a1e2a" }}
      >
        <img
          src="/assets/hero-paragliding.jpg"
          alt=""
          fetchPriority="high"
          decoding="async"
          className="absolute inset-0 w-full h-full object-cover object-center motion-safe:transition-transform motion-safe:duration-[8000ms] ease-out"
          style={{
            transform: heroIn ? "scale(1)" : "scale(1.04)",
          }}
          aria-hidden="true"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(to top, rgba(2,6,24,.92) 0%, rgba(2,6,24,.62) 34%, rgba(2,6,24,.16) 72%, rgba(2,6,24,.24) 100%), linear-gradient(to right, rgba(2,6,24,.38) 0%, rgba(2,6,24,0) 60%)",
          }}
        />
        <div className="absolute left-0 right-0 bottom-0 p-5 sm:p-8 md:p-14 lg:px-20 max-w-[1480px] mx-auto">
          <p
            className="font-serif italic text-white/85 mb-3 md:mb-4"
            style={{ fontSize: "clamp(18px, 1.6vw, 24px)", lineHeight: 1.2 }}
            data-payload-field="heroTagline"
            data-reveal="1"
          >
            {liveSite.heroTagline}
          </p>
          <h1
            data-reveal="2"
            className="font-serif font-bold text-white max-w-4xl"
            style={{
              fontSize: "clamp(44px, 5.5vw, 76px)",
              lineHeight: 1.04,
              letterSpacing: "-0.02em",
              paddingBottom: "0.08em",
              textWrap: "balance" as React.CSSProperties["textWrap"],
            }}
            data-payload-field="heroDescription"
          >
            {liveSite.heroDescription}
          </h1>
          <div
            data-reveal="3"
            className="flex justify-between items-center gap-4 mt-6 md:mt-9 pt-4 border-t border-white/25 text-white/85 text-[13px] tracking-[0.02em]"
          >
            <span className="inline-flex items-center gap-2 sm:gap-3">
              <span className="w-1.5 h-1.5 rounded-full bg-white/60" />
              Åreskutan, Jämtland
              {/* Koordinater från ARESKUTAN_LAT/LON i weather-forecast.tsx (63.4314, 13.0933) */}
              <span className="hidden md:inline font-mono text-[12px] text-white/70" aria-hidden="true">
                · 63°26′N 13°06′E · 1 420 m ö.h.
              </span>
            </span>
            <span className="hidden sm:block">Säsong 2026</span>
          </div>
        </div>
      </section>

      <SafetyBanner />

      {/* ═══ PRIO ROW ═══
          Pptx-listade startsida-block: Bli medlem, Flygregler,
          Nyheter, Aktuellt väder — placeras direkt efter hero.
          (Berg-silhuetten kommer från global PageBackdrop.) */}
      <section className="relative max-w-[1480px] mx-auto px-4 md:px-14 mt-8 md:mt-12">
        {/* Holfuy-stationerna är ofta nere; då visas inte blocket alls på startsidan. */}
        <HolfuyWidget
          hideWhenUnavailable
          wrap={(content) => (
            <div className="mb-8 md:mb-10">
              <div className="flex items-baseline justify-between mb-4">
                <h2 className="font-serif font-bold text-[26px] md:text-[32px] leading-none tracking-[-0.01em]" style={{ color: "var(--ink-2, #0f172b)" }}>
                  Vind nu
                </h2>
                <Link to="/flyga-i-are/vader" className="text-sm text-[var(--ink-2)] transition-colors hover:text-[var(--accent)]" style={{ borderBottom: "1px solid", paddingBottom: 2 }}>
                  Full prognos →
                </Link>
              </div>
              {content}
            </div>
          )}
        />
        <div className="grid grid-cols-1 md:grid-cols-[1.2fr_0.8fr] gap-8 md:gap-12">
          <WindWidget />
          <div className="flex flex-col gap-4 h-full">
            <Link
              to="/flyga-i-are/flygregler"
              className="group flex flex-1 items-start justify-between p-5 md:p-6 border border-[var(--border)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--ink)]"
            >
              <div className="flex-1">
                <p className="font-serif italic text-base mb-1" style={{ color: "var(--slate, #62748e)" }}>Viktigt</p>
                <p className="font-serif font-bold text-[22px] leading-tight text-[var(--ink)] transition-colors duration-200 group-hover:text-[var(--accent)]">Flygregler</p>
                <p className="text-sm mt-1 leading-relaxed" style={{ color: "var(--slate-3, #45556c)" }}>Läs innan du flyger i Åre.</p>
              </div>
              <span className="text-base ml-3 shrink-0 motion-safe:transition-transform duration-200 group-hover:translate-x-1.5" style={{ color: "var(--ink-2, #0f172b)" }} aria-hidden="true">&rarr;</span>
            </Link>
            <Link
              to="/bli-medlem"
              className="group flex flex-1 items-start justify-between p-5 md:p-6 border border-[var(--border)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--ink)]"
            >
              <div className="flex-1">
                <p className="font-serif font-bold text-[22px] leading-tight text-[var(--ink)] transition-colors duration-200 group-hover:text-[var(--accent)]">Bli medlem</p>
                <p className="text-sm mt-1 leading-relaxed" style={{ color: "var(--slate-3, #45556c)" }}>Startplatser, Draklanda, klubbussen.</p>
              </div>
              <span className="text-base ml-3 shrink-0 motion-safe:transition-transform duration-200 group-hover:translate-x-1.5" style={{ color: "var(--ink-2, #0f172b)" }} aria-hidden="true">&rarr;</span>
            </Link>
          </div>
        </div>
      </section>

      {/* ═══ NEWS ═══ */}
      <section data-reveal-scroll className="max-w-[1480px] mx-auto px-4 md:px-14 mt-14 md:mt-20">
        <div className="flex justify-between items-end mb-3">
          <h2 className="font-serif font-bold text-[26px] md:text-[32px] leading-none tracking-[-0.01em]" style={{ color: "var(--ink-2, #0f172b)" }}>
            Senaste nytt
          </h2>
          <Link to="/nyheter" className="text-sm text-[var(--ink-2)] transition-colors hover:text-[var(--accent)]" style={{ borderBottom: "1px solid", paddingBottom: 2 }}>
            Alla nyheter
          </Link>
        </div>
        <NewsSlider />
      </section>

      {/* ═══ WELCOME ROW ═══ */}
      <section className="relative max-w-[1480px] mx-auto px-4 md:px-14 mt-14 md:mt-20">
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] gap-0">
          <div
            data-reveal-scroll
            className="w-full bg-cover bg-center"
            style={{
              backgroundImage: "url(/assets/news-fjall.jpg)",
              aspectRatio: "840 / 462",
              minHeight: 160,
            }}
          />
          <div className="flex flex-col justify-center py-6 sm:py-8 lg:py-10 lg:px-14">
            <h2 className="font-serif font-bold text-[26px] md:text-[32px] leading-none tracking-[-0.01em] mb-[24px]" style={{ color: "var(--ink, #020618)", textWrap: "balance" as React.CSSProperties["textWrap"] }} data-payload-field="aboutTitle">
              {liveSite.aboutTitle}
            </h2>
            {aboutText && aboutText.split("\n\n").map((p: string, i: number) => (
              <p key={i} className="text-base leading-[24px] mb-[16px] last:mb-0 max-w-[52ch]" style={{ color: "var(--slate-3, #45556c)" }} {...(i === 0 ? { "data-payload-field": "aboutText" } : {})}>
                {p}
              </p>
            ))}
          </div>
        </div>
      </section>

      {/* ═══ STATS BAR ═══ */}
      <section data-reveal-scroll className="max-w-[1480px] mx-auto px-4 md:px-14 mt-14 md:mt-20">
        <div
          className="grid grid-cols-3 divide-x divide-[var(--border)] py-6 md:py-8"
          style={{ borderTop: "1px solid var(--ink-2, #0f172b)", borderBottom: "1px solid var(--border, #e2e8f0)" }}
        >
          {[
            { label: "Medlemmar", value: liveSite.statsMembers },
            { label: "Distansrekord", value: liveSite.statsDistanceRecord },
            { label: "Startplatser", value: liveSite.statsLaunchSites },
          ].map((stat) => (
            <div key={stat.label} className="flex flex-col items-center md:items-start gap-2 md:gap-3 px-2 md:px-10">
              <p className="data-num text-[26px] sm:text-4xl md:text-[56px] leading-none" style={{ color: "var(--ink-2, #0f172b)" }}>
                <CountUp value={stat.value} />
              </p>
              <p className="text-sm" style={{ color: "var(--slate-3, #45556c)" }}>{stat.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ═══ INFO CARDS ═══ */}
      <section data-reveal-scroll className="max-w-[1480px] mx-auto px-4 md:px-14 mt-14 md:mt-20">
        <div className="flex justify-between items-end mb-6">
          <h2 className="font-serif font-bold text-[26px] md:text-[32px] leading-none tracking-[-0.01em]" style={{ color: "var(--ink-2, #0f172b)" }}>
            Flyga i Åre
          </h2>
          <Link to="/flyga-i-are" className="text-sm text-[var(--ink-2)] transition-colors hover:text-[var(--accent)]" style={{ borderBottom: "1px solid", paddingBottom: 2 }}>
            Se all information
          </Link>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
          {INFO_CARDS.map((card) => (
            <Link key={card.to} to={card.to} className="info-card-lift group flex flex-col">
              <div className="overflow-hidden">
                <div
                  className="info-card-img w-full bg-cover bg-center"
                  style={{ backgroundImage: `url(${card.img})`, aspectRatio: "480 / 260", backgroundColor: "#f1f4f8" }}
                />
              </div>
              <div className="pt-5 pb-2 md:pr-5 flex flex-col gap-[12px]">
                <h3 className="self-start font-serif font-bold text-[22px] md:text-[26px] leading-[1.1] tracking-[-0.01em] text-[var(--ink)] transition-colors duration-200 group-hover:text-[var(--accent)]">{card.title}</h3>
                <p className="text-[16px] leading-[24px]" style={{ color: "var(--slate-3, #45556c)" }}>{card.desc}</p>
                <div className="info-card-arrow w-6 h-6 grid place-items-center" style={{ color: "var(--ink, #020618)" }}>
                  <ArrowRightIcon size={18} strokeWidth={1.4} />
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      </main>
      <Footer />
    </div>
  );
};

export default HomeView;
