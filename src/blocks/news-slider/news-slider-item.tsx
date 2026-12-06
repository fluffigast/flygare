import React from "react";
import { format } from "date-fns";
import { sv } from "date-fns/locale";
import { Link } from "react-router";

export interface NewsSliderItemProps {
  id: string;
  title: string;
  publishedAt: string;
  slug?: string;
  category?: string;
  excerpt?: string;
  content?: string;
  imageUrl?: string;
}

const NewsSliderItem: React.FC<NewsSliderItemProps> = ({
  title,
  publishedAt,
  slug,
  category,
  imageUrl,
}) => {
  const formatDate = (dateString: string) => {
    // Append T12:00:00 to date-only strings to avoid UTC timezone shift
    const safe = dateString.includes("T") ? dateString : `${dateString}T12:00:00`;
    return format(new Date(safe), "d MMMM, yyyy", { locale: sv });
  };

  const content = (
    <article className="group flex flex-1 min-w-0 py-1">
      {imageUrl && (
        <div className="w-[120px] h-[100px] md:w-[132px] md:h-[110px] shrink-0 overflow-hidden bg-[#e9eef3]">
          <img
            src={imageUrl}
            alt={title}
            className="w-full h-full object-cover transition-transform duration-700 ease-[var(--ease-out)] group-hover:scale-[1.06]"
          />
        </div>
      )}

      <div className="flex flex-col justify-center gap-2 flex-1 min-w-0 text-ellipsis px-5 py-3">
        {category && (
          <p className="font-mono uppercase text-[10px] tracking-[0.16em] text-[var(--accent-strong)]">{category}</p>
        )}
        <h3 className="line-clamp-2 font-serif font-bold text-[18px] leading-[1.25] text-[var(--ink)]">
          <span className="link-sweep">{title}</span>
        </h3>
        <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-[var(--slate-3)]">{formatDate(publishedAt)}</p>
      </div>
    </article>
  );

  if (slug) {
    return (
      <Link
        to={`/nyheter/${slug}`}
        className="block focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ink)]"
      >
        {content}
      </Link>
    );
  }

  return content;
};

export default NewsSliderItem;
