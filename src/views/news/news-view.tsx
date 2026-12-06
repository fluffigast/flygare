import React, { useMemo, useRef } from "react";
import { Link, useSearchParams } from "react-router";
import { ArrowRightIcon } from "lucide-react";
import { format } from "date-fns";
import { sv } from "date-fns/locale";
import { news as localNews } from "../../data/news";
import { useNews } from "../../hooks/useCMS";
import { cmsMediaUrl } from "../../lib/cms";
import { getPlaceholderImage } from "../../utils/placeholder";
import SEO from "../../components/seo";
import PageHero from "../../components/page-hero";

const ITEMS_PER_PAGE = 6;

const formatDate = (value?: string) => {
  if (!value) return "";
  const date = new Date(value.includes("T") ? value : `${value}T12:00:00`);
  return Number.isNaN(date.getTime()) ? "" : format(date, "d MMMM yyyy", { locale: sv });
};

const NewsView: React.FC = () => {
  const { data: cmsNews } = useNews(localNews);
  const [searchParams, setSearchParams] = useSearchParams();
  const listTopRef = useRef<HTMLDivElement>(null);
  const activeCategory = searchParams.get("category") ?? "Alla kategorier";

  // Trunkera kort-excerpt vid mening-gräns så kort får jämn höjd.
  // Full text finns kvar på singel-sidan (/nyheter/[slug]).
  const truncate = (s: string, max = 140) => {
    if (!s || s.length <= max) return s;
    const cut = s.slice(0, max);
    const lastPunct = Math.max(cut.lastIndexOf(". "), cut.lastIndexOf("! "), cut.lastIndexOf("? "));
    if (lastPunct > max * 0.5) return cut.slice(0, lastPunct + 1);
    const lastSpace = cut.lastIndexOf(" ");
    return (lastSpace > 0 ? cut.slice(0, lastSpace) : cut) + "…";
  };

  const news = cmsNews.map((item: any) => ({
    id: item.id?.toString() ?? item.slug ?? "unknown",
    title: item.title,
    slug: item.slug ?? item.id?.toString(),
    category: item.category ?? "Information",
    excerpt: truncate(item.description ?? item.excerpt ?? ""),
    publishedAt: item.publishedAt ?? item.date ?? item.createdAt,
    imageUrl: cmsMediaUrl(item.image?.url ?? item.image?.sizes?.hero?.url) ?? getPlaceholderImage(item.id?.toString() ?? item.slug),
  }));

  // Categories fixed per site spec (pptx): Alla kategorier + 4 canonical.
  const CATEGORIES = useMemo(
    () => ["Alla kategorier", "Aktiviteter", "Information", "Säkerhet", "Tävlingar", "Övrigt"],
    []
  );

  const filtered = useMemo(() => {
    if (activeCategory === "Alla kategorier") return news;
    return news.filter(
      (n: any) => n.category.toLowerCase() === activeCategory.toLowerCase()
    );
  }, [news, activeCategory]);

  const pageParam = parseInt(searchParams.get("page") ?? "1", 10);
  const totalPages = Math.max(1, Math.ceil(filtered.length / ITEMS_PER_PAGE));
  const currentPage = Math.min(Math.max(1, pageParam), totalPages);
  const paged = filtered.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  const setCategory = (cat: string) => {
    const params = new URLSearchParams();
    if (cat !== "Alla kategorier") params.set("category", cat);
    setSearchParams(params);
  };

  const setPage = (p: number) => {
    const params = new URLSearchParams(searchParams);
    if (p > 1) params.set("page", String(p));
    else params.delete("page");
    setSearchParams(params);
    // ScrollToTop reagerar bara på pathname, inte på ?page=.
    listTopRef.current?.scrollIntoView({ block: "start" });
  };

  return (
    <div className="w-full relative">
      <SEO
        title="Senaste nytt"
        path="/nyheter"
        description="Nyheter från Åre Skärm- och Drakflygklubb — aktiviteter, tävlingar, information och klubbliv."
      />
      <PageHero eyebrow="Aktuellt" title="Senaste nytt" />

      <div className="max-w-[1200px] mx-auto px-4 md:px-10">
        {/* Filter bar */}
        <div
          ref={listTopRef}
          className="scroll-mt-24 flex flex-wrap gap-x-5 gap-y-2 md:gap-x-8 justify-center py-5 mb-10 md:mb-14"
          style={{
            borderBottom: "1px solid var(--border, #e2e8f0)",
          }}
        >
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              aria-pressed={activeCategory === cat}
              onClick={() => setCategory(cat)}
              className="font-mono uppercase text-[11px] md:text-xs tracking-[0.14em] py-1.5 px-1 transition-colors hover:text-[var(--ink)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
              style={{
                color: activeCategory === cat ? "var(--ink, #020618)" : "var(--slate-3, #45556c)",
                fontWeight: activeCategory === cat ? 600 : 400,
                borderBottom: activeCategory === cat ? "2px solid var(--ink, #020618)" : "2px solid transparent",
              }}
            >
              {cat}
            </button>
          ))}
        </div>

        {paged.length === 0 && (
          <div className="flex flex-col items-center gap-3 py-12">
            <p className="text-[16px] leading-[24px] text-center" style={{ color: "var(--slate, #62748e)" }}>
              Inga nyheter i den här kategorin ännu.
            </p>
            <button type="button" onClick={() => setCategory("Alla kategorier")} className="text-base link-sweep" style={{ color: "var(--ink, #020618)" }}>
              Visa alla nyheter &rarr;
            </button>
          </div>
        )}

        {/* 2-column news grid */}
        <section data-reveal-scroll className="grid grid-cols-1 md:grid-cols-2 gap-10 md:gap-x-[28px] md:gap-y-[56px]">
          {paged.map((item: any) => (
            <Link
              key={item.id}
              to={`/nyheter/${item.slug}`}
              className="info-card-lift group flex flex-col"
            >
              <div className="overflow-hidden">
                <div
                  className="info-card-img w-full bg-cover bg-center"
                  style={{
                    backgroundImage: `url(${item.imageUrl})`,
                    aspectRatio: "730 / 380",
                    backgroundColor: "#d6dde6",
                  }}
                />
              </div>
              <div className="pt-[22px] flex flex-col gap-[12px]">
                <span className="section-index">{item.category}</span>
                <h2
                  className="font-serif font-bold text-[26px] md:text-[32px] leading-[1.08] tracking-[-0.01em]"
                  style={{ color: "var(--ink, #020618)", textWrap: "balance" as React.CSSProperties["textWrap"] }}
                >
                  <span className="link-sweep">{item.title}</span>
                </h2>
                <p
                  className="text-[16px] leading-[1.6] max-w-[60ch]"
                  style={{ color: "var(--slate-3, #45556c)" }}
                >
                  {item.excerpt}
                </p>
                <div className="flex justify-between items-center mt-2 pt-3 border-t border-[var(--border)]">
                  <span
                    className="font-mono uppercase text-[11px] tracking-[0.1em]"
                    style={{ color: "var(--slate-3, #45556c)" }}
                  >
                    {formatDate(item.publishedAt)}
                  </span>
                  <span
                    className="info-card-arrow"
                    style={{ color: "var(--ink, #020618)" }}
                  >
                    <ArrowRightIcon size={20} strokeWidth={1.4} />
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </section>

        {/* Pagination */}
        {totalPages > 1 && (
          <div
            className="flex gap-5 md:gap-[28px] justify-center py-[32px] mt-12 md:mt-[60px]"
            style={{
              borderTop: "1px solid var(--border, #e2e8f0)",
              borderBottom: "1px solid var(--border, #e2e8f0)",
            }}
          >
            <button
              type="button"
              onClick={() => setPage(currentPage - 1)}
              disabled={currentPage <= 1}
              className="font-mono uppercase text-[12px] tracking-[0.12em] disabled:opacity-30"
              style={{ color: "var(--ink, #020618)" }}
            >
              Föregående sida
            </button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((n) => (
              <button
                key={n}
                type="button"
                aria-label={`Sida ${n}`}
                aria-current={n === currentPage ? "page" : undefined}
                onClick={() => setPage(n)}
                className="data-num text-[13px] min-w-[28px] px-[8px] py-[4px] transition-colors"
                style={{
                  background: n === currentPage ? "var(--ink, #020618)" : "transparent",
                  color: n === currentPage ? "#fff" : "var(--ink, #020618)",
                }}
              >
                {n}
              </button>
            ))}
            <button
              type="button"
              onClick={() => setPage(currentPage + 1)}
              disabled={currentPage >= totalPages}
              className="font-mono uppercase text-[12px] tracking-[0.12em] disabled:opacity-30"
              style={{ color: "var(--ink, #020618)" }}
            >
              Nästa sida
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default NewsView;
