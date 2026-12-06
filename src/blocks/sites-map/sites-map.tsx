import maplibregl from "maplibre-gl";
import type { StyleSpecification } from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import { RadioGroup } from "radix-ui";
import React, { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate } from "react-router";
import type { Site } from "../../data/sites";
import { hasPosition, sites as defaultSites } from "../../data/sites";
import { cn } from "../../utils/cn";
import { windRangeShortSv } from "../../utils/wind-direction";

const OPENTOPO_STYLE: StyleSpecification = {
  version: 8,
  projection: { type: "mercator" },
  sources: {
    opentopomap: {
      type: "raster",
      tiles: ["https://tile.opentopomap.org/{z}/{x}/{y}.png"],
      tileSize: 256,
      attribution:
        '© <a href="https://opentopomap.org">OpenTopoMap</a> (<a href="https://creativecommons.org/licenses/by-sa/3.0/">CC-BY-SA</a>), © <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
      maxzoom: 17,
    },
  },
  layers: [
    {
      id: "opentopomap",
      type: "raster",
      source: "opentopomap",
      minzoom: 0,
      maxzoom: 19,
    },
  ],
};

const BASEMAP_OPTIONS = [
  {
    id: "liberty" as const,
    label: "Standard",
    style: "https://tiles.openfreemap.org/styles/liberty" as const,
  },
  { id: "topo" as const, label: "Topografisk", style: "inline-topo" as const },
] as const;

type BasemapId = (typeof BASEMAP_OPTIONS)[number]["id"];

function styleForBasemap(id: BasemapId): string | StyleSpecification {
  const opt = BASEMAP_OPTIONS.find((o) => o.id === id);
  if (!opt) return BASEMAP_OPTIONS[0].style;
  if (opt.style === "inline-topo") return OPENTOPO_STYLE;
  return opt.style;
}

function sitesLngLatBounds(sites: Site[]): maplibregl.LngLatBounds {
  const bounds = new maplibregl.LngLatBounds();
  for (const site of sites) {
    bounds.extend([
      site.overview.position.wgs84.lon,
      site.overview.position.wgs84.lat,
    ]);
  }
  return bounds;
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

type AirspaceKind =
  | "restricted"
  | "danger"
  | "supplement"
  | "notam"
  | "withdrawn";

type AirspaceNotam = {
  id: string;
  kind: string;
  upper: string | null;
  schedule: string | null;
};

type AirspaceProperties = {
  designator: string | null;
  name: string | null;
  kind: AirspaceKind;
  kindLabel: string;
  lower: string | null;
  upper: string | null;
  validFrom: string | null;
  validTo: string | null;
  schedule: string | null;
  source: "aip" | "notam";
  notam?: AirspaceNotam[] | string;
};

type AirspaceResponse = GeoJSON.FeatureCollection & {
  coverage?: "aip" | "notam" | "aip+notam";
  coverageNote?: string;
};

// Speglar --signal-danger, --signal-safety och --accent i index.css.
// MapLibre-paint kan inte läsa CSS-variabler, därför literalerna här.
const AIRSPACE_COLOR: Record<AirspaceKind, string> = {
  restricted: "#dc2626",
  danger: "#b45309",
  supplement: "#3774a3",
  notam: "#dc2626",
  withdrawn: "#16a34a",
};

const AIRSPACE_LEGEND: { kind: AirspaceKind; label: string }[] = [
  { kind: "notam", label: "Utlyst via NOTAM" },
  { kind: "restricted", label: "R-område" },
  { kind: "danger", label: "D-område" },
  { kind: "supplement", label: "Supplement" },
  { kind: "withdrawn", label: "Indraget" },
];

const airspaceColorExpression = [
  "match",
  ["get", "kind"],
  "restricted",
  AIRSPACE_COLOR.restricted,
  "danger",
  AIRSPACE_COLOR.danger,
  "notam",
  AIRSPACE_COLOR.notam,
  "withdrawn",
  AIRSPACE_COLOR.withdrawn,
  AIRSPACE_COLOR.supplement,
];

// NOTAM-utlyst luftrum finns inte i kartunderlaget. Att rita det tunnare än
// det publicerade vore fel väg: det är just det som saknas någon annanstans.
const airspaceLineWidthExpression = [
  "match",
  ["get", "kind"],
  "notam",
  2.5,
  "withdrawn",
  1,
  1.5,
];

function parseNotam(raw: AirspaceProperties["notam"]): AirspaceNotam[] {
  if (!raw) return [];
  if (Array.isArray(raw)) return raw;
  try {
    return JSON.parse(raw) as AirspaceNotam[];
  } catch {
    return [];
  }
}

function airspaceHoverPopupHtml(props: AirspaceProperties): string {
  const heading = [props.designator, props.name].filter(Boolean).join(" ");
  const limits =
    props.lower && props.upper ? `${props.lower} – ${props.upper}` : null;
  const notam = parseNotam(props.notam);
  const withdrawn = notam.some((n) => n.kind === "withdrawn");
  const schedule =
    props.schedule ?? notam.find((n) => n.schedule)?.schedule ?? null;

  return [
    '<div class="flex max-w-[18rem] flex-col gap-1">',
    `<strong class="text-sm font-semibold text-foreground">${escapeHtml(
      heading || props.kindLabel
    )}</strong>`,
    `<p class="text-xs leading-snug text-muted-foreground">${escapeHtml(
      props.source === "notam" ? "Utlyst via NOTAM" : props.kindLabel
    )}</p>`,
    limits
      ? `<p class="text-xs tabular-nums text-muted-foreground">${escapeHtml(
          limits
        )}</p>`
      : "",
    withdrawn
      ? '<p class="text-xs leading-snug text-muted-foreground">Indraget av NOTAM. Ingen restriktion gäller.</p>'
      : "",
    schedule
      ? `<p class="text-xs leading-snug text-muted-foreground">Endast enligt tidsschema: ${escapeHtml(
          schedule
        )}</p>`
      : "",
    notam.length
      ? `<p class="text-xs tabular-nums text-muted-foreground">${escapeHtml(
          notam.map((n) => n.id).join(", ")
        )}</p>`
      : "",
    "</div>",
  ].join("");
}

// "GND"/"SFC" = marknivå, "FL 95" = 9500 fot, rena tal är redan fot.
function lowerLimitFeet(lower: string | null): number {
  if (!lower) return Number.POSITIVE_INFINITY;
  const text = lower.trim().toUpperCase();
  if (text === "GND" || text === "SFC") return 0;
  const flightLevel = text.match(/^FL\s*(\d+)$/);
  if (flightLevel) return Number(flightLevel[1]) * 100;
  const feet = text.match(/^(\d+)/);
  return feet ? Number(feet[1]) : Number.POSITIVE_INFINITY;
}

const FREEFLIGHT_CEILING_FEET = 10000;
const FREEFLIGHT_RADIUS_KM = 60;

function distanceKm(a: [number, number], b: [number, number]): number {
  const toRad = Math.PI / 180;
  const [lonA, latA] = a;
  const [lonB, latB] = b;
  const h =
    Math.sin(((latB - latA) * toRad) / 2) ** 2 +
    Math.cos(latA * toRad) *
      Math.cos(latB * toRad) *
      Math.sin(((lonB - lonA) * toRad) / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.sqrt(h));
}

function geometryPositions(
  coordinates: GeoJSON.Position | GeoJSON.Position[] | GeoJSON.Position[][] | GeoJSON.Position[][][],
  out: GeoJSON.Position[] = []
): GeoJSON.Position[] {
  if (typeof coordinates[0] === "number") {
    out.push(coordinates as GeoJSON.Position);
    return out;
  }
  for (const part of coordinates as GeoJSON.Position[][]) {
    geometryPositions(part, out);
  }
  return out;
}

function extendBoundsWithGeometry(
  bounds: maplibregl.LngLatBounds,
  coordinates: GeoJSON.Position | GeoJSON.Position[] | GeoJSON.Position[][] | GeoJSON.Position[][][]
): void {
  if (typeof coordinates[0] === "number") {
    bounds.extend(coordinates as [number, number]);
    return;
  }
  for (const part of coordinates as GeoJSON.Position[][]) {
    extendBoundsWithGeometry(bounds, part);
  }
}


// Markörfärger speglar --ink-2 (startplats) och --accent (landningsplats).
const markerDotClass = (site: Site): string => {
  const landing = site.kind === "landningsplats";
  const shape = landing ? "size-4" : "size-[18px] rounded-full";
  if (!site.positionVerified) {
    return cn(
      shape,
      "border-2 border-dashed bg-white/90",
      landing ? "border-[#3774a3]" : "border-[#0f172b]"
    );
  }
  return cn(
    shape,
    "border-2 border-white shadow-[0_0_0_1px_rgba(15,23,43,0.35)]",
    landing ? "bg-[#3774a3]" : "bg-[#0f172b]"
  );
};

const siteAccessibleName = (site: Site): string =>
  [
    site.title,
    site.category.toLowerCase(),
    site.positionVerified ? null : "position ej verifierad",
  ]
    .filter(Boolean)
    .join(", ");

function sitePopupHtml(site: Site): string {
  const { min, max } = site.overview.wind.directionRange;
  const facts = `${site.overview.altitude.takeoffMetersAboveSea.toLocaleString(
    "sv-SE"
  )} m ö.h. · vind från ${windRangeShortSv(min, max)}`;
  return [
    '<div class="flex max-w-[18rem] flex-col gap-1">',
    `<p class="font-mono text-[10px] uppercase tracking-[0.14em] text-[#45556c]">${escapeHtml(
      site.category
    )}</p>`,
    `<strong class="text-sm font-semibold text-[#0f172b]">${escapeHtml(
      site.title
    )}</strong>`,
    site.excerpt
      ? `<p class="text-xs leading-snug text-[#45556c]">${escapeHtml(site.excerpt)}</p>`
      : "",
    `<p class="font-mono text-[11px] tabular-nums text-[#0f172b]">${escapeHtml(facts)}</p>`,
    site.positionVerified
      ? ""
      : '<p class="text-xs font-semibold text-[#b45309]">Position ej verifierad</p>',
    `<a href="/flyga-i-are/startplatser/${encodeURIComponent(
      site.slug
    )}" data-site-link class="mt-1 self-start font-mono text-[11px] uppercase tracking-[0.12em] text-[#2a5c82] underline underline-offset-4">Öppna platssida →</a>`,
    "</div>",
  ].join("");
}

const rectsOverlap = (a: DOMRect, b: DOMRect): boolean =>
  a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;

type MarkerEntry = {
  site: Site;
  marker: maplibregl.Marker;
  button: HTMLButtonElement;
  dot: HTMLSpanElement;
  label: HTMLSpanElement;
};

export interface SitesMapProps {
  sites?: Site[];
  className?: string;
  highlightedSlug?: string | null;
  selected?: { slug: string; at: number } | null;
}

const SitesMap: React.FC<SitesMapProps> = ({
  sites = defaultSites,
  className,
  highlightedSlug = null,
  selected = null,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const markersRef = useRef<Map<string, MarkerEntry>>(new Map());
  const showSiteRef = useRef<((slug: string) => void) | null>(null);
  const layoutLabelsRef = useRef<(() => void) | null>(null);
  const highlightedRef = useRef<string | null>(highlightedSlug);
  const navigate = useNavigate();
  const [basemap, setBasemap] = useState<BasemapId>("liberty");
  const [airspace, setAirspace] = useState<AirspaceResponse | null>(null);
  const [showAirspace, setShowAirspace] = useState(false);
  const locatedSites = useMemo(
    () => sites.filter((site) => hasPosition(site.overview.position.wgs84)),
    [sites]
  );

  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/airspace", { signal: controller.signal })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: AirspaceResponse | null) => {
        if (data?.features?.length) setAirspace(data);
      })
      .catch(() => {});
    return () => controller.abort();
  }, []);

  // Områden under FREEFLIGHT_CEILING_FEET och deras avstånd från
  // startplatsernas mittpunkt. Ligger inget inom radien säger panelen det
  // i klartext i stället för att visa en tom karta.
  const airspaceNearby = useMemo(() => {
    if (!airspace || locatedSites.length === 0) return null;
    const centre = sitesLngLatBounds(locatedSites).getCenter().toArray() as [number, number];
    const relevant = airspace.features.flatMap((feature) => {
      if (!feature.geometry || !("coordinates" in feature.geometry)) return [];
      const properties = feature.properties as unknown as AirspaceProperties;
      if (lowerLimitFeet(properties.lower) > FREEFLIGHT_CEILING_FEET) return [];
      const positions = geometryPositions(feature.geometry.coordinates);
      const km = Math.min(
        ...positions.map((position) => distanceKm(centre, position as [number, number]))
      );
      return [{ feature, properties, km }];
    });
    relevant.sort((a, b) => a.km - b.km);
    return {
      centre,
      inRange: relevant.filter((r) => r.km <= FREEFLIGHT_RADIUS_KM),
      nearest: relevant[0] ?? null,
    };
  }, [airspace, locatedSites]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !map.getLayer("airspace-fill")) return;
    const visibility = showAirspace ? "visible" : "none";
    for (const id of ["airspace-fill", "airspace-outline"]) {
      map.setLayoutProperty(id, "visibility", visibility);
    }

    if (!showAirspace || !airspaceNearby || airspaceNearby.inRange.length === 0) return;

    // Vidga bara till det som rör skärmflyg. Utan filtret drar ett
    // korridorområde på FL520 ut vyn över halva Skandinavien, och då syns
    // inte längre områdena som faktiskt ligger nära startplatserna.
    const bounds = sitesLngLatBounds(locatedSites);
    for (const { feature } of airspaceNearby.inRange) {
      if (!feature.geometry || !("coordinates" in feature.geometry)) continue;
      extendBoundsWithGeometry(bounds, feature.geometry.coordinates);
    }
    map.fitBounds(bounds, { padding: 48, duration: 600 });
  }, [showAirspace, airspaceNearby, locatedSites]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || locatedSites.length === 0) return;

    // React 19 strict mode mounts effects twice; if the container already has a
    // canvas from a previous mount, clear it before constructing a new map —
    // maplibre's style migration crashes when a leftover instance is present.
    while (el.firstChild) el.removeChild(el.firstChild);

    const bounds = sitesLngLatBounds(locatedSites);

    const map = new maplibregl.Map({
      container: el,
      style: styleForBasemap(basemap),
      bounds,
      // Högermarginalen ger plats åt namnetiketterna, nedre åt teckenförklaringen.
      fitBoundsOptions: {
        padding: { top: 64, bottom: 96, left: 40, right: 130 },
        maxZoom: 14,
        duration: 0,
      },
      attributionControl: false,
      locale: {
        "Map.Title": "Karta över startplatser i Åre",
        "NavigationControl.ZoomIn": "Zooma in",
        "NavigationControl.ZoomOut": "Zooma ut",
        "NavigationControl.ResetBearing": "Återställ kartans riktning mot norr",
        "AttributionControl.ToggleAttribution": "Visa eller dölj kartkällor",
      },
    });
    mapRef.current = map;
    map.on("style.load", () => map.setProjection({ type: "mercator" }));

    // Uppe till höger ligger luftrumspanelen, som annars täcker zoomknapparna.
    map.addControl(new maplibregl.NavigationControl(), "bottom-right");
    map.addControl(new maplibregl.AttributionControl(), "bottom-right");

    // Kompakt attribution på smala kartor startar utfälld och täcker
    // markörer. Fäll ihop den när kartan är klar; i-knappen finns kvar.
    map.once("idle", () => {
      const attribution = el.querySelector(".maplibregl-ctrl-attrib.maplibregl-compact-show");
      attribution?.classList.remove("maplibregl-compact-show");
      attribution?.removeAttribute("open");
    });

    const popup = new maplibregl.Popup({
      closeButton: false,
      closeOnClick: false,
      // Fokus ska stanna på markören; annars tappar den fokus och popupen stängs.
      focusAfterOpen: false,
      offset: 16,
      className: "sites-map-popup",
    });
    let pinnedSlug: string | null = null;
    let lastPointerType = "mouse";

    const showPopup = (entry: MarkerEntry, pinned: boolean) => {
      const { lat, lon } = entry.site.overview.position.wgs84;
      popup.setLngLat([lon, lat]).setHTML(sitePopupHtml(entry.site)).addTo(map);
      pinnedSlug = pinned ? entry.site.slug : null;
    };
    const hidePopup = () => {
      popup.remove();
      pinnedSlug = null;
    };

    const entries: MarkerEntry[] = locatedSites.map((site) => {
      const button = document.createElement("button");
      button.type = "button";
      button.dataset.siteMarker = site.slug;
      button.setAttribute("aria-label", siteAccessibleName(site));
      button.className =
        "group/marker relative flex size-8 cursor-pointer items-center justify-center outline-none focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#3774a3] data-[highlighted=true]:z-10";

      const dot = document.createElement("span");
      dot.setAttribute("aria-hidden", "true");
      dot.className = cn(
        markerDotClass(site),
        "transition-transform duration-200 group-hover/marker:scale-125 group-data-[highlighted=true]/marker:scale-150"
      );

      const label = document.createElement("span");
      label.setAttribute("aria-hidden", "true");
      label.textContent = site.title;
      label.className =
        "pointer-events-none absolute left-[calc(100%-6px)] top-1/2 -translate-y-1/2 whitespace-nowrap border border-[#0f172b]/15 bg-white/95 px-1.5 py-0.5 font-sans text-[12px] font-semibold leading-none text-[#0f172b] group-data-[highlighted=true]/marker:border-[#3774a3] group-data-[highlighted=true]/marker:bg-[#eef4f8]";

      button.append(dot, label);
      const marker = new maplibregl.Marker({ element: button, anchor: "center" })
        .setLngLat([site.overview.position.wgs84.lon, site.overview.position.wgs84.lat])
        .addTo(map);

      const entry: MarkerEntry = { site, marker, button, dot, label };
      const href = `/flyga-i-are/startplatser/${site.slug}`;

      button.addEventListener("pointerdown", (e) => {
        lastPointerType = e.pointerType;
      });
      // Två tryck i följd på en markör tolkas annars som dubbeltryck-zoom, och
      // då stoppar MapLibre klicket som ska öppna platssidan.
      for (const type of ["touchstart", "touchend"] as const) {
        button.addEventListener(type, (e) => e.stopPropagation(), { passive: true });
      }
      button.addEventListener("pointerenter", (e) => {
        if (e.pointerType === "mouse" && !pinnedSlug) showPopup(entry, false);
      });
      button.addEventListener("pointerleave", (e) => {
        if (e.pointerType === "mouse" && !pinnedSlug) hidePopup();
      });
      button.addEventListener("focus", () => {
        if (pinnedSlug !== site.slug) showPopup(entry, false);
      });
      button.addEventListener("blur", () => {
        if (!pinnedSlug) hidePopup();
      });
      // Pekskärm: första trycket visar popupen med länk, andra trycket öppnar
      // platssidan. Mus och tangentbord (detail 0) navigerar direkt.
      button.addEventListener("click", (e) => {
        const touchLike = e.detail !== 0 && lastPointerType !== "mouse";
        if (touchLike && pinnedSlug !== site.slug) {
          showPopup(entry, true);
          return;
        }
        navigate(href);
      });
      return entry;
    });
    markersRef.current = new Map(entries.map((entry) => [entry.site.slug, entry]));

    // Etiketten läggs till höger om markören, annars till vänster. Krockar
    // den åt båda hållen döljs den. Markerad plats (kort i listan) och
    // landningsplatser placeras först.
    const priority = (entry: MarkerEntry) =>
      (entry.site.slug === highlightedRef.current ? 2 : 0) +
      (entry.site.kind === "landningsplats" ? 1 : 0);
    const layoutLabels = () => {
      const ordered = [...entries].sort((a, b) => priority(b) - priority(a));
      const dots = entries.map((entry) => ({ entry, rect: entry.dot.getBoundingClientRect() }));
      const placed: DOMRect[] = [];
      const collides = (entry: MarkerEntry, rect: DOMRect) =>
        placed.some((other) => rectsOverlap(other, rect)) ||
        dots.some((d) => d.entry !== entry && rectsOverlap(d.rect, rect));
      for (const entry of ordered) {
        const { label } = entry;
        label.style.visibility = "visible";
        label.style.left = "";
        label.style.right = "";
        let rect = label.getBoundingClientRect();
        if (collides(entry, rect)) {
          label.style.left = "auto";
          label.style.right = "calc(100% - 6px)";
          rect = label.getBoundingClientRect();
        }
        if (collides(entry, rect) && entry.site.slug !== highlightedRef.current) {
          label.style.visibility = "hidden";
        } else {
          placed.push(rect);
        }
      }
    };
    layoutLabelsRef.current = layoutLabels;
    map.on("moveend", layoutLabels);
    map.once("idle", layoutLabels);

    showSiteRef.current = (slug: string) => {
      const entry = markersRef.current.get(slug);
      if (!entry) return;
      const { lat, lon } = entry.site.overview.position.wgs84;
      map.flyTo({ center: [lon, lat], zoom: Math.max(map.getZoom(), 13), duration: 600 });
      showPopup(entry, true);
    };

    map.on("click", (e) => {
      const target = e.originalEvent.target as Element | null;
      if (target?.closest?.("[data-site-marker], .maplibregl-popup")) return;
      hidePopup();
    });

    const onPopupLinkClick = (e: MouseEvent) => {
      const link = (e.target as Element | null)?.closest?.("a[data-site-link]");
      if (!link) return;
      e.preventDefault();
      navigate(link.getAttribute("href") ?? "/flyga-i-are/startplatser");
    };
    el.addEventListener("click", onPopupLinkClick);

    const attachAirspaceLayer = () => {
      if (!airspace || map.getSource("airspace")) return;

      map.addSource("airspace", { type: "geojson", data: airspace });

      map.addLayer({
        id: "airspace-fill",
        type: "fill",
        source: "airspace",
        layout: { visibility: showAirspace ? "visible" : "none" },
        paint: {
          "fill-color": airspaceColorExpression as never,
          "fill-opacity": 0.12,
        },
      });

      map.addLayer({
        id: "airspace-outline",
        type: "line",
        source: "airspace",
        layout: { visibility: showAirspace ? "visible" : "none" },
        paint: {
          "line-color": airspaceColorExpression as never,
          "line-width": airspaceLineWidthExpression as never,
        },
      });

      map.on("mousemove", "airspace-fill", (e) => {
        const feature = e.features?.[0];
        if (!feature || pinnedSlug) return;
        popup
          .setLngLat(e.lngLat)
          .setHTML(
            airspaceHoverPopupHtml(
              feature.properties as unknown as AirspaceProperties
            )
          )
          .addTo(map);
      });

      map.on("mouseleave", "airspace-fill", () => {
        if (!pinnedSlug) popup.remove();
      });
    };

    // `load` waits for a visually complete render (tiles, etc.). `styledata` with
    // dataType `style` runs once the stylesheet is ready — enough to add GeoJSON.
    map.on("styledata", (e) => {
      if (e.dataType !== "style") return;
      attachAirspaceLayer();
    });

    return () => {
      el.removeEventListener("click", onPopupLinkClick);
      popup.remove();
      for (const entry of entries) entry.marker.remove();
      markersRef.current = new Map();
      showSiteRef.current = null;
      layoutLabelsRef.current = null;
      mapRef.current = null;
      map.remove();
    };
  }, [locatedSites, navigate, basemap, airspace]);

  useEffect(() => {
    highlightedRef.current = highlightedSlug;
    for (const [slug, entry] of markersRef.current) {
      entry.button.dataset.highlighted = String(slug === highlightedSlug);
    }
    layoutLabelsRef.current?.();
  }, [highlightedSlug]);

  useEffect(() => {
    if (selected) showSiteRef.current?.(selected.slug);
  }, [selected]);

  const hasLanding = locatedSites.some((site) => site.kind === "landningsplats");
  const hasUnverified = locatedSites.some((site) => !site.positionVerified);
  const missingPosition = sites.length - locatedSites.length;

  return (
    <section
      aria-label="Startplatskarta med teckenförklaring"
      className={
        className ??
        "relative bg-muted w-full min-h-[min(70vh,28rem)] overflow-hidden border border-border"
      }
    >
      <RadioGroup.Root
        className="absolute top-3 left-3 z-10 flex max-w-[calc(100%-1.5rem)] flex-wrap gap-px border border-[#0f172b]/15 bg-white/95 p-0.5 backdrop-blur-sm"
        orientation="horizontal"
        value={basemap}
        onValueChange={(v) => setBasemap(v as BasemapId)}
        aria-label="Karttyp"
      >
        {BASEMAP_OPTIONS.map((opt) => (
          <RadioGroup.Item
            key={opt.id}
            value={opt.id}
            className={cn(
              "px-3 py-1.5 font-mono text-[11px] uppercase tracking-[0.12em] transition-colors outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent,#3774a3)] focus-visible:ring-offset-2 focus-visible:ring-offset-white",
              basemap === opt.id
                ? "bg-[#0f172b] text-white"
                : "text-[var(--slate-3,#45556c)] hover:bg-[#eef4f8] hover:text-[var(--ink-2,#0f172b)]"
            )}
          >
            {opt.label}
          </RadioGroup.Item>
        ))}
      </RadioGroup.Root>
      {airspace ? (
        <div className="absolute top-3 right-3 z-10 flex max-w-[calc(100%-1.5rem)] flex-col items-end gap-2">
          <button
            type="button"
            onClick={() => setShowAirspace((v) => !v)}
            aria-pressed={showAirspace}
            className={cn(
              "inline-flex items-center gap-2 border px-3 py-1.5 font-mono text-[11px] uppercase tracking-[0.12em] backdrop-blur-sm transition-colors outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent,#3774a3)] focus-visible:ring-offset-2 focus-visible:ring-offset-white",
              showAirspace
                ? "border-[#0f172b] bg-[#0f172b] text-white"
                : "border-[#0f172b]/15 bg-white/95 text-[var(--slate-3,#45556c)] hover:text-[var(--ink-2,#0f172b)]"
            )}
          >
            <span
              aria-hidden
              className={cn(
                "size-1.5 rounded-full transition-colors",
                showAirspace ? "bg-[#f59e0b]" : "bg-[var(--slate-2,#64758c)]"
              )}
            />
            Luftrum
          </button>

          {showAirspace ? (
            <div className="flex flex-col gap-2.5 border border-[#0f172b]/15 bg-white/95 p-3 backdrop-blur-sm" data-reveal="1" role="status">
              {airspaceNearby && airspaceNearby.inRange.length > 0 ? (
                <>
                  <ul className="flex flex-wrap gap-1.5">
                    {AIRSPACE_LEGEND.filter((entry) =>
                      airspaceNearby.inRange.some((r) => r.properties.kind === entry.kind)
                    ).map((entry) => (
                      <li
                        key={entry.kind}
                        className="inline-flex items-center gap-1.5 border border-[#0f172b]/12 px-2 py-0.5 font-mono text-[11px] text-[#45556c]"
                      >
                        <span
                          aria-hidden
                          className="size-2 shrink-0"
                          style={{ backgroundColor: AIRSPACE_COLOR[entry.kind] }}
                        />
                        {entry.label}
                      </li>
                    ))}
                  </ul>
                  <p className="max-w-[15rem] text-xs leading-snug text-[#45556c]">
                    {airspaceNearby.inRange.length} område
                    {airspaceNearby.inRange.length === 1 ? "" : "n"} under FL 100 inom{" "}
                    {FREEFLIGHT_RADIUS_KM} km.{" "}
                    {airspace.coverageNote ?? "Kontrollera NOTAM före flygning."}
                  </p>
                </>
              ) : (
                <p className="max-w-[16rem] text-xs leading-snug text-[#45556c]">
                  Inga R- eller D-områden under FL 100 inom {FREEFLIGHT_RADIUS_KM} km från
                  startplatserna.
                  {airspaceNearby?.nearest && (
                    <>
                      {" "}Närmast:{" "}
                      {[
                        airspaceNearby.nearest.properties.designator,
                        airspaceNearby.nearest.properties.name,
                      ]
                        .filter(Boolean)
                        .join(" ")}
                      , {Math.round(airspaceNearby.nearest.km)} km.
                    </>
                  )}{" "}
                  CTR och TMA ingår inte i lagret. Kontrollera NOTAM och{" "}
                  <Link
                    to="/flyga-i-are/xc-planerare"
                    className="underline underline-offset-2 text-[#2a5c82]"
                  >
                    XC-planeraren
                  </Link>
                  .
                </p>
              )}
            </div>
          ) : null}
        </div>
      ) : null}
      <ul
        aria-label="Teckenförklaring"
        className="pointer-events-none absolute bottom-3 left-3 z-10 flex flex-col gap-1 border border-[#0f172b]/15 bg-white/95 px-2.5 py-2 font-mono text-[11px] leading-none text-[#45556c]"
      >
        <li className="flex items-center gap-2">
          <span aria-hidden className="size-3 rounded-full border-2 border-white bg-[#0f172b] shadow-[0_0_0_1px_rgba(15,23,43,0.35)]" />
          Startplats
        </li>
        {hasLanding && (
          <li className="flex items-center gap-2">
            <span aria-hidden className="size-3 border-2 border-white bg-[#3774a3] shadow-[0_0_0_1px_rgba(15,23,43,0.35)]" />
            Landningsplats
          </li>
        )}
        {hasUnverified && (
          <li className="flex items-center gap-2">
            <span aria-hidden className="size-3 rounded-full border-2 border-dashed border-[#0f172b] bg-white" />
            Position ej verifierad
          </li>
        )}
        {missingPosition > 0 && (
          <li className="flex items-center gap-2">
            {missingPosition} plats{missingPosition === 1 ? "" : "er"} utan position visas inte
          </li>
        )}
      </ul>
      <div
        ref={containerRef}
        className="h-full min-h-[min(70vh,28rem)] w-full"
      />
    </section>
  );
};

export default SitesMap;
