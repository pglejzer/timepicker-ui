import Link from "next/link";
import { Fragment, type ReactNode } from "react";
import { formatBytes } from "@/components/bundleStats/types";
import bundleData from "@/public/bundle-data.json";
import { LivePicker } from "./live-picker";
import styles from "./plugins.module.css";
import section from "./section.module.css";

const rollup = bundleData.results.rollup;
const coreGzip = rollup.core.files.find((file) => file.name === "core-only.min.js")?.gzip;
const lazyGzip = (name: string) => rollup.lazy.files.find((file) => file.name === name)?.gzip;

type PluginProps = { name: string; gzip?: number; children: ReactNode };

function Plugin({ name, gzip, children }: PluginProps) {
  const line = `import { ${name}Plugin } from 'timepicker-ui/plugins/${name.toLowerCase()}';`;

  return (
    <>
      <div className={styles.row}>
        <h3 className={styles.name}>{name}</h3>
        {gzip !== undefined && <span className={styles.size}>{formatBytes(gzip)}</span>}
      </div>
      <p className={styles.text}>{children}</p>
      {/* Breaks only after a space or a slash, so the line wraps there and is never cut. */}
      <p className={styles.import}>
        <code>
          {line.split(/(?<=[ /])/).map((chunk) => (
            <Fragment key={chunk}>
              <span>{chunk}</span>
              <wbr />
            </Fragment>
          ))}
        </code>
      </p>
    </>
  );
}

export function Plugins() {
  return (
    <section className={section.section} aria-labelledby="plugins-title">
      <div className={section.box}>
        <div className={styles.head}>
          <h2 id="plugins-title" className={section.h2}>
            Plugins you import when you need them
          </h2>
          <p className={section.lead}>
            Register a plugin once and its options start working. Sizes are min + gzip from the{" "}
            <Link href="/bundle-stats">bundle analysis</Link>
            {coreGzip !== undefined && <>. The core is {formatBytes(coreGzip)}</>}.
          </p>
        </div>
        <div className={styles.cards}>
          <article className={`${styles.card} ${styles.range}`}>
            <div className={styles.about}>
              <Plugin name="Range" gzip={lazyGzip("plugin-range.js")}>
                Start and end time in one picker, with a minimum and maximum duration.
              </Plugin>
            </div>
            <div className={styles.stage}>
              <p className={styles.caption}>Range plugin, at least 30 minutes.</p>
              <LivePicker options={{ range: { enabled: true, minDuration: 30 } }} plugins={["range"]} />
            </div>
          </article>
          <div className={styles.side}>
            <article className={`${styles.card} ${styles.small}`}>
              <Plugin name="Timezone" gzip={lazyGzip("plugin-timezone.js")}>
                A timezone dropdown next to the time, with keyboard support.
              </Plugin>
            </article>
            <article className={`${styles.card} ${styles.small}`}>
              <Plugin name="Wheel">The scroll wheel and compact-wheel modes.</Plugin>
              <p className={styles.more}>
                <Link href="/bundle-stats">Bundle analysis</Link>
              </p>
            </article>
          </div>
        </div>
      </div>
    </section>
  );
}
