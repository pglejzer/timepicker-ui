"use client";

import Image from "next/image";
import { useState } from "react";
import { CodeWindow } from "@/components/home/code-window";
import { LivePicker } from "@/components/home/live-picker";
import { THEMES, type ThemeName } from "@/lib/site";
import styles from "./themes.module.css";

export function Themes() {
  const [theme, setTheme] = useState<ThemeName>("basic");

  const code = `import 'timepicker-ui/index.css';

new TimepickerUI(input, {
  ui: { theme: '${theme}' },
}).create();`;

  return (
    <section className={styles.root} aria-labelledby="themes-title">
      <div className={styles.box}>
        <h2 id="themes-title" className={styles.title}>
          Twelve themes
        </h2>
        <p className={styles.lead}>
          Each theme is a CSS file that sets the picker&apos;s custom properties. Pick one here, or write
          your own on top of <code className={styles.file}>main.css</code>.
        </p>
        <div className={styles.body}>
          <div className={styles.stage}>
            <LivePicker theme={theme} />
          </div>
          <div className={styles.side}>
            <fieldset className={styles.tiles}>
              <legend className="sr-only">ui.theme</legend>
              {THEMES.map((name) => (
                <label key={name} className={styles.tile}>
                  <Image
                    src={`/pickers/theme-${name}.webp`}
                    alt=""
                    width={328}
                    height={532}
                    sizes="(min-width: 1024px) 140px, (min-width: 768px) 25vw, 33vw"
                  />
                  <input
                    type="radio"
                    name="home-theme"
                    value={name}
                    checked={theme === name}
                    onChange={() => setTheme(name)}
                  />
                  <span>{name}</span>
                </label>
              ))}
            </fieldset>
            <p className={styles.caption}>The same picker in each built-in theme.</p>
            <CodeWindow code={code} className={styles.code} />
          </div>
        </div>
      </div>
    </section>
  );
}
