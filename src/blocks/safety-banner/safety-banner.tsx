import React from "react";
import { Link } from "react-router";
import { ShieldAlertIcon } from "lucide-react";

const SafetyBanner: React.FC = () => (
  <section
    className="w-full"
    style={{
      background: "var(--signal-safety, #b45309)",
      color: "#fff",
    }}
    role="region"
    aria-label="Flygregler för Åre"
  >
    <div className="max-w-[1480px] mx-auto px-4 md:px-14 py-3 md:py-4 flex items-center gap-3 md:gap-5">
      <ShieldAlertIcon size={22} strokeWidth={1.6} className="shrink-0" aria-hidden="true" />
      <p className="text-sm md:text-base leading-snug flex-1 text-pretty">
        <span className="font-serif font-bold mr-2">Innan du flyger i Åre:</span>
        läs klubbens flygregler. De gäller alla startplatser och är tvingande.
      </p>
      <Link
        to="/flyga-i-are/flygregler"
        className="group shrink-0 inline-flex items-center gap-2 border border-white/70 px-3 py-1.5 font-mono uppercase text-[11px] md:text-xs tracking-[0.12em] whitespace-nowrap transition-colors hover:bg-white hover:text-[var(--signal-safety,#b45309)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--signal-safety,#b45309)]"
      >
        Till reglerna
        <span className="transition-transform duration-200 group-hover:translate-x-0.5" aria-hidden="true">&rarr;</span>
      </Link>
    </div>
  </section>
);

export default SafetyBanner;
