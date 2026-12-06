import { useEffect, useRef, useState } from "react";
import { useLocation } from "react-router";

// Helmet sätter document.title efter rendering; vänta in det innan sidbytet annonseras.
const TITLE_SETTLE_MS = 150;

const ScrollToTop = () => {
  const { pathname, hash } = useLocation();
  const [announcement, setAnnouncement] = useState("");
  const previousPath = useRef(pathname);

  useEffect(() => {
    if (hash) return;
    window.scrollTo({ top: 0, left: 0, behavior: "instant" as ScrollBehavior });
  }, [pathname, hash]);

  useEffect(() => {
    if (previousPath.current === pathname || hash) return;
    previousPath.current = pathname;
    document.getElementById("main")?.focus({ preventScroll: true });
    const t = window.setTimeout(() => setAnnouncement(document.title), TITLE_SETTLE_MS);
    return () => window.clearTimeout(t);
  }, [pathname, hash]);

  return (
    <div className="sr-only" aria-live="polite" aria-atomic="true">
      {announcement}
    </div>
  );
};

export default ScrollToTop;
