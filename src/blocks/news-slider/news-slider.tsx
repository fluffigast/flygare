import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react";
import { RadioGroup } from "radix-ui";
import React, { useState, useRef, useEffect } from "react";
import Separator from "../../components/separator";
import { news as localNews } from "../../data/news";
import { getPlaceholderImage } from "../../utils/placeholder";
import NewsSliderItem from "./news-slider-item";
import { useNews } from "../../hooks/useCMS";
import { cmsMediaUrl } from "../../lib/cms";

export interface NewsSliderProps {
  excludeSlug?: string;
}

/* FIX: itemsPerPage is now responsive — it was hardcoded to 3, so on mobile
   (where items stack vertically) arrows/dots paged in threes while the user
   scrolled a column. Also removed max-w-2xl: the block suddenly narrowed the
   page to ~672px inside the 1480px container; the parent now controls width. */
function useItemsPerPage() {
  const [n, setN] = useState(3);
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 768px)");
    const update = () => setN(mq.matches ? 3 : 1);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);
  return n;
}

const NewsSlider: React.FC<NewsSliderProps> = ({ excludeSlug }) => {
  const { data: cmsNews } = useNews(localNews);
  const newsItems = cmsNews
    .filter((item: any) => !excludeSlug || (item.slug ?? item.id?.toString()) !== excludeSlug)
    .slice(0, 12)
    .map((item: any) => ({
      ...item,
      id: item.id?.toString() ?? item.slug ?? "unknown",
      slug: item.slug ?? item.id?.toString(),
      publishedAt: item.publishedAt ?? item.date ?? item.createdAt,
      excerpt: item.description ?? item.excerpt ?? "",
    }));
  const itemsPerPage = useItemsPerPage();
  const totalPages = Math.max(1, Math.ceil(newsItems.length / itemsPerPage));
  const [currentPage, setCurrentPage] = useState(0);
  const [direction, setDirection] = useState<"left" | "right">("right");
  const prevPageRef = useRef(currentPage);

  // Clamp page when itemsPerPage changes (e.g. rotate / resize)
  useEffect(() => {
    setCurrentPage((p) => Math.min(p, totalPages - 1));
  }, [totalPages]);

  const startIndex = currentPage * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentItems = newsItems.slice(startIndex, endIndex);

  useEffect(() => {
    if (currentPage > prevPageRef.current) {
      setDirection("right");
    } else if (currentPage < prevPageRef.current) {
      setDirection("left");
    }
    prevPageRef.current = currentPage;
  }, [currentPage]);

  const handlePrevious = () => {
    setCurrentPage((prev) => Math.max(0, prev - 1));
  };

  const handleNext = () => {
    setCurrentPage((prev) => Math.min(totalPages - 1, prev + 1));
  };

  return (
    <section className="w-full @container flex flex-col gap-4">
      {/* Rubriken sätts av parent (t.ex. "Senaste nytt" på home). */}
      <div className="flex items-end justify-end w-full">
        <div className="flex gap-[6px]">
          <button
            onClick={handlePrevious}
            disabled={currentPage === 0}
            className="grid place-items-center size-[38px] rounded-full border border-[var(--border)] transition-colors hover:bg-[var(--ink-2)] hover:border-[var(--ink-2)] hover:text-white disabled:opacity-35 disabled:cursor-not-allowed disabled:hover:bg-transparent disabled:hover:text-current disabled:hover:border-[var(--border)]"
            aria-label="Föregående"
          >
            <ChevronLeftIcon size={18} strokeWidth={1.6} />
          </button>
          <button
            onClick={handleNext}
            disabled={currentPage === totalPages - 1}
            className="grid place-items-center size-[38px] rounded-full border border-[var(--border)] transition-colors hover:bg-[var(--ink-2)] hover:border-[var(--ink-2)] hover:text-white disabled:opacity-35 disabled:cursor-not-allowed disabled:hover:bg-transparent disabled:hover:text-current disabled:hover:border-[var(--border)]"
            aria-label="Nästa"
          >
            <ChevronRightIcon size={18} strokeWidth={1.6} />
          </button>
        </div>
      </div>
      <Separator />

      <div className="relative overflow-hidden min-h-[140px]">
        <div className="flex flex-col md:flex-row gap-4 md:gap-0">
          {currentItems.map((item) => (
            <div
              key={`${item.id}-${currentPage}`}
              className={`flex-1 min-w-0 md:border-r md:last:border-r-0 md:px-3 md:first:pl-0 border-[var(--border)] animate-fade-slide-${direction}`}
            >
              <NewsSliderItem
                {...item}
                imageUrl={cmsMediaUrl(item.image?.url ?? item.image?.sizes?.thumbnail?.url) ?? getPlaceholderImage(item.id)}
              />
            </div>
          ))}
        </div>
      </div>
      <Separator />
      <RadioGroup.Root
        orientation="horizontal"
        value={String(currentPage)}
        onValueChange={(v) => setCurrentPage(Number(v))}
        className="flex justify-center gap-[8px]"
        aria-label="Nyhetskarusell, välj sida"
      >
        {Array.from({ length: totalPages }).map((_, index) => (
          <RadioGroup.Item
            key={index}
            value={String(index)}
            className={`h-[3px] transition-all duration-300 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background ${
              index === currentPage
                ? "w-7 bg-[var(--ink)]"
                : "w-3.5 bg-[#cacaca] hover:bg-gray-400"
            }`}
            aria-label={`Gå till sida ${index + 1}`}
          />
        ))}
      </RadioGroup.Root>
    </section>
  );
};

export default NewsSlider;
