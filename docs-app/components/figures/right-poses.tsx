
// The tower (170 x 310), the sleeper (180 x 170) and the hugger (120 x 140).
import {
  C_GREEN,
  C_ORANGE,
  C_SKY,
  C_YELLOW,
  Cheeks,
  Clock,
  GREEN,
  INK,
  LIMB,
  Limb,
  PALE,
  RED,
  RED_WALL,
  SKY,
  YELLOW,
  line,
} from "@/components/figures/parts";

/** OK holds a flat clock, the wheel 11, 12, 01 stands on it. Drawn in the sketch's page pixels. */
export function Tower() {
  return (
    <>
      <g transform="translate(1040 520) scale(0.85)">
        <Limb w={11} d="M-24 36Q-52 54 -34 75" tip="M-34 75L-50 77" shoe={SKY} />
        <Limb w={11} d="M24 36Q52 54 34 75" tip="M34 75L50 77" shoe={SKY} />
        <rect x="-72" y="-46" width="144" height="90" rx="45" fill={YELLOW} />
        <circle cx="-22" cy="-15" r="6" fill={INK} />
        <circle cx="22" cy="-15" r="6" fill={INK} />
        <path d="M-8 -5Q0 -11 8 -5" {...line} strokeWidth="4" />
        <text y="29" textAnchor="middle" fontSize="34" fontWeight="800" fill={INK}>
          OK
        </text>
        <Cheeks dx={42} y={-3} r={7} />
      </g>
      <Clock x={1040} y={426} r={66} tilt={-3} squash={0.38} depth={18} hour={12} colour={C_SKY} />
      <Limb w={9} d="M984 512Q958 494 990 464" />
      <circle cx="990" cy="463" r="8" fill={LIMB} />
      <Limb w={9} d="M1096 512Q1122 492 1090 461" />
      <circle cx="1090" cy="460" r="8" fill={LIMB} />
      {/* its shoes are at y 128 of its own drawing, page 442: on the face, behind the front rim */}
      <g transform="translate(1040 357.5) scale(0.66)">
        <Limb w={13} d="M-20 88L-22 128" tip="M-22 128H-36" shoe={RED} />
        <Limb w={13} d="M20 88L22 128" tip="M22 128H36" shoe={RED} />
        <Limb w={12} d="M-48 14Q-78 20 -98 -8" />
        <Limb w={12} d="M48 14Q80 12 96 -22" />
        <rect x="-54" y="-100" width="108" height="196" rx="54" fill={GREEN} />
        <rect x="-42" y="-27" width="84" height="46" rx="16" fill={PALE} opacity="0.55" />
        <g textAnchor="middle" fill={INK} fontWeight="700">
          <text y="-46" fontSize="27">
            11
          </text>
          <text y="9" fontSize="38">
            12
          </text>
          <text y="82" fontSize="25">
            01
          </text>
        </g>
        <circle cx="-17" cy="36" r="7" fill={INK} />
        <circle cx="17" cy="36" r="7" fill={INK} />
        <ellipse cy="53" rx="6" ry="7" fill={INK} />
        <Cheeks dx={34} y={48} r={7} />
      </g>
    </>
  );
}

// PM lying on its side, and the arm that hangs over the edge of what it lies on.
function SleepingBody() {
  return (
    <>
      {/* lying on its side: the whole figure is turned a quarter */}
      <g transform="translate(86 86) rotate(-90)">
        <rect x="-34" y="-50" width="68" height="100" rx="28" fill={RED} />
        <path d="M-22 -24Q-15 -15 -8 -24M8 -24Q15 -15 22 -24" {...line} strokeWidth="4.5" />
        <path d="M-8 -8Q0 0 8 -8" {...line} strokeWidth="4" />
        <Cheeks dx={23} y={-7} r={6} />
        <text y="33" textAnchor="middle" fontSize="27" fontWeight="800" fill={INK}>
          PM
        </text>
      </g>
      {/* one arm hangs over the rim */}
      <Limb w={9} d="M74 106Q50 118 48 154" />
      <circle cx="48" cy="156" r="8" fill={RED_WALL} />
    </>
  );
}

/** PM asleep on its side on a thick clock that lies flat, a smaller clock falling towards it. */
export function Sleeper() {
  return (
    <>
      <path d="M140 3V11M152 1V13M164 5V12" fill="none" stroke={LIMB} strokeWidth="4" strokeLinecap="round" />
      <Clock x={152} y={32} r={23} tilt={24} squash={0.72} depth={9} hour={5} colour={C_YELLOW} />
      <Clock x={90} y={122} r={74} tilt={0} squash={0.34} depth={22} hour={9} colour={C_GREEN} />
      <Limb w={9} d="M126 76Q152 68 160 82" tip="M160 82L163 93" shoe={YELLOW} />
      <Limb w={9} d="M126 100Q146 108 158 108" tip="M158 108L166 101" shoe={YELLOW} />
      <SleepingBody />
    </>
  );
}

/** PM without the clocks: body and both feet rest on the line y 120, the edge it lies on. */
export function Pm() {
  return (
    <>
      <Limb w={9} d="M126 90Q152 88 158 106" tip="M158 106L162 113" shoe={YELLOW} />
      <Limb w={9} d="M126 106Q146 118 158 114" tip="M158 114L166 110" shoe={YELLOW} />
      <SleepingBody />
    </>
  );
}

/** AM, just awake, hugging a clock: it stands on two shoes and holds the clock with both arms. */
export function Hugger() {
  return (
    <g transform="translate(60 66) rotate(-8)">
      <Limb w={7} d="M-24 24Q-38 42 -36 65" tip="M-36 65L-46 66" shoe={RED} />
      <Limb w={7} d="M26 24Q42 48 38 75" tip="M38 75L48 74" shoe={RED} />
      <path d="M-42 20V-8C-42 -76 42 -76 42 -8V20Q42 28 34 28H-34Q-42 28 -42 20Z" fill={SKY} />
      <text y="-35" textAnchor="middle" fontSize="18" fontWeight="800" fill={INK}>
        AM
      </text>
      <circle cx="-13" cy="-20" r="4" fill={INK} />
      <path d="M7 -20H19" {...line} strokeWidth="4" />
      <ellipse cx="2" cy="-9" rx="4" ry="4.5" fill={INK} />
      <Clock x={3} y={27} r={31} tilt={8} squash={0.88} depth={10} hour={8} colour={C_ORANGE} />
      <Limb w={7} d="M-39 -6Q-48 28 -21 33" />
      <Limb w={7} d="M40 -6Q49 26 29 35" />
      <circle cx="-21" cy="33" r="5.5" fill={LIMB} />
      <circle cx="29" cy="35" r="5.5" fill={LIMB} />
    </g>
  );
}
