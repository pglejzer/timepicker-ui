// The large picker the parts have left, drawn in the units of the real one (328 x 531): the holes where
// they were, its shadow with the sun seen through them, and the hand that sets the sun.
import { type KeyboardEvent, type PointerEvent, useId } from "react";
import figureStyles from "@/components/figures/figurine.module.css";
import { Dial, hourOf } from "@/components/figures/parts";
import styles from "./hero.module.css";

// Who left: the hour, the two dots of the colon, AM, PM and OK.
const GAPS = (
  <>
    <rect x="22" y="64" width="92" height="88" rx="26" />
    <circle cx="131" cy="93" r="10" />
    <circle cx="131" cy="123" r="10" />
    <rect x="246" y="62" width="62" height="42" rx="21" />
    <rect x="246" y="112" width="62" height="42" rx="21" />
    <rect x="234" y="464" width="72" height="40" rx="20" />
  </>
);

const SLAB = <rect className={styles.slab} width="328" height="531" rx="14" />;

export function PickerShadow() {
  return (
    <div className={`${styles.picker} ${styles.pickerFall}`}>
      <svg viewBox="0 0 328 531">
        <g className={figureStyles.fall} style={{ transformOrigin: '0 531px' }}>
          {SLAB}
          <g className={styles.gap}>{GAPS}</g>
        </g>
      </svg>
    </div>
  );
}

export function Picker({ turns, onTurns }: { turns: number; onTurns: (turns: number) => void }) {
  const cut = useId();
  const hour = hourOf(turns);
  // Counts on the short way round, so that the hand never goes back from 12 to 1.
  const set = (next: number) => onTurns(turns + ((((next - turns) % 12) + 18) % 12) - 6);

  const point = (event: PointerEvent<HTMLDivElement>) => {
    const { left, top, width, height } = event.currentTarget.getBoundingClientRect();
    const x = event.clientX - left - width / 2;
    const y = event.clientY - top - height / 2;
    set(Math.round(Math.atan2(x, -y) / (Math.PI / 6)));
  };

  const press = (event: KeyboardEvent) => {
    const keys: Record<string, number> = {
      ArrowRight: turns + 1,
      ArrowUp: turns + 1,
      ArrowLeft: turns - 1,
      ArrowDown: turns - 1,
      Home: 1,
      End: 12,
    };
    if (!(event.key in keys)) return;
    event.preventDefault();
    set(keys[event.key]);
  };

  return (
    <div className={styles.picker}>
      <svg viewBox="0 0 328 531" aria-hidden="true">
        {SLAB}
        <clipPath id={cut}>{GAPS}</clipPath>
        {/* a hole shows the thickness of the slab along its upper edge */}
        <g clipPath={`url(#${cut})`}>
          <g className={styles.wall}>{GAPS}</g>
          <g className={styles.gap} transform="translate(0 7)">
            {GAPS}
          </g>
        </g>
        <text x="24" y="42" fontSize="18">
          Select time
        </text>
        <rect className={styles.soft} x="148" y="68" width="88" height="80" rx="8" />
        <circle className={styles.soft} cx="164" cy="312" r="128" />
        <g textAnchor="middle" dominantBaseline="central">
          <text x="192" y="108" fontSize="51">
            00
          </text>
          <text x="178" y="484" fontSize="18" fontWeight="600">
            Cancel
          </text>
        </g>
        <Dial x={164} y={312} r={103} size={19} knob={23} width={4} turns={turns} />
        {/* a chevron on each side of the knob, along the circle: the hand can be turned */}
        <g
          className={figureStyles.dialHand}
          style={{ rotate: `${turns * 30}deg`, transformOrigin: '164px 312px' }}
          fill="none"
          strokeWidth="4"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M167 203l-6 6 6 6" transform="rotate(-18.6 164 312)" />
          <path d="M161 203l6 6-6 6" transform="rotate(18.6 164 312)" />
        </g>
      </svg>
      <div
        className={styles.dial}
        role="slider"
        tabIndex={0}
        aria-label="Hour"
        aria-valuemin={1}
        aria-valuemax={12}
        aria-valuenow={hour}
        aria-valuetext={`${hour} o'clock`}
        onKeyDown={press}
        onPointerDown={(event) => {
          event.currentTarget.setPointerCapture(event.pointerId);
          point(event);
        }}
        onPointerMove={(event) => {
          if (event.currentTarget.hasPointerCapture(event.pointerId)) point(event);
        }}
      />
    </div>
  );
}
