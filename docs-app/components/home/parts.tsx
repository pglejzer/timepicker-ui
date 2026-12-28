"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { CodeWindow } from "./code-window";
import { LivePicker } from "./live-picker";
import styles from "./parts.module.css";
import section from "./section.module.css";

type Part = {
  name: string;
  hint: string;
  selector: string;
  options: Record<string, unknown>;
  code: string;
  language?: string;
};

const call = (group: string, line: string) =>
  `new TimepickerUI(input, {\n  ${group}: {\n    ${line}\n  },\n}).create();`;

const PARTS: Part[] = [
  {
    name: "clock.type",
    hint: "'12h', '24h' or 'auto' from the locale.",
    selector: ".tp-ui-type-mode",
    options: { clock: { type: "12h" } },
    code: call("clock", "type: '12h',"),
  },
  {
    name: "clock.incrementHours",
    hint: "Hour step: 1, 2, 3, 4 or 6.",
    selector: ".tp-ui-hour",
    options: { clock: { incrementHours: 2 } },
    code: call("clock", "incrementHours: 2,"),
  },
  {
    name: "clock.incrementMinutes",
    hint: "Minute step, for example 5 or 15.",
    selector: ".tp-ui-minutes",
    options: { clock: { incrementMinutes: 15 } },
    code: call("clock", "incrementMinutes: 15,"),
  },
  {
    name: "clock.discreteHourJump",
    hint: "The hour hand jumps from hour to hour while you drag.",
    selector: ".tp-ui-clock-hand, .tp-ui-circle-hand",
    options: { clock: { discreteHourJump: true } },
    code: call("clock", "discreteHourJump: true,"),
  },
  {
    name: "ui.mode",
    hint: "'clock', 'wheel' or 'compact-wheel'.",
    selector: ".tp-ui-clock-face",
    options: { ui: { mode: "clock" } },
    code: call("ui", "mode: 'clock',"),
  },
  {
    name: "labels.clockTitle",
    hint: "Header text. Every label is an option.",
    selector: ".tp-ui-select-time",
    options: { labels: { clockTitle: "Select time" } },
    code: call("labels", "clockTitle: 'Select time',"),
  },
  {
    name: "labels.ok · labels.cancel",
    hint: "Button text. Optional in inline mode.",
    selector: ".tp-ui-cancel-btn, .tp-ui-ok-btn",
    options: { labels: { ok: "OK", cancel: "Cancel" } },
    code: call("labels", "ok: 'OK', cancel: 'Cancel',"),
  },
  {
    name: ".tp-ui-wrapper",
    hint: "Root class. Every part has a stable tp-ui- class.",
    selector: ".tp-ui-wrapper",
    options: {},
    code: ".tp-ui-wrapper {\n  border-radius: 8px;\n}",
    language: "css",
  },
];

type Box = { left: number; top: number; width: number; height: number };

/* The title's element spans the picker, so its text is measured. */
const rectOf = (node: Element) => {
  if (!node.matches(".tp-ui-select-time")) return node.getBoundingClientRect();
  const text = document.createRange();
  text.selectNodeContents(node);
  return text.getBoundingClientRect();
};

export function Parts() {
  const hostRef = useRef<HTMLDivElement>(null);
  const [part, setPart] = useState(PARTS[0]);
  const [box, setBox] = useState<Box | null>(null);
  const [before, after] = part.hint.split("tp-ui-");

  const measure = useCallback(() => {
    const host = hostRef.current;
    if (!host) return;
    const rects = Array.from(host.querySelectorAll(part.selector), rectOf).filter(
      (rect) => rect.width > 0,
    );
    if (rects.length === 0) return;
    const origin = host.getBoundingClientRect();
    const left = Math.min(...rects.map((rect) => rect.left));
    const top = Math.min(...rects.map((rect) => rect.top));
    setBox({
      left: left - origin.left,
      top: top - origin.top,
      width: Math.max(...rects.map((rect) => rect.right)) - left,
      height: Math.max(...rects.map((rect) => rect.bottom)) - top,
    });
  }, [part.selector]);

  const measureWhenSettled = () => {
    window.requestAnimationFrame(() => {
      const running = hostRef.current?.getAnimations({ subtree: true }) ?? [];
      void Promise.allSettled(running.map((animation) => animation.finished)).then(() =>
        window.requestAnimationFrame(measure),
      );
    });
  };

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    const observer = new ResizeObserver(measure);
    observer.observe(host);
    host.addEventListener("transitionend", measure);
    return () => {
      observer.disconnect();
      host.removeEventListener("transitionend", measure);
    };
  }, [measure]);

  return (
    <section className={section.section} aria-labelledby="parts-title">
      <div className={`${section.box} ${styles.grid}`}>
        <h2 id="parts-title" className={`${section.h2} ${styles.title}`}>
          Each part of the picker maps to one option or one <code className={styles.class}>tp-ui-</code>{" "}
          class.
        </h2>
        <div className={styles.stage}>
          <div ref={hostRef} className={styles.host} data-part={part.selector}>
            <LivePicker options={part.options} onReady={measureWhenSettled} />
            {box && (
              <span
                className={styles.outline}
                data-all={part.selector === ".tp-ui-wrapper" ? "" : undefined}
                style={box}
                aria-hidden="true"
              />
            )}
          </div>
        </div>
        <fieldset className={styles.list}>
          <legend className="sr-only">Part of the picker</legend>
          {PARTS.map((item, index) => (
            <label key={item.name} className={styles.option}>
              <input
                type="radio"
                name="home-part"
                checked={part === item}
                onChange={() => setPart(item)}
                aria-describedby={`home-part-${index}`}
              />
              <span className={styles.name}>{item.name}</span>
              <span id={`home-part-${index}`} className={styles.hint}>
                {item.hint}
              </span>
            </label>
          ))}
        </fieldset>
        {/* Hidden from assistive technology: the chosen radio's description already says it. */}
        <p className={styles.sentence} aria-hidden="true">
          {before}
          {after !== undefined && (
            <>
              <code className={styles.class}>tp-ui-</code>
              {after}
            </>
          )}
        </p>
        <CodeWindow code={part.code} language={part.language} className={styles.code} />
        <p className={styles.caption}>Analog mode with the default theme.</p>
      </div>
    </section>
  );
}
