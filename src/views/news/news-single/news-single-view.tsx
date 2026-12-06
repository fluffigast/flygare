import React from "react";
import { Link, useParams } from "react-router";
import { format } from "date-fns";
import { sv } from "date-fns/locale";
import { news as localNews } from "../../../data/news";
import { articles } from "../../../data/articles";
import { getPlaceholderImage } from "../../../utils/placeholder";
import NewsSlider from "../../../blocks/news-slider/news-slider";
import { useNews } from "../../../hooks/useCMS";
import { cmsMediaUrl } from "../../../lib/cms";
import SEO from "../../../components/seo";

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

const formatDate = (value?: string) => {
  if (!value) return "";
  const date = new Date(value.includes("T") ? value : `${value}T12:00:00`);
  return Number.isNaN(date.getTime()) ? "" : format(date, "d MMMM, yyyy", { locale: sv });
};

const NewsSingleView: React.FC = () => {
  const { slug } = useParams();
  const { data: cmsNews } = useNews(localNews);

  const newsItem =
    cmsNews.find((n: any) => n.slug === slug || n.id?.toString() === slug) ??
    localNews.find((n) => n.slug === slug);

  if (!newsItem) {
    return (
      <div className="max-w-2xl px-4 py-24 text-center flex flex-col gap-4">
        <h1 className="text-4xl font-bold">Nyheten hittades inte</h1>
        <p style={{ color: "var(--slate, #62748e)" }}>
          Innehållet du söker finns inte.
        </p>
        <Link
          to="/nyheter"
          className="hover:underline"
          style={{ color: "var(--hero-accent, #3774a3)" }}
        >
          Tillbaka till nyheter
        </Link>
      </div>
    );
  }

  const imageUrl = cmsMediaUrl((newsItem as any).image?.url ?? (newsItem as any).image?.sizes?.hero?.url) ?? getPlaceholderImage(slug ?? "fallback");
  const description = (newsItem as any).description ?? newsItem.excerpt ?? "";
  const rawContent = richTextToString((newsItem as any).content ?? "");
  // Rendera inte innehåll som bara duplicerar lede.
  const bodyParagraphs = rawContent && rawContent.trim() !== description.trim()
    ? rawContent.split("\n").filter((p: string) => p.trim())
    : [];
  const publishedLabel = formatDate((newsItem as any).publishedAt ?? (newsItem as any).date);

  return (
    <div className="w-full">
      <SEO
        title={newsItem.title}
        path={`/nyheter/${slug ?? ""}`}
        description={description.slice(0, 155)}
        image={imageUrl.startsWith("http") ? imageUrl : undefined}
        type="article"
      />
      {/* Image header */}
      <div
        className="w-full relative"
        style={{
          height: "clamp(280px, 34vw, 540px)",
          backgroundImage: `url(${imageUrl})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      >
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(180deg, rgba(2,6,24,.18) 0%, transparent 30%, transparent 55%, rgba(2,6,24,.45) 100%)",
          }}
        />
        <div
          className="topo absolute inset-0 mix-blend-screen"
          style={{ "--topo-color": "#ffffff", "--topo-opacity": 0.12, "--topo-position": "right bottom" } as React.CSSProperties}
          aria-hidden="true"
        />
      </div>

      {/* Article shell */}
      <article className="max-w-[1200px] mx-auto px-4 md:px-8 pt-12 md:pt-20">
        {/* Header */}
        <header className="mb-10 md:mb-14 pb-8 md:pb-10 border-b border-[var(--border)]">
          <span
            className="section-index mb-[18px]"
            data-reveal="1"
          >
            {(newsItem as any).category ?? "Nyheter"}
          </span>
          <h1
            data-reveal="2"
            className="font-serif font-bold leading-[1.02] tracking-tight max-w-[20ch]"
            style={{
              fontSize: "clamp(36px, 5vw, 68px)",
              color: "var(--ink-2, #0f172b)",
              letterSpacing: "-0.02em",
              paddingBottom: "0.06em",
              textWrap: "balance" as React.CSSProperties["textWrap"],
            }}
          >
            {newsItem.title}
          </h1>
          {publishedLabel && (
            <p
              data-reveal="3"
              className="mt-[20px] font-mono uppercase text-[11px] md:text-xs tracking-[0.12em]"
              style={{ color: "var(--slate-3, #45556c)" }}
            >
              Publicerad {publishedLabel}
            </p>
          )}
        </header>

        {/* Two-column body */}
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_360px] gap-14 lg:gap-[96px]">
          {/* Article body */}
          <div className="max-w-[65ch]" data-reveal="4">
            <p
              className="font-serif italic text-[20px] md:text-[26px] leading-[1.35] mb-[36px] pl-5 md:pl-6 border-l-2 border-[var(--accent)]"
              style={{ color: "var(--ink-2, #0f172b)" }}
            >
              {description}
            </p>
            {bodyParagraphs.length > 0 && (
              <div className="flex flex-col gap-[20px]">
                {bodyParagraphs.map((p: string, i: number) => (
                  <p
                    key={i}
                    className="text-[17px] leading-[1.7]"
                    style={{ color: "var(--slate-3, #45556c)" }}
                  >
                    {p}
                  </p>
                ))}
              </div>
            )}
          </div>

          {/* Aside */}
          <aside className="flex flex-col gap-5 lg:sticky lg:top-[calc(var(--header-height)+32px)] lg:self-start">
            <h2
              className="font-serif font-bold text-2xl md:text-[28px] leading-none mb-1"
              style={{ color: "var(--ink-2, #0f172b)" }}
            >
              Relaterad information
            </h2>
            {articles.slice(0, 2).map((a) => (
              <div
                key={a.id}
                className="topo flex flex-col gap-2 p-5 md:p-6 border border-[var(--border)] border-t-2 border-t-[var(--ink-2)] transition-colors duration-200 hover:bg-[var(--sky)] hover:border-[var(--ink-2)]"
                style={{ "--topo-position": "right top", "--topo-opacity": 0.05 } as React.CSSProperties}
              >
                <h3
                  className="font-serif font-bold text-[18px] leading-[1.3]"
                  style={{ color: "var(--ink-2, #0f172b)" }}
                >
                  {a.title}
                </h3>
                <p
                  className="text-[15px] leading-[1.6]"
                  style={{ color: "var(--slate-3, #45556c)" }}
                >
                  {a.excerpt}
                </p>
                <Link
                  to={`/flyga-i-are/${a.slug}`}
                  className="link-sweep self-start font-mono uppercase text-[11px] tracking-[0.14em] mt-2 pb-0.5"
                  style={{ color: "var(--accent-strong, #2a5c82)" }}
                >
                  Läs mer &rarr;
                </Link>
              </div>
            ))}
          </aside>
        </div>
      </article>

      {/* Related news */}
      <div data-reveal-scroll className="max-w-[1480px] mx-auto px-4 md:px-14 mt-20 md:mt-28">
        <h2 className="font-serif font-bold text-2xl md:text-[30px] leading-none tracking-[-0.01em] mb-3" style={{ color: "var(--ink-2, #0f172b)" }}>
          Fler nyheter
        </h2>
        <NewsSlider excludeSlug={newsItem.slug} />
      </div>
    </div>
  );
};

export default NewsSingleView;
