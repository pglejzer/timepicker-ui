"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { CodeWindow } from "@/components/home/code-window";
import { LivePicker } from "@/components/home/live-picker";
import styles from "./parts.module.css";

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

/* The first four stand left of the picker, the rest right of it, each side in the order of its parts
   from top to bottom. */
const PARTS: Part[] = [
  {
    name: 'labels.clockTitle',
    hint: 'Header text. Every label is an option.',
    selector: '.tp-ui-select-time',
    options: { labels: { clockTitle: 'Select time' } },
    code: call('labels', "clockTitle: 'Select time',"),
  },
  {
    name: 'clock.incrementHours',
    hint: 'Hour step: 1, 2, 3, 4 or 6.',
    selector: '.tp-ui-hour',
    options: { clock: { incrementHours: 2 } },
    code: call('clock', 'incrementHours: 2,'),
  },
  {
    name: 'clock.discreteHourJump',
    hint: 'The hour hand jumps from hour to hour while you drag.',
    selector: '.tp-ui-clock-hand, .tp-ui-circle-hand',
    options: { clock: { discreteHourJump: true } },
    code: call('clock', 'discreteHourJump: true,'),
  },
  {
    name: '.tp-ui-wrapper',
    hint: 'Root class. Every part has a stable tp-ui- class.',
    selector: '.tp-ui-wrapper',
    options: {},
    code: '.tp-ui-wrapper {\n  border-radius: 8px;\n}',
    language: 'css',
  },
  {
    name: 'clock.type',
    hint: "'12h', '24h' or 'auto' from the locale.",
    selector: '.tp-ui-type-mode',
    options: { clock: { type: '12h' } },
    code: call('clock', "type: '12h',"),
  },
  {
    name: 'clock.incrementMinutes',
    hint: 'Minute step, for example 5 or 15.',
    selector: '.tp-ui-minutes',
    options: { clock: { incrementMinutes: 15 } },
    code: call('clock', 'incrementMinutes: 15,'),
  },
  {
    name: 'ui.mode',
    hint: "'clock', 'wheel' or 'compact-wheel'.",
    selector: '.tp-ui-clock-face',
    options: { ui: { mode: 'clock' } },
    code: call('ui', "mode: 'clock',"),
  },
  {
    name: 'labels.ok · labels.cancel',
    hint: 'Button text. Optional in inline mode.',
    selector: '.tp-ui-cancel-btn, .tp-ui-ok-btn',
    options: { labels: { ok: 'OK', cancel: 'Cancel' } },
    code: call('labels', "ok: 'OK', cancel: 'Cancel',"),
  },
];

/* A hint with the class prefix in it set as code. */
const hintOf = (hint: string) => {
  const [before, after] = hint.split('tp-ui-');
  if (after === undefined) return before;
  return (
    <>
      {before}
      <code className={styles.class}>tp-ui-</code>
      {after}
    </>
  );
};

/* Room between a part and the line drawn around it. */
const PAD = 8;

type Mark = {
  box: { left: number; top: number; width: number; height: number };
  line: { x1: number; y1: number; x2: number; y2: number };
};

/* The title's element spans the picker, so its text is measured. */
const rectOf = (node: Element) => {
  if (!node.matches('.tp-ui-select-time')) return node.getBoundingClientRect();
  const text = document.createRange();
  text.selectNodeContents(node);
  return text.getBoundingClientRect();
};

const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max);

export function Parts() {
  const stageRef = useRef<HTMLDivElement>(null);
  const hostRef = useRef<HTMLDivElement>(null);
  /* `clock.type` is chosen at the start. */
  const [part, setPart] = useState(PARTS[4]);
  const [mark, setMark] = useState<Mark | null>(null);

  const measure = useCallback(() => {
    const stage = stageRef.current;
    const host = hostRef.current;
    const pill = stage?.querySelector('input:checked + span')?.getBoundingClientRect();
    if (!stage || !host || !pill) return;
    const rects = Array.from(host.querySelectorAll(part.selector), rectOf).filter(
      (rect) => rect.width > 0,
    );
    if (rects.length === 0) return;
    const origin = stage.getBoundingClientRect();
    const left = Math.min(...rects.map((rect) => rect.left)) - origin.left - PAD;
    const top = Math.min(...rects.map((rect) => rect.top)) - origin.top - PAD;
    const right = Math.max(...rects.map((rect) => rect.right)) - origin.left + PAD;
    const bottom = Math.max(...rects.map((rect) => rect.bottom)) - origin.top + PAD;
    /* From the side of the pill that faces the picker to the nearest point of the outline. */
    const middle = pill.left + pill.width / 2 - origin.left;
    const x1 = middle < left ? pill.right - origin.left : pill.left - origin.left;
    const y1 = pill.top + pill.height / 2 - origin.top;
    setMark({
      box: { left, top, width: right - left, height: bottom - top },
      line: { x1, y1, x2: clamp(x1, left, right), y2: clamp(y1, top, bottom) },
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
    const stage = stageRef.current;
    const host = hostRef.current;
    if (!stage || !host) return;
    const observer = new ResizeObserver(measure);
    observer.observe(stage);
    observer.observe(host);
    host.addEventListener('transitionend', measure);
    return () => {
      observer.disconnect();
      host.removeEventListener('transitionend', measure);
    };
  }, [measure]);

  return (
    <section className={styles.root} aria-labelledby="parts-title">
      <div className={styles.box}>
        <h2 id="parts-title" className={styles.title}>
          Each part of the picker maps to one option or one <code className={styles.class}>tp-ui-</code>{' '}
          class.
        </h2>
        <div className={styles.panel}>
          <div ref={stageRef} className={styles.stage}>
            <div ref={hostRef} className={styles.host} data-part={part.selector}>
              <LivePicker options={part.options} onReady={measureWhenSettled} />
            </div>
            <fieldset className={styles.choice}>
              <legend className="sr-only">Part of the picker</legend>
              {PARTS.map((item, index) => (
                <label key={item.name} className={styles.option}>
                  <input
                    type="radio"
                    name="home-part"
                    checked={part === item}
                    onChange={() => setPart(item)}
                    aria-label={item.name}
                    aria-describedby={`home-part-${index}`}
                  />
                  <span className={styles.pill}>{item.name}</span>
                  <span id={`home-part-${index}`} className={styles.note}>
                    {hintOf(item.hint)}
                  </span>
                </label>
              ))}
            </fieldset>
            {/* Hidden from assistive technology: the chosen radio's description already says it. */}
            <p className={styles.hint} aria-hidden="true">
              {hintOf(part.hint)}
            </p>
            {mark && (
              <>
                <svg className={styles.line} aria-hidden="true">
                  <line className={styles.halo} {...mark.line} />
                  <line className={styles.stroke} {...mark.line} />
                </svg>
                <span className={styles.outline} style={mark.box} aria-hidden="true" />
              </>
            )}
          </div>
          <div className={styles.source}>
            <CodeWindow code={part.code} language={part.language} className={styles.code} />
            <p className={styles.caption}>Analog mode with the default theme.</p>
          </div>
        </div>
      </div>
    </section>
  );
}
