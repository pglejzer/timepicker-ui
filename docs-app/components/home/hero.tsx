"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { FILE, PM, PartLink, Shadow } from "@/components/home/hero-file";
import { Picker, PickerShadow } from "@/components/home/hero-picker";
import { InstallCommand } from "@/components/install-command";
import type { ThemeName } from "@/lib/site";
import styles from "./hero.module.css";

const THEMES: ThemeName[] = ["basic", "pastel", "cyberpunk", "m3-green", "blueprint-dark", "crane", "m2", "dark"];

// The hand stays where it was set when the visitor leaves the page and comes back.
let kept = 8;

export function Hero() {
  const [turns, setTurns] = useState(kept);

  // The sun stands where the hour hand points: every shadow of the site follows.
  useEffect(() => {
    kept = turns;
    const angle = (turns * Math.PI) / 6;
    const y = 0.76 * Math.cos(angle);
    const root = document.documentElement.style;
    root.setProperty("--sun-x", (-0.76 * Math.sin(angle)).toFixed(3));
    // never flat on the floor line: at 3 and 9 it stays just below
    root.setProperty("--sun-y", (Math.abs(y) < 0.12 ? -0.12 : y).toFixed(3));
  }, [turns]);

  return (
    <section className={styles.root} aria-labelledby="home-title">
      <div className={styles.stage}>
        <div className={styles.words}>
          <h1 id="home-title" className={styles.title}>
            <span>A time picker you can</span> <span>configure part by part.</span>
          </h1>
          <div className={styles.row}>
            <p className={styles.lead}>
              timepicker-ui is a zero-dependency time picker for JavaScript and TypeScript that works with any
              framework.
            </p>
            <div className={styles.actions}>
              <Link className={styles.start} href="/docs/quick-start">
                Get started
              </Link>
              <div className={styles.command}>
                <InstallCommand />
              </div>
            </div>
            <p className={styles.quiet}>
              This page was made with{" "}
              <a href="https://kitvas.com" target="_blank" rel="noreferrer">
                kitvas.com
              </a>
            </p>
          </div>
        </div>

        <div className={styles.scene}>
          <div className={styles.floor}>
            {/* every shadow first, so that none lies on a figure at any hour */}
            <div className={styles.shadows} aria-hidden="true">
              <PickerShadow />
              {[PM, ...FILE].map(({ name }) => (
                <Shadow key={name} name={name} turns={turns} />
              ))}
            </div>
            <div className={styles.things}>
              {FILE.map((part) => (
                <PartLink key={part.name} part={part} turns={turns} />
              ))}
              <Picker turns={turns} onTurns={setTurns} />
              <PartLink part={PM} turns={turns} />
            </div>
          </div>
        </div>
      </div>

      <p className={styles.next}>
        Analog clock, scroll wheel or compact wheel, 12 themes, safe to render on the server.
      </p>

      <div className={styles.band} role="img" aria-label="The picker in several of its themes">
        {THEMES.map((theme) => (
          <span key={theme}>
            <Image
              src={`/pickers/theme-${theme}.webp`}
              alt=""
              width={328}
              height={532}
              sizes="(min-width: 768px) 264px, 120px"
            />
          </span>
        ))}
      </div>
    </section>
  );
}
