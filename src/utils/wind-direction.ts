export const DIRECTIONS_SV = [
  "nord",
  "nordnordost",
  "nordost",
  "ostnordost",
  "ost",
  "ostsydost",
  "sydost",
  "sydsydost",
  "syd",
  "sydsydväst",
  "sydväst",
  "västsydväst",
  "väst",
  "västnordväst",
  "nordväst",
  "nordnordväst",
] as const;

export function degToDirSv(deg: number): string {
  const d = ((deg % 360) + 360) % 360;
  const i = Math.round(d / 22.5) % 16;
  const raw = DIRECTIONS_SV[i];
  return raw.charAt(0).toUpperCase() + raw.slice(1);
}

export const isAllDirections = (min: number, max: number): boolean =>
  max - min >= 360;

export function windDirectionCaption(min: number, max: number): string {
  if (isAllDirections(min, max)) return "Alla riktningar";
  return `${degToDirSv(min)} till ${degToDirSv(max).toLowerCase()}`;
}

const COMPASS_8_SV = ["N", "NÖ", "Ö", "SÖ", "S", "SV", "V", "NV"] as const;

export const compassAbbrevSv = (deg: number): string => {
  const d = ((deg % 360) + 360) % 360;
  return COMPASS_8_SV[Math.round(d / 45) % 8];
};

// Skistar skickar engelska väderstreck ("W", "NE").
export const compassFromEnglish = (dir: string): string =>
  dir.toUpperCase().replace(/E/g, "Ö").replace(/W/g, "V");

export const windRangeShortSv = (min: number, max: number): string =>
  isAllDirections(min, max)
    ? "alla riktningar"
    : `${compassAbbrevSv(min)}–${compassAbbrevSv(max)}`;

export const formatMs = (ms: number, fractionDigits = 1): string =>
  ms.toLocaleString("sv-SE", {
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: fractionDigits,
  });

// Samma trösklar i alla vindwidgetar: under 9 m/s grön, 9–14 gul, från 15 röd.
export const WIND_THRESHOLDS_MS = { caution: 9, danger: 15 } as const;

export const windThresholdColor = (ms: number | null | undefined): string => {
  if (ms == null || !Number.isFinite(ms)) return "var(--slate, #62748e)";
  if (ms >= WIND_THRESHOLDS_MS.danger) return "var(--signal-danger, #dc2626)";
  if (ms >= WIND_THRESHOLDS_MS.caution) return "var(--signal-safety, #b45309)";
  return "var(--signal-ok, #16a34a)";
};

export const WIND_THRESHOLD_LEGEND = `Grön under ${WIND_THRESHOLDS_MS.caution} m/s · gul ${WIND_THRESHOLDS_MS.caution}–${WIND_THRESHOLDS_MS.danger - 1} m/s · röd från ${WIND_THRESHOLDS_MS.danger} m/s`;
