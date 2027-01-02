
// The walker (220 x 250), the riders (150 x 140) and the runner (210 x 190).
import {
  BLUE,
  C_RED,
  C_SKY,
  C_YELLOW,
  Cheeks,
  Clock,
  Dial,
  Drum,
  GREEN,
  INK,
  LIMB,
  Limb,
  ORANGE,
  RED,
  RED_WALL,
  SKY,
  SKY_WALL,
  hourOf,
  line,
} from "@/components/figures/parts";

/** The picker's dial as a thick clock with a face, walking, a small red clock balanced on its raised hand. */
export function Walker({ turns }: { turns: number }) {
  return (
    <>
      <Limb w={13} d="M70 192Q48 212 52 240" tip="M52 240L51 241L36 241" shoe={RED} />
      <Limb w={13} d="M116 192Q146 212 142 240" tip="M142 240L143 241L162 241" shoe={RED} />
      <Limb w={12} d="M146 122Q182 110 172 70" />
      <circle cx="172" cy="68" r="10" fill={LIMB} />
      <Clock x={172} y={36} r={26} tilt={-76} squash={0.82} depth={10} hour={hourOf(turns)} colour={C_RED} />

      <Drum x={90} y={128} r={76} tilt={-28} squash={0.94} depth={14} colour={[SKY, SKY_WALL]} />
      <circle cx="90" cy="128" r="62" fill={BLUE} />
      {/* eyes above the middle, mouth to its right: the hand at 8 runs down to the left past both */}
      <ellipse cx="77" cy="111" rx="6" ry="8" fill={INK} />
      <ellipse cx="103" cy="111" rx="6" ry="8" fill={INK} />
      <path d="M84 150Q94 159 104 150" {...line} strokeWidth="4" />
      <Cheeks x={90} dx={28} y={134} r={6} />
      <g fontWeight="700">
        <Dial x={90} y={128} r={50} size={12} knob={11} width={5} turns={turns} />
      </g>
      <Limb w={11} d="M24 150Q10 184 44 196" />
    </>
  );
}

/** The two dots of the colon riding a flat clock. Drawn in the sketch's page pixels. */
export function Riders() {
  return (
    <>
      <Clock x={262} y={312} r={65} tilt={-8} squash={0.42} depth={18} hour={6} colour={C_YELLOW} />
      <Limb w={6} d="M228 300Q218 322 222 358" tip="M222 358L213 360" shoe={RED_WALL} />
      <Limb w={6} d="M244 301Q250 324 244 359" tip="M244 359L253 361" shoe={RED_WALL} />
      <Limb w={6} d="M218 278Q200 270 204 246" />
      <Limb w={6} d="M254 278Q272 268 268 242" />
      <circle cx="236" cy="282" r="23" fill={RED} />
      <path d="M222 277Q227 271 232 277M242 277Q247 271 252 277" {...line} strokeWidth="3.5" />
      <path d="M229 287Q237 300 245 287Z" {...line} strokeWidth="3" fill={INK} />

      <Limb w={6} d="M283 314Q272 326 276 349" tip="M276 349L267 351" shoe={RED_WALL} />
      <Limb w={6} d="M301 314Q314 324 308 346" tip="M308 346L317 347" shoe={RED_WALL} />
      <circle cx="292" cy="296" r="23" fill={RED} />
      <circle cx="285" cy="291" r="3.5" fill={INK} />
      <circle cx="301" cy="290" r="3.5" fill={INK} />
      <path d="M288 301Q293 307 299 300" {...line} strokeWidth="3" />
      <Limb w={6} d="M271 300Q262 316 274 325" />
      <Limb w={6} d="M313 298Q326 308 318 317" />
    </>
  );
}

/** The hour field running from a falling clock, looking back. */
export function Runner({ turns }: { turns: number }) {
  return (
    <>
      <path d="M140 8V22M158 3V20M176 12V26" fill="none" stroke={LIMB} strokeWidth="4" strokeLinecap="round" />
      <Clock x={156} y={68} r={44} tilt={24} squash={0.76} depth={14} hour={7} colour={C_SKY} />
      <g transform="translate(82 109) scale(0.84) rotate(-9)">
        <Limb w={10} d="M-22 44Q-30 74 -56 82" tip="M-56 82L-70 79" shoe={GREEN} />
        <Limb w={10} d="M20 46Q50 54 50 84" tip="M50 84L60 95" shoe={GREEN} />
        <Limb w={9} d="M-48 2Q-76 -2 -76 -28" />
        <Limb w={9} d="M48 8Q70 26 84 10" />
        <rect x="-55" y="-52" width="110" height="104" rx="28" fill={ORANGE} />
        <text y="2" textAnchor="middle" fontSize="54" fontWeight="800" fill={INK}>
          {String(hourOf(turns)).padStart(2, '0')}
        </text>
        <circle cx="10" cy="18" r="5" fill={INK} />
        <circle cx="38" cy="16" r="5" fill={INK} />
        <ellipse cx="26" cy="36" rx="7" ry="9" fill={INK} />
        <circle cx="-4" cy="31" r="6" fill={RED} opacity="0.35" />
      </g>
    </>
  );
}
