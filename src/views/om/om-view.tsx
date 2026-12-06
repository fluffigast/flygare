import React from "react";
import { boardMembers as localBoard, milestones as localMilestones, clubHistory as localHistory, currentRecords } from "../../data/about";
import { useBoardMembers, useMilestones, useClubInfo, useDocuments, useGlobalLivePreview } from "../../hooks/useCMS";
import { cmsMediaUrl } from "../../lib/cms";
import InitialsAvatar from "../../components/initials-avatar";
import SEO from "../../components/seo";
import SubnavGrid from "../../components/subnav-grid";
import PageHero from "../../components/page-hero";
import CountUp from "../../components/count-up";

/** Extract plain text from Lexical richText or return string as-is */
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

const OmView: React.FC = () => {
  const { data: boardMembers } = useBoardMembers(localBoard);
  const { data: milestones } = useMilestones(localMilestones);
  const { data: cmsClubInfo } = useClubInfo({ history: localHistory });
  const clubInfo = useGlobalLivePreview(cmsClubInfo);
  const { data: documents } = useDocuments([]);
  const stadgarDoc = documents.find(
    (d: any) => d.category === "stadgar" && d.file?.url,
  );
  const historyText = richTextToString(clubInfo.history) || localHistory;

  return (
    <div className="w-full relative">
      <SEO
        title="Om klubben"
        path="/om"
        description="Åre Skärm- och Drakflygklubb — historia sedan 1976, styrelse, rekord genom tiderna och klubbprodukter."
      />
      <PageHero
        eyebrow="Om oss"
        title="Åre Skärm- och Drakflygklubb"
      />

      <SubnavGrid sectionPath="/om" />

      <div className="max-w-[1200px] mx-auto px-4 md:px-10 pt-6">
        <p className="max-w-[68ch] text-base md:text-[17px] leading-[1.75] whitespace-pre-line mb-16" style={{ color: "var(--slate-3, #45556c)" }}>
          {historyText}
        </p>

        <section className="mb-16" style={{ borderTop: "1px solid var(--border, #e2e8f0)" }}>
          <span className="section-index mt-6" aria-hidden="true">01</span>
          <h2 className="font-serif font-bold text-[26px] md:text-[32px] leading-none tracking-[-0.01em] mt-3 mb-8" style={{ color: "var(--ink-2, #0f172b)" }}>
            Styrelse
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-3 border-l border-t border-[var(--border,#e2e8f0)]">
            {boardMembers.map((member: any) => (
              <div key={member.name} className="flex flex-col items-center text-center gap-3 px-3 py-6 md:py-8 border-r border-b border-[var(--border,#e2e8f0)] transition-colors hover:bg-[var(--sky,#eef4f8)]">
                <InitialsAvatar
                  name={member.name}
                  imageUrl={cmsMediaUrl(member.image?.url ?? member.image?.sizes?.thumbnail?.url)}
                  size={72}
                />
                <div>
                  <p className="text-sm font-semibold" style={{ color: "var(--ink, #020618)" }}>{member.name}</p>
                  <p className="font-mono text-[11px] uppercase tracking-[0.12em] mt-1" style={{ color: "var(--slate-3, #45556c)" }}>{member.role}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section style={{ borderTop: "1px solid var(--border, #e2e8f0)" }}>
          <span className="section-index mt-6" aria-hidden="true">02</span>
          <h2 className="font-serif font-bold text-[26px] md:text-[32px] leading-none tracking-[-0.01em] mt-3 mb-8" style={{ color: "var(--ink-2, #0f172b)" }}>
            Historia
          </h2>
          <ol
            className="relative flex flex-col gap-9 pl-7 md:pl-10 ml-1"
            style={{
              borderLeft: "1px solid var(--slate-2, #64758c)",
            }}
          >
            {milestones.map((milestone: any, i: number) => (
              <li
                key={milestone.id ?? `${milestone.year}-${i}`}
                className="relative flex flex-col gap-1.5 md:grid md:grid-cols-[7.5rem_1fr] md:gap-8 md:items-baseline"
                data-reveal-scroll
              >
                <span
                  className="absolute left-[calc(-1.75rem-5px)] md:left-[calc(-2.5rem-5px)] top-[0.45rem] w-[9px] h-[9px] rotate-45"
                  style={{
                    background: i === milestones.length - 1 ? "var(--accent, #3774a3)" : "#fff",
                    border: "2px solid var(--accent, #3774a3)",
                  }}
                  aria-hidden="true"
                />
                <p
                  className="data-num text-xl md:text-2xl leading-none"
                  style={{ color: "var(--accent-strong, #2a5c82)" }}
                >
                  {milestone.year}
                </p>
                <p className="text-base leading-relaxed max-w-prose pb-1" style={{ color: "var(--slate-3, #45556c)" }}>
                  {milestone.text}
                </p>
              </li>
            ))}
          </ol>
        </section>

        {/* Dagens rekord — pptx: "Historia & nutid → Rekord genom tiderna,
             Dagens rekord". Fallback till lokala currentRecords om CMS
             inte har records. */}
        {(clubInfo.records?.length > 0 || currentRecords.length > 0) && (
          <section className="mt-16" style={{ borderTop: "1px solid var(--border, #e2e8f0)" }}>
            <span className="section-index mt-6" aria-hidden="true">03</span>
          <h2 className="font-serif font-bold text-[26px] md:text-[32px] leading-none tracking-[-0.01em] mt-3 mb-8" style={{ color: "var(--ink-2, #0f172b)" }}>
              Dagens rekord
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {(clubInfo.records?.length ? clubInfo.records : currentRecords).map((r: any, i: number) => (
                <div key={i} className="flex items-baseline justify-between gap-4 p-5 transition-colors hover:bg-[var(--sky,#eef4f8)]" style={{ border: "1px solid var(--border, #e2e8f0)", borderTop: "2px solid var(--ink-2, #0f172b)" }}>
                  <div>
                    <p className="font-mono text-[11px] uppercase tracking-[0.14em]" style={{ color: "var(--slate-3, #45556c)" }}>
                      {r.discipline ?? r.title}
                    </p>
                    <p className="data-num text-3xl md:text-[40px] leading-none mt-3" style={{ color: "var(--ink-2, #0f172b)" }}>
                      <CountUp value={r.value} />
                    </p>
                    {r.holder && (
                      <p className="text-xs mt-2" style={{ color: "var(--slate-3, #45556c)" }}>
                        {r.holder}
                      </p>
                    )}
                  </div>
                  {r.year && (
                    <p className="font-mono text-xs tabular-nums tracking-[0.08em]" style={{ color: "var(--accent-strong, #2a5c82)" }}>
                      {r.year}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Club products */}
        {(clubInfo.clubProducts || clubInfo.shopUrl) && (
          <section className="mt-16" style={{ borderTop: "1px solid var(--border, #e2e8f0)" }}>
            <span className="section-index mt-6" aria-hidden="true">04</span>
          <h2 className="font-serif font-bold text-[26px] md:text-[32px] leading-none tracking-[-0.01em] mt-3 mb-8" style={{ color: "var(--ink-2, #0f172b)" }}>
              Klubbprodukter
            </h2>
            {clubInfo.clubProducts && (
              <p className="text-base leading-relaxed mb-4" style={{ color: "var(--slate, #62748e)" }}>
                {richTextToString(clubInfo.clubProducts)}
              </p>
            )}
            {clubInfo.shopUrl && (
              <a
                href={clubInfo.shopUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm underline underline-offset-4 decoration-1 text-[var(--ink,#020618)] transition-colors hover:text-[var(--accent-strong,#2a5c82)]"
              >
                Besök webbshopen <span aria-hidden="true">↗</span><span className="sr-only"> (öppnas i ny flik)</span>
              </a>
            )}
          </section>
        )}

        {/* Stadgar */}
        {clubInfo.stadgar && (
          <section className="mt-16" style={{ borderTop: "1px solid var(--border, #e2e8f0)" }}>
            <span className="section-index mt-6" aria-hidden="true">05</span>
          <h2 className="font-serif font-bold text-[26px] md:text-[32px] leading-none tracking-[-0.01em] mt-3 mb-8" style={{ color: "var(--ink-2, #0f172b)" }}>
              Stadgar
            </h2>
            <p className="text-base leading-relaxed mb-4" style={{ color: "var(--slate, #62748e)" }}>
              {richTextToString(clubInfo.stadgar)}
            </p>
            {stadgarDoc?.file?.url && (
              <a
                href={cmsMediaUrl(stadgarDoc.file.url)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-block text-sm underline underline-offset-4 decoration-1 text-[var(--ink,#020618)] transition-colors hover:text-[var(--accent-strong,#2a5c82)]"
              >
                Ladda ner stadgarna (PDF) <span aria-hidden="true">↗</span><span className="sr-only"> (öppnas i ny flik)</span>
              </a>
            )}
          </section>
        )}
      </div>
    </div>
  );
};

export default OmView;
