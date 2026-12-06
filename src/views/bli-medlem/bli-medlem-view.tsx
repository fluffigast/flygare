import React from "react";
import { membershipInfo as localMembership } from "../../data/membership";
import { useMembershipInfo, useGlobalLivePreview } from "../../hooks/useCMS";
import SEO from "../../components/seo";
import PageHero from "../../components/page-hero";
import DataTable from "../../components/data-table";

const BliMedlemView: React.FC = () => {
  const { data: cmsMembership } = useMembershipInfo(localMembership);
  const liveMembership = useGlobalLivePreview(cmsMembership);
  const membershipInfo = {
    ...localMembership,
    description: liveMembership.description ?? localMembership.description,
    price: liveMembership.price ?? localMembership.price,
    validity: liveMembership.validity ?? localMembership.validity,
    shopUrl: liveMembership.shopUrl ?? localMembership.shopUrl,
    benefits: liveMembership.benefits?.length
      ? liveMembership.benefits
      : localMembership.benefits,
    licenseRequirements: liveMembership.licenseRequirements?.length
      ? liveMembership.licenseRequirements
      : localMembership.licenseRequirements,
  };

  return (
    <div className="w-full">
      <SEO
        title="Bli medlem"
        path="/bli-medlem"
        description="Bli medlem i Åre Skärm- och Drakflygklubb. Medlemskap, licenskrav, Draklanda, klubbuss och förmåner."
      />
      <PageHero eyebrow="Medlemskap" title="Bli medlem" lead={membershipInfo.description} />

      <div className="max-w-[1200px] mx-auto px-4 md:px-10">
        {/* Price card */}
        <section
          className="band-ink topo relative mt-8 md:mt-12 flex flex-col md:flex-row md:items-stretch"
          style={{ "--topo-position": "left 40%", "--topo-opacity": 0.09 } as React.CSSProperties}
          data-reveal
        >
          <div className="flex flex-col justify-center gap-3 text-center md:text-left p-8 md:p-12 md:pr-14 md:flex-1">
            <p
              className="data-num text-white"
              style={{ fontSize: "clamp(56px, 6vw, 104px)", lineHeight: 0.92 }}
              data-payload-field="price"
            >
              {membershipInfo.price?.replace(/ \/ år$/, "") ?? "600 kr"}
            </p>
            <p className="font-mono text-xs uppercase tracking-[0.14em] text-white/70" data-payload-field="validity">
              {membershipInfo.validity}
            </p>
          </div>
          <div
            className="relative h-0 mx-6 md:mx-0 md:h-auto md:w-0 border-t border-dashed md:border-t-0 md:border-l border-white/30"
            aria-hidden="true"
          >
            <span className="absolute left-[-36px] top-[-12px] md:left-[-12px] md:top-[-12px] w-6 h-6 rounded-full bg-[var(--background)]" />
            <span className="absolute right-[-36px] top-[-12px] md:right-auto md:left-[-12px] md:top-auto md:bottom-[-12px] w-6 h-6 rounded-full bg-[var(--background)]" />
          </div>
          <div className="flex flex-col justify-center gap-4 items-center md:items-start p-8 md:p-12 md:pl-14">
            <a
              href={membershipInfo.shopUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="group inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-full text-sm font-semibold bg-[#9fd0f5] text-[#0f172b] transition-all hover:bg-white hover:-translate-y-px focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#0f172b]"
              data-payload-field="shopUrl"
            >
              Köp medlemskap <span aria-hidden="true">↗</span><span className="sr-only"> (öppnas i ny flik)</span>
            </a>
            <p className="text-white/70 text-xs">
              Betalning sker via Svensk Flygnings webbshop
            </p>
          </div>
        </section>

        {/* Benefits */}
        <section className="mt-16 md:mt-24">
          <div style={{ borderTop: "1px solid var(--border, #e2e8f0)" }} className="pt-6">
            <span className="section-index" aria-hidden="true">01</span>
            <h2
              className="font-serif font-bold text-xl md:text-[32px] leading-none mt-3 mb-8"
              style={{ color: "var(--ink-2, #0f172b)" }}
            >
              Vad ingår i medlemskapet
            </h2>
            <ul className="grid grid-cols-1 md:grid-cols-2 md:gap-x-10">
              {membershipInfo.benefits.map((benefit: any, bi: number) => {
                const text = typeof benefit === "string" ? benefit : benefit?.text ?? "";
                return (
                  <li
                    key={text}
                    className="flex gap-4 items-baseline py-3 text-base leading-relaxed border-b border-[var(--border,#e2e8f0)]"
                    style={{ color: "var(--slate-3, #45556c)" }}
                  >
                    <span
                      className="shrink-0 font-mono text-[11px] tabular-nums tracking-[0.08em]"
                      style={{ color: "var(--accent-strong, #2a5c82)" }}
                      aria-hidden="true"
                    >
                      {String(bi + 1).padStart(2, "0")}
                    </span>
                    {text}
                  </li>
                );
              })}
            </ul>
          </div>
        </section>

        {/* License requirements */}
        <section className="mt-16 md:mt-24">
          <div style={{ borderTop: "1px solid var(--border, #e2e8f0)" }} className="pt-6">
            <span className="section-index" aria-hidden="true">02</span>
            <h2
              className="font-serif font-bold text-xl md:text-[32px] leading-none mt-3 mb-8"
              style={{ color: "var(--ink-2, #0f172b)" }}
            >
              Licenskrav
            </h2>
            <DataTable
              columns={[
                { key: "level", label: "Nivå" },
                { key: "requirements", label: "Krav" },
              ]}
              rows={membershipInfo.licenseRequirements.map((req: any) => ({
                level: req.level,
                requirements: req.requirements,
              }))}
            />
            {membershipInfo.licenseNote && (
              <p
                className="mt-4 max-w-[68ch] text-sm leading-relaxed"
                style={{ color: "var(--slate, #62748e)" }}
              >
                {membershipInfo.licenseNote}
              </p>
            )}
            {Array.isArray((membershipInfo as any).licenseRenewal) && (membershipInfo as any).licenseRenewal.length > 0 && (
              <ul className="mt-5 max-w-[68ch] flex flex-col gap-2">
                {(membershipInfo as any).licenseRenewal.map((rule: string, i: number) => (
                  <li
                    key={i}
                    className="flex gap-3 items-baseline text-sm leading-relaxed"
                    style={{ color: "var(--slate-3, #45556c)" }}
                  >
                    <span
                      className="shrink-0 w-[7px] h-[7px] rotate-45 -translate-y-px"
                      style={{ background: "var(--accent, #3774a3)" }}
                      aria-hidden="true"
                    />
                    {rule}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
      </div>
    </div>
  );
};

export default BliMedlemView;
