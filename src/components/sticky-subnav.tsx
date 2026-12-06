import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router";
import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react";
import { navigation } from "../data/navigation";

type Props = {
  sectionPath: string;
};

type SubnavChild = { label: string; path: string; hidden?: boolean; external?: boolean };

const FADE_PX = 40;

const linkClass =
  "inline-flex items-center px-3 py-1.5 rounded-full text-xs md:text-sm font-semibold transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent,#3774a3)] focus-visible:ring-offset-1";

const arrowClass =
  "absolute top-1/2 -translate-y-1/2 z-10 grid place-items-center w-8 h-8 rounded-full bg-white border border-[var(--border,#e2e8f0)] text-[var(--ink-2,#0f172b)] transition-colors hover:border-[var(--ink-2,#0f172b)]";

/**
 * Sticky sub-nav som ligger direkt under huvudheadern. Används på djupa
 * sektioner (/flyga-i-are/*) där piloter behöver hoppa mellan undersidor
 * utan att gå tillbaka till hub:en.
 */
const StickySubnav: React.FC<Props> = ({ sectionPath }) => {
  const location = useLocation();
  const listRef = useRef<HTMLUListElement>(null);
  const [edges, setEdges] = useState({ start: false, end: false });

  const section = navigation.sections.find((s) => s.path === sectionPath);
  const children = ((section?.children ?? []) as SubnavChild[]).filter((c) => !c.hidden && !c.external);

  const updateEdges = useCallback(() => {
    const ul = listRef.current;
    if (!ul) return;
    const max = ul.scrollWidth - ul.clientWidth;
    setEdges({ start: ul.scrollLeft > 1, end: ul.scrollLeft < max - 1 });
  }, []);

  // Aktiv punkt centreras vid sidbyte så att den inte hamnar utanför den synliga delen.
  useLayoutEffect(() => {
    const ul = listRef.current;
    const active = ul?.querySelector<HTMLElement>("a[aria-current]");
    if (!ul || !active) return;
    const ur = ul.getBoundingClientRect();
    const ar = active.getBoundingClientRect();
    ul.scrollLeft += ar.left + ar.width / 2 - (ur.left + ur.width / 2);
    updateEdges();
  }, [location.pathname, updateEdges]);

  useEffect(() => {
    const ul = listRef.current;
    if (!ul) return;
    // Vanligt mushjul ger bara deltaY; översätt till sidledes scroll så länge listan kan röra sig.
    const onWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return;
      const max = ul.scrollWidth - ul.clientWidth;
      if (max <= 0) return;
      const atEdge = (e.deltaY < 0 && ul.scrollLeft <= 0) || (e.deltaY > 0 && ul.scrollLeft >= max - 1);
      if (atEdge) return;
      e.preventDefault();
      ul.scrollLeft += e.deltaY;
    };
    const ro = new ResizeObserver(updateEdges);
    ro.observe(ul);
    ul.addEventListener("wheel", onWheel, { passive: false });
    ul.addEventListener("scroll", updateEdges, { passive: true });
    return () => {
      ro.disconnect();
      ul.removeEventListener("wheel", onWheel);
      ul.removeEventListener("scroll", updateEdges);
    };
  }, [updateEdges]);

  if (children.length === 0) return null;

  const scrollByPage = (dir: 1 | -1) => {
    const ul = listRef.current;
    if (!ul) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    ul.scrollBy({ left: dir * ul.clientWidth * 0.7, behavior: reduced ? "auto" : "smooth" });
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLUListElement>) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft" && e.key !== "Home" && e.key !== "End") return;
    const links = Array.from(e.currentTarget.querySelectorAll<HTMLAnchorElement>("a"));
    const current = links.indexOf(document.activeElement as HTMLAnchorElement);
    if (current === -1) return;
    e.preventDefault();
    const next =
      e.key === "Home" ? 0
      : e.key === "End" ? links.length - 1
      : Math.min(links.length - 1, Math.max(0, current + (e.key === "ArrowRight" ? 1 : -1)));
    links[next].focus();
  };

  const mask = `linear-gradient(to right, ${edges.start ? "transparent" : "#000"} 0, #000 ${FADE_PX}px, #000 calc(100% - ${FADE_PX}px), ${edges.end ? "transparent" : "#000"} 100%)`;

  const items = [{ label: "Översikt", path: sectionPath }, ...children];

  return (
    <nav
      className="sticky z-30 w-full"
      style={{
        top: "var(--header-height, 64px)",
        background: "rgba(255,255,255,0.88)",
        backdropFilter: "blur(10px)",
        WebkitBackdropFilter: "blur(10px)",
        borderBottom: "1px solid var(--border, #e2e8f0)",
      }}
      aria-label={`Undermeny för ${section?.label ?? "sektion"}`}
    >
      <div className="relative max-w-[1480px] mx-auto px-4 md:px-10">
        {edges.start && (
          <button
            type="button"
            tabIndex={-1}
            aria-hidden="true"
            className={`${arrowClass} left-2 md:left-8`}
            onClick={() => scrollByPage(-1)}
          >
            <ChevronLeftIcon size={16} strokeWidth={1.8} />
          </button>
        )}
        <ul
          ref={listRef}
          className="flex gap-1 md:gap-2 overflow-x-auto py-2 -mx-2 px-2 scrollbar-none"
          style={{ scrollbarWidth: "none", maskImage: mask, WebkitMaskImage: mask }}
          onKeyDown={onKeyDown}
        >
          {items.map((item) => {
            const exact = location.pathname === item.path;
            const within = item.path !== sectionPath && location.pathname.startsWith(`${item.path}/`);
            const active = exact || within;
            return (
              <li key={item.path}>
                <Link
                  to={item.path}
                  aria-current={exact ? "page" : within ? "true" : undefined}
                  className={linkClass}
                  style={{
                    color: active ? "#fff" : item.path === sectionPath ? "var(--ink-2, #0f172b)" : "var(--slate-3, #45556c)",
                    background: active ? "var(--accent, #3774a3)" : "transparent",
                  }}
                >
                  {item.label}
                </Link>
              </li>
            );
          })}
        </ul>
        {edges.end && (
          <button
            type="button"
            tabIndex={-1}
            aria-hidden="true"
            className={`${arrowClass} right-2 md:right-8`}
            onClick={() => scrollByPage(1)}
          >
            <ChevronRightIcon size={16} strokeWidth={1.8} />
          </button>
        )}
      </div>
    </nav>
  );
};

export default StickySubnav;
