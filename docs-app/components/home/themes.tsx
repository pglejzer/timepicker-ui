"use client";

import Image from "next/image";
import { useState } from "react";
import { THEMES, type ThemeName } from "@/lib/site";
import { CodeWindow } from "./code-window";
import { LivePicker } from "./live-picker";
import section from "./section.module.css";
import styles from "./themes.module.css";

export function Themes() {
  const [theme, setTheme] = useState<ThemeName>("basic");

  const code = `import 'timepicker-ui/index.css';

new TimepickerUI(input, {
  ui: { theme: '${theme}' },
}).create();`;

  return (
    <section className={`window ${section.section} ${styles.themes}`} aria-labelledby="themes-title">
      <div className={section.box}>
        <div className={styles.head}>
          <h2 id="themes-title" className={section.h2}>
            Twelve themes
          </h2>
          <p className={section.lead}>
            Each theme is a CSS file that sets the picker&apos;s custom properties. Pick one here, or write
            your own on top of <code>main.css</code>.
          </p>
        </div>
        <div className={styles.body}>
          <div className={styles.stage}>
            <LivePicker theme={theme} />
          </div>
          <div className={styles.choose}>
            <fieldset className={styles.tiles}>
              <legend className="sr-only">ui.theme</legend>
              {THEMES.map((name) => (
                <label key={name} className={styles.tile}>
                  <Image
                    className={styles.thumb}
                    src={`/pickers/thumb-${name}.webp`}
                    alt=""
                    width={400}
                    height={533}
                    sizes="(min-width: 769px) 200px, 33vw"
                  />
                  <input
                    type="radio"
                    className="sr-only"
                    name="home-theme"
                    value={name}
                    checked={theme === name}
                    onChange={() => setTheme(name)}
                  />
                  <span className={styles.name}>{name}</span>
                </label>
              ))}
            </fieldset>
            <p className={styles.caption}>The same picker in each built-in theme.</p>
          </div>
          <CodeWindow code={code} className={styles.code} />
        </div>
      </div>
    </section>
  );
}
