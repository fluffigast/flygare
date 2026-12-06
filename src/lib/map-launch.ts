import type { SiteCoordinate, TakeoffSite } from "../data/sites";

const EMERGENCY_CONTACT_NOTE =
  "Fler nödnummer (1177, Trafikverket vid kontaktledningar, flygledningen) finns under Nödkontakter på sidan Kontakt.";

const isCoordinate = (value: unknown): value is number =>
  typeof value === "number" && Number.isFinite(value);

// Saknas en del av ett koordinatpar räknas hela paret som saknat (0/0), så att
// kartan och nödinformationen kan känna igen det med hasPosition().
const mapPosition = (position: any): SiteCoordinate => {
  const wgs84 =
    isCoordinate(position?.wgs84Lat) && isCoordinate(position?.wgs84Lon)
      ? { lat: position.wgs84Lat, lon: position.wgs84Lon }
      : { lat: 0, lon: 0 };
  const sweref99 =
    isCoordinate(position?.sweref99Lat) && isCoordinate(position?.sweref99Lon)
      ? { lat: position.sweref99Lat, lon: position.sweref99Lon }
      : { lat: 0, lon: 0 };
  return { wgs84, sweref99 };
};

/**
 * Maps a CMS Launches collection document to the frontend TakeoffSite shape.
 */
export function mapLaunchToSite(launch: any): TakeoffSite {
  const richTextToString = (value: any): string => {
    if (typeof value === "string") return value;
    if (value?.root?.children) {
      return value.root.children
        .map((block: any) =>
          block.children?.map((child: any) => child.text ?? "").join("") ?? ""
        )
        .join("\n\n");
    }
    return "";
  };

  const isLanding = launch.type === "Landning";
  const descriptionText = richTextToString(launch.description);
  const descriptions = descriptionText
    ? descriptionText.split("\n\n").filter(Boolean)
    : [];

  return {
    id: launch.id?.toString() ?? launch.slug ?? "unknown",
    slug: launch.slug ?? launch.id?.toString() ?? "unknown",
    kind: isLanding ? "landningsplats" : "startplats",
    title: launch.name ?? "",
    excerpt: launch.excerpt ?? "",
    category: isLanding ? "Landningsplats" : "Startplats",
    // CMS-positionerna är inte avstämda mot någon källa.
    positionVerified: false,
    updatedAt: launch.updatedAt ?? new Date().toISOString(),
    overview: {
      position: mapPosition(launch.position),
      altitude: {
        takeoffMetersAboveSea: launch.altitudeMeters ?? 0,
        heightAboveLandingApproxMeters: launch.heightAboveLanding ?? 0,
      },
      wind: {
        directionRange: {
          min: launch.windDirMin ?? 0,
          max: launch.windDirMax ?? 360,
        },
        notes: launch.windNotes ?? "",
      },
      experienceLevel: {
        level: launch.experienceLevel ?? "medel",
        notes: launch.experienceNotes ?? "",
      },
      lastUpdated: new Date(launch.updatedAt ?? Date.now()),
    },
    description: descriptions,
    risks: (launch.risks ?? []).map((r: any) =>
      typeof r === "string" ? r : r?.text ?? ""
    ),
    emergency: {
      phoneNumber: "112",
      locationInstruction: launch.emergencyLocation
        ? `Ange "${launch.emergencyLocation}"`
        : "Ange din position.",
      contactNote: EMERGENCY_CONTACT_NOTE,
      position: mapPosition(launch.position),
    },
    content: descriptions.join("\n\n"),
  };
}
