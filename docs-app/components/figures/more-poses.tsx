
// The two poses the hero does not use: the lifter (160 x 180) and the sheet (180 x 160).
import {
  C_SKY,
  C_YELLOW,
  Cheeks,
  Clock,
  INK,
  LIMB,
  Limb,
  PALE,
  RED,
  SKY,
  SKY_WALL,
  YELLOW,
  line,
} from "@/components/figures/parts";

/** OK lifting a thick clock over its head. */
export function Lifter() {
  return (
    <>
      <Limb w={10} d="M62 156Q48 164 56 173" tip="M56 173L43 173" shoe={SKY} />
      <Limb w={10} d="M98 156Q112 164 104 173" tip="M104 173L117 173" shoe={SKY} />
      <rect x="26" y="94" width="108" height="70" rx="35" fill={YELLOW} />
      <circle cx="63" cy="118" r="5" fill={INK} />
      <circle cx="97" cy="118" r="5" fill={INK} />
      <path d="M72 127Q80 135 88 127" {...line} strokeWidth="3.5" />
      <text x="80" y="154" textAnchor="middle" fontSize="23" fontWeight="800" fill={INK}>
        OK
      </text>
      <Cheeks x={80} dx={33} y={128} r={6} />
      <Clock x={80} y={38} r={66} tilt={0} squash={0.42} depth={16} hour={9} colour={C_SKY} />
      <Limb w={9} d="M30 124Q2 106 30 75" />
      <circle cx="30" cy="74" r="8" fill={LIMB} />
      <Limb w={9} d="M130 124Q158 106 130 75" />
      <circle cx="130" cy="74" r="8" fill={LIMB} />
    </>
  );
}

/** A thick calendar sheet arm in arm with a small clock. */
export function Sheet() {
  return (
    <>
      <Limb w={9} d="M48 134Q40 144 42 153" tip="M42 153L30 153" shoe={YELLOW} />
      <Limb w={9} d="M82 134Q92 144 88 153" tip="M88 153L100 153" shoe={YELLOW} />
      <Limb w={8} d="M18 92Q0 88 5 68" />
      <rect x="22" y="36" width="104" height="104" rx="20" fill={SKY_WALL} />
      <rect x="12" y="26" width="104" height="104" rx="20" fill={PALE} />
      <path d="M12 58V46Q12 26 32 26H96Q116 26 116 46V58Z" fill={RED} />
      <path d="M40 14V38M88 14V38" fill="none" stroke={YELLOW} strokeWidth="9" strokeLinecap="round" />
      <text x="64" y="94" textAnchor="middle" fontSize="40" fontWeight="800" fill={INK}>
        31
      </text>
      <circle cx="49" cy="105" r="4.5" fill={INK} />
      <circle cx="79" cy="105" r="4.5" fill={INK} />
      <path d="M55 113Q64 122 73 113" {...line} strokeWidth="3.5" />
      <Cheeks x={64} dx={29} y={114} r={5} />

      <Limb w={8} d="M142 124L140 153" tip="M140 153L130 153" shoe={RED} />
      <Limb w={8} d="M158 124L162 153" tip="M162 153L171 153" shoe={RED} />
      <Limb w={8} d="M172 100Q180 94 176 76" />
      <Clock x={148} y={100} r={29} tilt={-6} squash={0.92} depth={10} hour={10} colour={C_YELLOW} />
      {/* the two arms hook into each other */}
      <Limb w={8} d="M108 92Q128 132 142 112" />
      <Limb w={8} d="M146 124Q122 134 120 108" />
    </>
  );
}
