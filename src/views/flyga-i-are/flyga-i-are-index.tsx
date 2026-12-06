import React from "react";
import { Link } from "react-router";
import {
  ShieldAlertIcon,
  MapIcon,
  BookOpenIcon,
  CircleArrowOutUpRightIcon,
  CloudIcon,
  ZapIcon,
  MountainIcon,
  WavesIcon,
  BusIcon,
  WindIcon,
} from "lucide-react";
import SEO from "../../components/seo";

type Topic = {
  title: string;
  lead: string;
  to: string;
  icon: React.ComponentType<{ size?: number; strokeWidth?: number; className?: string }>;
  accent?: "safety" | "default";
};

const TOPICS: Topic[] = [
  {
    title: "Säkerhet & nödsituation",
    lead: "Rutiner vid nödsituation, etik och hänsyn — läs före varje start.",
    to: "/flyga-i-are/sakerhet",
    icon: ShieldAlertIcon,
    accent: "safety",
  },
  {
    title: "Flygregler",
    lead: "Sammanfattning av de viktigaste reglerna för flygning i Åre.",
    to: "/flyga-i-are/flygregler",
    icon: BookOpenIcon,
  },
  {
    title: "Starter & landningar",
    lead: "Beskrivning av startplatser med karta, koordinater och väderstreck.",
    to: "/flyga-i-are/startplatser",
    icon: MapIcon,
  },
  {
    title: "Cross country flygning",
    lead: "XC-rutiner, kontrollerat luftrum, ATS-avtal och telefonnummer.",
    to: "/flyga-i-are/xc",
    icon: CircleArrowOutUpRightIcon,
  },
  {
    title: "Väder",
    lead: "Lokala väderförhållanden, SMHI-prognos och länkar till vindmätare.",
    to: "/flyga-i-are/vader",
    icon: CloudIcon,
  },
  {
    title: "Acro flygning",
    lead: "Vad man bör tänka på vid acro, räddningsbåt och Acrobox.",
    to: "/flyga-i-are/acro",
    icon: ZapIcon,
  },
  {
    title: "Hängflyg",
    lead: "Information om vad man bör tänka på vid flygning med hängflyg.",
    to: "/flyga-i-are/hangflyg",
    icon: MountainIcon,
  },
  {
    title: "Speedrider",
    lead: "Information om vad man bör tänka på vid flygning med speedrider.",
    to: "/flyga-i-are/speedrider",
    icon: WavesIcon,
  },
  {
    title: "Klubbuss & räddningsbåt",
    lead: "Regler, avgifter och behörighet för klubbuss och räddningsbåt.",
    to: "/flyga-i-are/klubbuss",
    icon: BusIcon,
  },
  {
    title: "Paramotor",
    lead: "Information om vad man bör tänka på vid flygning med paramotor.",
    to: "/flyga-i-are/paramotor",
    icon: WindIcon,
  },
];

const FlyingGuideIndex: React.FC = () => {
  return (
    <div className="w-full relative">
      <SEO
        title="Flyga i Åre"
        path="/flyga-i-are"
        description="Allt du behöver veta innan du flyger i Åreområdet: säkerhet, cross country, flygregler, Skistar-avtalet, väder, startplatser och räddningsbåt."
      />
      <section
        className="topo relative max-w-[1200px] mx-auto px-4 md:px-10 pt-12 md:pt-[100px] pb-8 md:pb-10"
        style={{ "--topo-position": "right top", "--topo-opacity": 0.06 } as React.CSSProperties}
      >
        <p className="section-index" data-reveal="1">
          Flyga i Åre
        </p>
        <h1
          className="font-serif font-bold mt-4 leading-[0.96] text-balance"
          style={{ fontSize: "clamp(40px, 6vw, 96px)", color: "var(--ink-2, #0f172b)", letterSpacing: "-0.02em", paddingBottom: "0.08em" }}
          data-reveal="2"
        >
          Allt du behöver veta innan du startar
        </h1>
        <p
          className="max-w-2xl mt-5 text-base md:text-lg leading-relaxed"
          style={{ color: "var(--slate-3, #45556c)" }}
          data-reveal="3"
        >
          Säkerhet, regler, luftrum, startplatser, väder och lokala rutiner — samlat på ett ställe.
        </p>
        <div
          className="mt-10 md:mt-12 h-px w-full"
          style={{ background: "var(--border, #e2e8f0)" }}
          data-reveal="4"
          aria-hidden="true"
        />
      </section>

      <section className="max-w-[1200px] mx-auto px-4 md:px-10 pb-16 md:pb-24">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-px">
          {TOPICS.map((topic, index) => {
            const Icon = topic.icon;
            const isSafety = topic.accent === "safety";
            return (
              <Link
                key={topic.title}
                to={topic.to}
                data-reveal={String(Math.min(index + 1, 4))}
                className={`group relative isolate flex flex-col shadow-[0_0_0_1px_var(--border,#e2e8f0)] gap-4 p-6 md:p-8 min-h-[220px] overflow-hidden transition-colors duration-300 focus-visible:outline-2 focus-visible:-outline-offset-4 ${
                  isSafety
                    ? "band-ink topo focus-visible:outline-[#fbbf24]"
                    : "bg-white hover:bg-[#f6f9fb] focus-visible:outline-[var(--accent,#3774a3)]"
                }`}
                style={isSafety ? ({ "--topo-position": "right 20%", "--topo-opacity": 0.09 } as React.CSSProperties) : undefined}
              >
                <span
                  className={`absolute inset-x-0 top-0 h-[3px] origin-left transition-transform duration-500 ease-[var(--ease-out)] ${
                    isSafety ? "bg-[#f59e0b] scale-x-100" : "bg-[var(--accent,#3774a3)] scale-x-0 group-hover:scale-x-100 group-focus-visible:scale-x-100"
                  }`}
                  aria-hidden="true"
                />
                <div className="flex items-start justify-between">
                  <span
                    className={`inline-flex items-center justify-center w-11 h-11 border transition-colors duration-300 ${
                      isSafety
                        ? "bg-[#b45309] border-[#f59e0b] text-white"
                        : "border-[var(--border,#e2e8f0)] text-[var(--accent,#3774a3)] group-hover:border-[var(--accent,#3774a3)] group-hover:bg-[var(--accent,#3774a3)] group-hover:text-white"
                    }`}
                    aria-hidden="true"
                  >
                    <Icon size={20} strokeWidth={1.6} />
                  </span>
                  <span
                    className={`font-mono text-xs tracking-[0.14em] tabular-nums ${
                      isSafety ? "text-[#fbbf24]" : "text-[var(--slate-2,#64758c)]"
                    }`}
                    aria-hidden="true"
                  >
                    {String(index + 1).padStart(2, "0")}
                  </span>
                </div>
                <h2
                  className="font-serif font-bold text-xl md:text-[26px] leading-[1.05] mt-2"
                  style={{ color: isSafety ? "#fff" : "var(--ink-2, #0f172b)" }}
                >
                  {topic.title}
                </h2>
                <p
                  className="text-sm leading-relaxed"
                  style={{ color: isSafety ? "#dbe4ee" : "var(--slate-3, #45556c)" }}
                >
                  {topic.lead}
                </p>
                <span
                  className={`mt-auto pt-2 inline-flex items-center gap-2 text-sm transition-transform duration-300 ease-[var(--ease-out)] group-hover:translate-x-1.5 ${
                    isSafety ? "text-[#fbbf24]" : "text-[var(--accent-strong,#2a5c82)]"
                  }`}
                  aria-hidden="true"
                >
                  <span className="h-px w-6 bg-current transition-[width] duration-300 group-hover:w-10" />
                  →
                </span>
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
};

export default FlyingGuideIndex;
