
// The colon (80 x 156): its two dots, one standing on the other's head, so that they still read as ":".
import { Cheeks, INK, LIMB, Limb, RED, RED_WALL, line } from "@/components/figures/parts";

export function Colon() {
  return (
    <>
      <Limb w={7} d="M30 126Q22 139 27 151" tip="M27 151L17 151" shoe={RED_WALL} />
      <Limb w={7} d="M50 126Q58 139 53 151" tip="M53 151L63 151" shoe={RED_WALL} />
      {/* the lower one reaches up for the ankles */}
      <Limb w={6} d="M20 102Q6 88 29 80" />
      <Limb w={6} d="M60 102Q74 88 51 80" />
      <circle cx="40" cy="108" r="23" fill={RED} />
      <circle cx="33" cy="104" r="3.5" fill={INK} />
      <circle cx="47" cy="104" r="3.5" fill={INK} />
      <path d="M34 118Q40 113 46 118" {...line} strokeWidth="3" />
      <Cheeks x={40} dx={15} y={113} r={4.5} />

      <Limb w={7} d="M31 52Q23 68 30 84" tip="M30 84L22 86" shoe={RED_WALL} />
      <Limb w={7} d="M49 52Q57 68 50 84" tip="M50 84L58 86" shoe={RED_WALL} />
      <circle cx="29" cy="80" r="4.5" fill={LIMB} />
      <circle cx="51" cy="80" r="4.5" fill={LIMB} />

      <Limb w={6} d="M22 34Q6 34 6 17" />
      <Limb w={6} d="M58 34Q74 34 74 50" />
      <circle cx="40" cy="34" r="23" fill={RED} />
      <path d="M29 30Q33 25 37 30M43 30Q47 25 51 30" {...line} strokeWidth="3" />
      <path d="M34 39Q40 49 46 39Z" {...line} strokeWidth="2.5" fill={INK} />
      <Cheeks x={40} dx={15} y={40} r={4.5} />
    </>
  );
}
