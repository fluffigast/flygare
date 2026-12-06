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
  RouteIcon,
} from "lucide-react";
import SEO from "../../components/seo";
import PageHero from "../../components/page-hero";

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
    title: "Startplatser",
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
    title: "XC-planerare",
    lead: "Planera banan med termik, vind längs rutten, luftrum, NOTAM och export till instrumentet.",
    to: "/flyga-i-are/xc-planerare",
    icon: RouteIcon,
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
      <PageHero
        eyebrow="Flyga i Åre"
        title="Allt du behöver veta innan du startar"
        lead="Säkerhet, regler, luftrum, startplatser, väder och lokala rutiner — samlat på ett ställe."
      />

      <section className="max-w-[1200px] mx-auto px-4 md:px-10 pb-16 md:pb-24">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 border-t border-l border-[var(--border,#e2e8f0)]">
          {TOPICS.map((topic, index) => {
            const Icon = topic.icon;
            const isSafety = topic.accent === "safety";
            return (
              <Link
                key={topic.title}
                to={topic.to}
                data-reveal={String(Math.min(index + 1, 4))}
                className={`group relative flex flex-col gap-4 p-6 md:p-8 min-h-[220px] border-r border-b border-[var(--border,#e2e8f0)] focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-[var(--accent,#3774a3)] ${
                  isSafety ? "bg-[#fff8ee]" : "bg-white"
                }`}
              >
                <span
                  className={`inline-flex items-center justify-center w-11 h-11 border ${
                    isSafety ? "border-[#f3e0bd] text-[#b07700]" : "border-[var(--border,#e2e8f0)] text-[var(--ink-2,#0f172b)]"
                  }`}
                  aria-hidden="true"
                >
                  <Icon size={20} strokeWidth={1.6} />
                </span>
                <h2 className="font-serif font-bold text-[22px] md:text-[26px] leading-tight mt-2 text-[var(--ink-2,#0f172b)] transition-colors duration-200 group-hover:text-[var(--accent,#3774a3)]">
                  {topic.title}
                </h2>
                <p className="text-sm leading-relaxed text-[var(--slate-3,#45556c)]">
                  {topic.lead}
                </p>
                <span
                  className="mt-auto pt-2 inline-block self-start text-[var(--ink,#020618)] transition-transform duration-200 group-hover:translate-x-1.5"
                  aria-hidden="true"
                >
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
