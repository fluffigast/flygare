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
              "linear-gradient(180deg, transparent 0%, transparent 50%, rgba(0,0,0,.35) 100%)",
          }}
        />
      </div>

      {/* Article shell */}
      <article className="max-w-[1200px] mx-auto px-4 md:px-8 pt-16 md:pt-24">
        {/* Header */}
        <header className="mb-10 md:mb-12">
          <span
            className="font-serif italic text-xl md:text-[32px] leading-none block mb-[14px]"
            style={{ color: "var(--slate, #62748e)" }}
          >
            {(newsItem as any).category ?? "Nyheter"}
          </span>
          <h1
            className="font-serif font-bold leading-none tracking-tight"
            style={{
              fontSize: "clamp(36px, 5vw, 64px)",
              color: "var(--ink-2, #0f172b)",
              letterSpacing: "-0.02em",
            }}
          >
            {newsItem.title}
          </h1>
          {publishedLabel && (
            <p className="mt-[24px] text-[16px]" style={{ color: "var(--slate, #62748e)" }}>
              Publicerad {publishedLabel}
            </p>
          )}
        </header>

        {/* Two-column body */}
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_400px] gap-12 lg:gap-[100px]">
          {/* Article body */}
          <div>
            <p
              className="font-serif italic text-lg md:text-[24px] leading-[1.3] mb-[32px]"
              style={{ color: "var(--ink-2, #0f172b)" }}
            >
              {description}
            </p>
            {bodyParagraphs.length > 0 && (
              <div className="flex flex-col gap-[16px]">
                {bodyParagraphs.map((p: string, i: number) => (
                  <p
                    key={i}
                    className="text-[16px] leading-[24px]"
                    style={{ color: "var(--slate-3, #45556c)" }}
                  >
                    {p}
                  </p>
                ))}
              </div>
            )}
          </div>

          {/* Aside */}
          <aside className="flex flex-col gap-8">
            <h2
              className="font-serif font-bold text-xl md:text-[32px] leading-none"
              style={{ color: "var(--ink-2, #0f172b)" }}
            >
              Relaterad information
            </h2>
            {articles.slice(0, 2).map((a) => (
              <div key={a.id} className="flex flex-col gap-2">
                <h3
                  className="font-serif font-bold text-[16px] leading-[24px]"
                  style={{ color: "var(--ink-2, #0f172b)" }}
                >
                  {a.title}
                </h3>
                <p
                  className="text-[16px] leading-[24px]"
                  style={{ color: "var(--slate, #62748e)" }}
                >
                  {a.excerpt}
                </p>
                <Link
                  to={`/flyga-i-are/${a.slug}`}
                  className="text-[14px] mt-1 hover:underline"
                  style={{ color: "var(--hero-accent, #3774a3)" }}
                >
                  Läs mer &rarr;
                </Link>
              </div>
            ))}
          </aside>
        </div>
      </article>

      {/* Related news */}
      <div className="max-w-[1480px] mx-auto px-4 md:px-14 mt-16 md:mt-24">
        <h2 className="font-serif font-bold text-xl md:text-[26px] leading-none mb-3" style={{ color: "var(--ink-2, #0f172b)" }}>
          Fler nyheter
        </h2>
        <NewsSlider excludeSlug={newsItem.slug} />
      </div>
    </div>
  );
};

export default NewsSingleView;
