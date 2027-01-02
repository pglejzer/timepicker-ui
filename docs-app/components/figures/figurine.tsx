import styles from "@/components/figures/figurine.module.css";
import { type ReactNode, useId } from 'react';
import { Riders, Runner, Walker } from "@/components/figures/left-poses";
import { Colon } from "@/components/figures/middle-poses";
import { Lifter, Sheet } from "@/components/figures/more-poses";
import { Hugger, Pm, Sleeper, Tower } from "@/components/figures/right-poses";

export type FigurineName =
  | 'walker'
  | 'runner'
  | 'tower'
  | 'riders'
  | 'sleeper'
  | 'pm'
  | 'hugger'
  | 'colon'
  | 'lifter'
  | 'sheet';

// Each box has the figure's natural size, its feet on the bottom edge: x, y, width and height.
const FIGURES: Record<FigurineName, { box: number[]; Pose: (props: { turns: number }) => ReactNode }> = {
  walker: { box: [0, 0, 220, 250], Pose: Walker },
  runner: { box: [0, 0, 210, 190], Pose: Runner },
  tower: { box: [955, 280, 170, 310], Pose: Tower },
  riders: { box: [187, 226, 150, 140], Pose: Riders },
  sleeper: { box: [0, 0, 180, 170], Pose: Sleeper },
  pm: { box: [30, 48, 145, 72], Pose: Pm },
  hugger: { box: [0, 0, 120, 140], Pose: Hugger },
  colon: { box: [0, 0, 80, 156], Pose: Colon },
  lifter: { box: [0, 0, 160, 180], Pose: Lifter },
  sheet: { box: [0, 0, 180, 160], Pose: Sheet },
};

type FigurineProps = {
  name: FigurineName;
  /** The hour of the sun, on the runner and the walker. */
  turns?: number;
  /** Only one of the two, for a floor that lays every shadow under every figure. */
  layer?: 'shadow' | 'pose';
};

/** A figure and its flat shadow, which falls the way the picker's hour hand points. */
export function Figurine({ name, turns = 8, layer }: FigurineProps) {
  const { box, Pose } = FIGURES[name];
  const flat = useId();
  const pose = <Pose turns={turns} />;
  return (
    <svg className={styles.root} viewBox={box.join(' ')} aria-hidden="true">
      {layer !== 'pose' && (
        <>
          <filter id={flat} colorInterpolationFilters="sRGB">
            <feFlood className={styles.shade} />
            <feComposite in2="SourceAlpha" operator="in" />
          </filter>
          <g className={styles.fall} style={{ transformOrigin: `0 ${box[1] + box[3]}px` }}>
            <g filter={`url(#${flat})`}>{pose}</g>
          </g>
        </>
      )}
      {layer !== 'shadow' && pose}
    </svg>
  );
}
