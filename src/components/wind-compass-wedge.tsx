import { isAllDirections, windDirectionCaption } from "../utils/wind-direction";

/**
 * WindCompassWedge — enkel monoline-kompass med wind-wedge för optimalt
 * vindfönster på startplats. Inga gradients, filter eller animationer.
 * Sektorn ligger åt det håll vinden kommer *från*; pilen i sektorn pekar dit
 * vinden blåser, samma konvention som övriga vindpilar på sajten.
 */

function pt(cx: number, cy: number, r: number, deg: number) {
  const rad = ((deg - 90) * Math.PI) / 180;
  return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
}

export interface WindCompassWedgeProps {
  minDeg: number;
  maxDeg: number;
  useLabels?: boolean;
  size?: "sm" | "md";
}

export const WindCompassWedge = ({
  minDeg,
  maxDeg,
  size = "md",
  useLabels = false,
}: WindCompassWedgeProps) => {
  const cx = 50;
  const cy = 50;
  const sizeMap = { sm: useLabels ? 30 : 40, md: useLabels ? 38 : 46 };
  const outerR = sizeMap[size];

  const allDirections = isAllDirections(minDeg, maxDeg);
  let sweep = maxDeg - minDeg;
  if (sweep < 0) sweep += 360;
  const largeArc = sweep > 180 ? 1 : 0;
  const midDeg = minDeg + sweep / 2;
  const arrowTailY = cy - outerR + 5;
  const arrowTipY = cy - outerR * 0.32;

  const wedgeStart = pt(cx, cy, outerR, minDeg);
  const wedgeEnd = pt(cx, cy, outerR, maxDeg);
  const wedgePath = [
    `M ${cx} ${cy}`,
    `L ${wedgeStart.x} ${wedgeStart.y}`,
    `A ${outerR} ${outerR} 0 ${largeArc} 1 ${wedgeEnd.x} ${wedgeEnd.y}`,
    "Z",
  ].join(" ");

  const labels = [
    { t: "N", deg: 0 },
    { t: "Ö", deg: 90 },
    { t: "S", deg: 180 },
    { t: "V", deg: 270 },
  ];
  const labelR = outerR + 7;

  return (
    <svg
      className="shrink-0"
      width={useLabels ? 80 : 56}
      height={useLabels ? 80 : 56}
      viewBox="0 0 100 100"
      aria-label={
        allDirections
          ? "Startbar vind: alla riktningar"
          : `Startbar vind från ${windDirectionCaption(minDeg, maxDeg).toLowerCase()} (${minDeg}° till ${maxDeg}°)`
      }
      role="img"
    >
      {/* Ytterring */}
      <circle cx={cx} cy={cy} r={outerR} fill="none" stroke="var(--ink-2, #0f172b)" strokeWidth={0.8} opacity={0.6} />

      {allDirections ? (
        <circle cx={cx} cy={cy} r={outerR} fill="var(--hero-accent, #3774a3)" fillOpacity={0.25} stroke="var(--hero-accent, #3774a3)" strokeWidth={0.8} strokeOpacity={0.7} />
      ) : (
        <>
          <path d={wedgePath} fill="var(--hero-accent, #3774a3)" fillOpacity={0.25} />
          <path d={wedgePath} fill="none" stroke="var(--hero-accent, #3774a3)" strokeWidth={0.8} opacity={0.7} />
          <g transform={`rotate(${midDeg} ${cx} ${cy})`} fill="var(--ink-2, #0f172b)" stroke="var(--ink-2, #0f172b)">
            <line x1={cx} y1={arrowTailY} x2={cx} y2={arrowTipY - 4} strokeWidth={1.4} strokeLinecap="round" />
            <polygon points={`${cx},${arrowTipY} ${cx - 3},${arrowTipY - 6} ${cx + 3},${arrowTipY - 6}`} stroke="none" />
          </g>
        </>
      )}

      {/* Gradering var 30:e grad, kardinalstrecken längre */}
      {Array.from({ length: 12 }, (_, i) => i * 30).map((deg) => {
        const major = deg % 90 === 0;
        const p1 = pt(cx, cy, outerR - (major ? 5 : 2.5), deg);
        const p2 = pt(cx, cy, outerR, deg);
        return (
          <line
            key={deg}
            x1={p1.x}
            y1={p1.y}
            x2={p2.x}
            y2={p2.y}
            stroke="var(--ink-2, #0f172b)"
            strokeWidth={major ? 1 : 0.6}
            opacity={major ? 0.8 : 0.45}
          />
        );
      })}

      {/* Center-dot */}
      <circle cx={cx} cy={cy} r={1.6} fill="var(--ink-2, #0f172b)" />

      {/* Labels */}
      {useLabels &&
        labels.map(({ t, deg }) => {
          const p = pt(cx, cy, labelR, deg);
          return (
            <text
              key={t}
              x={p.x}
              y={p.y}
              textAnchor="middle"
              dominantBaseline="middle"
              fontSize={7}
              fontWeight={600}
              fontFamily="var(--font-mono)"
              fill="var(--ink-2, #0f172b)"
            >
              {t}
            </text>
          );
        })}
    </svg>
  );
};
