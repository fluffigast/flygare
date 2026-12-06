import React from "react";
import { useBoardMembers } from "../../hooks/useCMS";
import { cmsMediaUrl } from "../../lib/cms";
import { boardMembers as localBoard } from "../../data/about";
import InitialsAvatar from "../../components/initials-avatar";
import SEO from "../../components/seo";

const StyrelsenView: React.FC = () => {
  const { data: boardMembers } = useBoardMembers(localBoard);

  return (
    <div className="w-full">
      <SEO
        title="Styrelsen"
        path="/om/styrelsen"
        description="Åre Skärm- och Drakflygklubbs styrelse — ordförande, kassör, sekreterare, säkerhetsansvarig och övriga ledamöter."
      />
      <section
        className="topo max-w-[900px] mx-auto px-4 md:px-14 pt-16 md:pt-24 pb-10"
        style={{ "--topo-position": "right top", "--topo-opacity": 0.06 } as React.CSSProperties}
      >
        <p className="font-serif italic leading-none mb-3.5" style={{ fontSize: "clamp(20px, 2.4vw, 32px)", color: "var(--slate, #62748e)" }}>Om klubben</p>
        <h1
          className="font-serif font-bold leading-[0.96] tracking-tight"
          style={{ fontSize: "clamp(36px, 4vw, 64px)", color: "var(--ink-2, #0f172b)", letterSpacing: "-0.02em" }}
        >
          Styrelsen
        </h1>
      </section>

      <div className="max-w-[900px] mx-auto px-4 md:px-14 pb-16">
        <div className="grid grid-cols-2 md:grid-cols-3 border-l border-t border-[var(--border,#e2e8f0)]" style={{ borderTop: "2px solid var(--ink-2, #0f172b)" }}>
          {boardMembers.map((member: any) => {
            const imageUrl = cmsMediaUrl(member.image?.url ?? member.image?.sizes?.thumbnail?.url);
            return (
              <div key={member.name} className="flex flex-col items-center text-center gap-3 px-3 py-7 md:py-9 border-r border-b border-[var(--border,#e2e8f0)] transition-colors hover:bg-[var(--sky,#eef4f8)]">
                <InitialsAvatar
                  name={member.name}
                  imageUrl={imageUrl}
                  size={88}
                  className="shrink-0"
                />
                <div className="flex flex-col gap-0.5">
                  <p className="text-sm font-semibold" style={{ color: "var(--ink, #020618)" }} data-payload-field="name">
                    {member.name}
                  </p>
                  <p className="font-mono text-[11px] uppercase tracking-[0.12em]" style={{ color: "var(--slate-3, #45556c)" }} data-payload-field="role">
                    {member.role}
                  </p>
                  {member.email && (
                    <a
                      href={`mailto:${member.email}`}
                      className="text-xs underline underline-offset-2 mt-1.5 break-all text-[var(--accent-strong,#2a5c82)] transition-colors hover:text-[var(--ink,#020618)]"
                    >
                      {member.email}
                    </a>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default StyrelsenView;
