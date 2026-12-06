import React from "react";
import { format } from "date-fns";
import { sv } from "date-fns/locale";
import { Link } from "react-router";

export interface NewsSliderItemProps {
  id: string;
  title: string;
  publishedAt: string;
  slug?: string;
  excerpt?: string;
  content?: string;
  imageUrl?: string;
}

const NewsSliderItem: React.FC<NewsSliderItemProps> = ({
  title,
  publishedAt,
  slug,
  imageUrl,
}) => {
  const formatDate = (dateString: string) => {
    // Append T12:00:00 to date-only strings to avoid UTC timezone shift
    const safe = dateString.includes("T") ? dateString : `${dateString}T12:00:00`;
    return format(new Date(safe), "d MMMM, yyyy", { locale: sv });
  };

  const content = (
    <article className="group flex flex-1 min-w-0">
      {imageUrl && (
        <div className="w-[120px] h-[100px] shrink-0 overflow-hidden">
          <img
            src={imageUrl}
            alt={title}
            className="w-full h-full object-cover"
          />
        </div>
      )}

      <div className="flex flex-col justify-center gap-2 flex-1 min-w-0 text-ellipsis px-5 py-3">
        <h3 className="line-clamp-2 font-serif font-bold text-[18px] leading-[1.2] text-[var(--ink)] transition-colors group-hover:text-[var(--hero-accent)]">{title}</h3>
        <p className="text-[14px] text-[var(--slate)]">{formatDate(publishedAt)}</p>
      </div>
    </article>
  );

  if (slug) {
    return <Link to={`/nyheter/${slug}`}>{content}</Link>;
  }

  return content;
};

export default NewsSliderItem;
