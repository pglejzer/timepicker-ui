// The file of parts that walked out of the picker: each is a link to the option that sets it.
import Link from "next/link";
import { Figurine, type FigurineName } from "@/components/figures/figurine";
import styles from "./hero.module.css";

type Part = { name: FigurineName; option: string; hint: string; href: string };

// The hints are the ones of the section "parts".
const CLOCK_TYPE = {
  option: "clock.type",
  hint: "'12h', '24h' or 'auto' from the locale.",
  href: "/docs/api/options#clock-options",
};

// From the left.
export const FILE: Part[] = [
  {
    name: "runner",
    option: "clock.incrementHours",
    hint: "Hour step: 1, 2, 3, 4 or 6.",
    href: "/docs/api/options#clock-options",
  },
  {
    name: "walker",
    option: "ui.mode",
    hint: "'clock', 'wheel' or 'compact-wheel'.",
    href: "/docs/api/options#ui-options",
  },
  {
    name: "tower",
    option: "labels.ok",
    hint: "Button text. Optional in inline mode.",
    href: "/docs/api/options#labels-options",
  },
  { name: "hugger", ...CLOCK_TYPE },
  { name: "colon", option: ".tp-ui-dots", hint: "Every part has a stable tp-ui- class.", href: "/docs/api/css-classes" },
];

// PM sleeps on top of the picker.
export const PM: Part = { name: "pm", ...CLOCK_TYPE };

const placeOf = (name: FigurineName) => `${styles.at} ${styles[`at${name[0].toUpperCase()}${name.slice(1)}`]}`;

export function Shadow({ name, turns }: { name: FigurineName; turns: number }) {
  return (
    <span className={placeOf(name)}>
      <Figurine name={name} turns={turns} layer="shadow" />
    </span>
  );
}

export function PartLink({ part: { name, option, hint, href }, turns }: { part: Part; turns: number }) {
  return (
    <Link className={placeOf(name)} href={href}>
      <Figurine name={name} turns={turns} layer="pose" />
      <span className="sr-only">{`${option}: ${hint}`}</span>
      <span className={styles.tag} aria-hidden="true">
        {option}
      </span>
    </Link>
  );
}
