import Image from "next/image";
import Link from "next/link";
import { InstallCommand } from "@/components/install-command";
import type { ThemeName } from "@/lib/site";
import styles from "./hero.module.css";
import section from "./section.module.css";

const COLUMNS: ThemeName[][] = [
  ["basic", "pastel"],
  ["cyberpunk", "m3-green"],
  ["blueprint", "crane"],
  ["m2", "dark"],
];

export function Hero() {
  return (
    <section className={styles.hero} aria-labelledby="home-title">
      <div className={`${section.box} ${styles.grid}`}>
        <div className={styles.text}>
          <h1 id="home-title" className={styles.title}>
            A time picker you can configure part by part.
          </h1>
          <p className={section.lead}>
            timepicker-ui is a zero-dependency time picker for JavaScript and TypeScript that works with any
            framework. Analog clock, scroll wheel or compact wheel, 12 themes, safe to render on the server.
          </p>
          <div className={styles.actions}>
            <Link href="/docs/quick-start" className={section.primary}>
              Get started
            </Link>
            <InstallCommand />
          </div>
          <p className={styles.credit}>
            This page was made with{" "}
            <a href="https://kitvas.com" target="_blank" rel="noreferrer">
              kitvas.com
            </a>
          </p>
        </div>
        <div className={styles.stage} role="img" aria-label="The picker in several of its themes">
          <div className={styles.wall}>
            {COLUMNS.map((column, index) => (
              <div key={column[0]} className={styles.column}>
                {column.map((name, row) => (
                  <Image
                    key={name}
                    className={styles.picture}
                    src={`/pickers/theme-${name}.webp`}
                    alt=""
                    width={328}
                    height={532}
                    sizes="(min-width: 1440px) 264px, (min-width: 481px) 232px, 128px"
                    preload={row === 0 && index < 3}
                  />
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
