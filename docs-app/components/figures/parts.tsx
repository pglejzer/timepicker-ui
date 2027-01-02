import styles from "@/components/figures/figurine.module.css";

// What every figure is made of: the thick clock, a limb, cheeks and the colours.
// Limbs turn light in the dark theme; faces and dial marks stay dark in both.
export const LIMB = 'var(--figure-limb)';
export const INK = 'var(--figure-ink)';
export const PALE = 'var(--scene-light)';

export const RED = 'var(--figure-red)';
export const RED_WALL = 'var(--figure-red-wall)';
export const SKY = 'var(--figure-sky)';
export const SKY_WALL = 'var(--figure-sky-wall)';
export const BLUE = 'var(--figure-blue)';
export const GREEN = 'var(--figure-green)';
export const GREEN_WALL = 'var(--figure-green-wall)';
export const YELLOW = 'var(--figure-yellow)';
export const YELLOW_WALL = 'var(--figure-yellow-wall)';
export const ORANGE = 'var(--figure-orange)';
export const ORANGE_WALL = 'var(--figure-orange-wall)';

// A clock's face and its darker wall.
export const C_RED = [RED, RED_WALL];
export const C_SKY = [SKY, SKY_WALL];
export const C_GREEN = [GREEN, GREEN_WALL];
export const C_YELLOW = [YELLOW, YELLOW_WALL];
export const C_ORANGE = [ORANGE, ORANGE_WALL];

export const HOURS = Array.from({ length: 12 }, (_, i) => i * 30);
const GROOVES = [0.5, 0.68, 0.86, 2.15, 2.35];

/** The hour on the dial, 1 to 12, of a count that runs on past 12 so that a hand turns the short way. */
export const hourOf = (turns: number) => ((turns % 12) + 12) % 12 || 12;

// Server and browser may differ in the last digits of a sine: markup holds rounded numbers only.
const round = (value: number) => Math.round(value * 100) / 100;

type DialProps = { x: number; y: number; r: number; size: number; knob: number; width: number; turns: number };

const turn = (degrees: number, x: number, y: number) => ({ rotate: `${degrees}deg`, transformOrigin: `${x}px ${y}px` });

/** The picker's dial: twelve numbers and one hand that ends in a round knob on the hour. */
export function Dial({ x, y, r, size, knob, width, turns }: DialProps) {
  return (
    <g className={styles.dial} textAnchor="middle" dominantBaseline="central" fontSize={size}>
      {HOURS.map((a, i) => (
        <text key={a} x={round(x + r * Math.sin((a * Math.PI) / 180))} y={round(y - r * Math.cos((a * Math.PI) / 180))}>
          {i || 12}
        </text>
      ))}
      <g className={styles.dialHand} style={turn(turns * 30, x, y)}>
        <path d={`M${x} ${y}V${y - r}`} strokeWidth={width} />
        <circle cx={x} cy={y - r} r={knob} />
        {/* turned back, so that the number stays upright */}
        <text className={styles.dialHour} x={x} y={y - r} style={turn(turns * -30, x, y - r)}>
          {hourOf(turns)}
        </text>
      </g>
      <circle cx={x} cy={y} r="6" />
    </g>
  );
}

/** For the strokes of a face. */
export const line = { fill: 'none', stroke: INK, strokeLinecap: 'round', strokeLinejoin: 'round' } as const;

export type DrumProps = { x: number; y: number; r: number; tilt: number; squash: number; depth: number; colour: string[] };

// A thick disc: a face ellipse and a side wall with a few grooves, `depth` px below it.
export function Drum({ x, y, r, tilt, squash, depth, colour: [face, wall] }: DrumProps) {
  const b = r * squash;
  return (
    <g transform={`translate(${x} ${y}) rotate(${tilt})`}>
      <path d={`M${-r} 0V${depth}A${r} ${b} 0 0 0 ${r} ${depth}V0Z`} fill={wall} />
      {GROOVES.map((t) => (
        <path
          key={t}
          d={`M${round(r * Math.cos(t))} ${round(b * Math.sin(t) + depth * 0.25)}v${depth * 0.5}`}
          stroke={INK}
          strokeWidth="2.5"
          strokeLinecap="round"
        />
      ))}
      <ellipse rx={r} ry={b} fill={face} />
    </g>
  );
}

// A drum with twelve ticks and two hands in the plane of its face.
export function Clock({ hour, ...drum }: DrumProps & { hour: number }) {
  const { x, y, r, tilt, squash } = drum;
  const angle = (hour * Math.PI) / 6;
  return (
    <>
      <Drum {...drum} />
      <g transform={`translate(${x} ${y}) rotate(${tilt}) scale(1 ${squash})`} stroke={INK} strokeLinecap="round">
        {HOURS.map((a) => (
          <path key={a} d={`M0 ${-r * 0.83}V${-r * 0.73}`} strokeWidth={r * 0.065} transform={`rotate(${a})`} />
        ))}
        <path d={`M0 0L${round(Math.sin(angle) * r * 0.4)} ${round(-Math.cos(angle) * r * 0.4)}`} strokeWidth={r * 0.14} />
        <path d={`M0 0V${-r * 0.6}`} strokeWidth={r * 0.1} />
        <circle r={r * 0.11} fill={INK} stroke="none" />
      </g>
    </>
  );
}

// A limb is a thick line; a shoe is a short coloured one that starts where the limb ends.
export function Limb({ d, w, tip, shoe }: { d: string; w: number; tip?: string; shoe?: string }) {
  return (
    <>
      <path d={d} fill="none" stroke={LIMB} strokeWidth={w} strokeLinecap="round" />
      {tip && <path d={tip} fill="none" stroke={shoe} strokeWidth={w * 1.35} strokeLinecap="round" strokeLinejoin="round" />}
    </>
  );
}

export function Cheeks({ x = 0, dx, y, r }: { x?: number; dx: number; y: number; r: number }) {
  return (
    <g fill={PALE} opacity="0.4">
      <circle cx={x - dx} cy={y} r={r} />
      <circle cx={x + dx} cy={y} r={r} />
    </g>
  );
}
