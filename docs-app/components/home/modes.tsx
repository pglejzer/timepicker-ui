"use client";

import { useRef, useState } from "react";
import choices from "@/components/choices.module.css";
import { LivePicker } from "@/components/home/live-picker";
import { useTimepicker, type PluginName } from "@/lib/use-timepicker";
import styles from "./modes.module.css";

const MODES = [
  { mode: "clock", name: "Clock", plugins: [] as PluginName[] },
  { mode: "wheel", name: "Wheel", plugins: ["wheel"] as PluginName[] },
  { mode: "compact-wheel", name: "Compact wheel", plugins: ["wheel"] as PluginName[] },
] as const;

const VIEWS = [
  { value: "inline", label: "Inline" },
  { value: "modal", label: "Modal" },
] as const;

function ModalField({ name, options, plugins }: { name: string; options: Record<string, unknown>; plugins: PluginName[] }) {
  const inputRef = useRef<HTMLInputElement>(null);
  useTimepicker({ inputRef, options, plugins });

  return (
    <input
      ref={inputRef}
      type="text"
      className={styles.field}
      defaultValue="12:00 PM"
      aria-label={`${name} time`}
    />
  );
}

export function Modes() {
  const [view, setView] = useState<(typeof VIEWS)[number]["value"]>("inline");

  return (
    <section className={styles.root} aria-labelledby="modes-title">
      <div className={styles.box}>
        <div className={styles.head}>
          <div className={styles.intro}>
            <h2 id="modes-title" className={styles.title}>
              Three modes, one option
            </h2>
            <p className={styles.lead}>
              The analog clock is built in. The scroll wheel and the compact wheel come from the wheel plugin,
              so they only reach your bundle when you import it.
            </p>
          </div>
          <div role="group" aria-label="Picker display" className={choices.track}>
            {VIEWS.map((item) => (
              <button
                key={item.value}
                type="button"
                className={`${choices.choice} ${styles.view}`}
                aria-pressed={view === item.value}
                onClick={() => setView(item.value)}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
        <ul className={styles.list}>
          {MODES.map((item) => {
            const options = { ui: { mode: item.mode } };
            return (
              <li key={item.mode} className={styles.item}>
                <h3 className={styles.name}>{item.name}</h3>
                <code className={styles.code}>{`ui: { mode: '${item.mode}' }`}</code>
                {/* Keyed by the view: the library wraps the input, so React replaces the whole stage. */}
                <div key={view} className={styles.stage}>
                  {view === "inline" ? (
                    <LivePicker mode={item.mode} options={options} plugins={item.plugins} />
                  ) : (
                    <ModalField name={item.name} options={options} plugins={item.plugins} />
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
