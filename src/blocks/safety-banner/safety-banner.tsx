import React from "react";
import { Link } from "react-router";
import { ShieldAlertIcon } from "lucide-react";

const SafetyBanner: React.FC = () => (
  <section
    className="w-full max-w-[1480px] mx-auto px-4 md:px-14 mt-8 md:mt-10"
    role="region"
    aria-label="Flygregler för Åre"
  >
    <div className="danger-card flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4">
      <div className="flex items-start gap-4 flex-1">
        <span className="ico shrink-0 mt-px">
          <ShieldAlertIcon size={22} strokeWidth={1.6} aria-hidden="true" />
        </span>
        <p className="text-[15px] leading-[22px] flex-1 text-pretty" style={{ color: "var(--slate-3, #45556c)" }}>
          <strong className="block font-serif font-bold text-base mb-1" style={{ color: "var(--ink-2, #0f172b)" }}>
            Innan du flyger i Åre
          </strong>
          Läs klubbens flygregler. De gäller alla startplatser och är tvingande.
        </p>
      </div>
      <Link
        to="/flyga-i-are/flygregler"
        className="group self-start sm:self-center shrink-0 inline-flex items-center gap-2 ml-10 sm:ml-0 text-sm whitespace-nowrap text-[var(--ink-2)] transition-colors hover:text-[var(--accent)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--ink)]"
        style={{ borderBottom: "1px solid", paddingBottom: 2 }}
      >
        Till reglerna
        <span className="motion-safe:transition-transform duration-200 group-hover:translate-x-1.5" aria-hidden="true">&rarr;</span>
      </Link>
    </div>
  </section>
);

export default SafetyBanner;
