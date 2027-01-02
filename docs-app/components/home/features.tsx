import Link from "next/link";
import { Figurine } from "@/components/figures/figurine";
import { ChevronRightIcon } from "@/components/icons";
import styles from "./features.module.css";

// feature, option, docs page name, docs page path
const FEATURES = [
  ["12-hour, 24-hour, or the browser's choice", "clock.type", "12h/24h Format", "/docs/features/clock-format"],
  ["Seconds field, wheel column and clock face", "clock.showSeconds", "Seconds", "/docs/features/seconds"],
  ["Hours, minutes or ranges that can't be picked", "clock.disabledTime", "Disabled Time", "/docs/features/disabled-time"],
  ["Render in the page instead of a modal", "ui.inline", "Inline Mode", "/docs/features/inline-mode"],
  ["Keyboard view", "ui.initialView", "Mobile Support", "/docs/features/mobile"],
  ["Button that clears the value", "ui.clearButton", "Clear Button", "/docs/features/clear-button"],
  ["Every text, in any language", "labels.*", "Localization", "/docs/advanced/localization"],
  ["Keyboard, focus trap and screen-reader labels", "built in", "Accessibility", "/docs/advanced/accessibility"],
  ["Events for every selection", "callbacks.*, picker.on()", "Events", "/docs/api/events"],
  ["Types for every option and event", "included", "TypeScript", "/docs/api/typescript"],
];

// these two say how a feature comes, they are not option names
const NOT_OPTIONS = ["built in", "included"];

export function Features() {
  return (
    <section className={styles.root} aria-labelledby="features-title">
      <div className={styles.box}>
        <div className={styles.head}>
          <h2 id="features-title" className={styles.title}>
            What the picker does
          </h2>
          <p className={styles.lead}>
            Every feature has an option and a page in the docs. Options are grouped by what they change:{" "}
            <code>clock</code>, <code>ui</code>, <code>labels</code>, <code>behavior</code>,{" "}
            <code>callbacks</code>. <Link href="/docs/api/options">All options</Link> are listed in the API
            reference.
          </p>
          <div className={styles.figure}>
            <Figurine name="hugger" />
          </div>
        </div>
        <ul className={styles.list}>
          {FEATURES.map(([feature, option, page, href]) => (
            <li key={href} className={styles.row}>
              <span className={styles.feature}>{feature}</span>
              <span className={styles.option}>{NOT_OPTIONS.includes(option) ? option : <code>{option}</code>}</span>
              <Link className={styles.docs} href={href}>
                {page}
                <ChevronRightIcon size={16} />
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
