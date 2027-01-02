import Link from "next/link";
import { Fragment, type ReactNode } from "react";
import { formatBytes } from "@/components/bundleStats/types";
import { Figurine } from "@/components/figures/figurine";
import { LivePicker } from "@/components/home/live-picker";
import bundleData from "@/public/bundle-data.json";
import styles from "./plugins.module.css";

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
    <section className={styles.root} aria-labelledby="plugins-title">
      <div className={styles.box}>
        <div className={styles.head}>
          <h2 id="plugins-title" className={styles.title}>
            Plugins you import when you need them
          </h2>
          <p className={styles.lead}>
            Register a plugin once and its options start working. Sizes are min + gzip from the{" "}
            <Link href="/bundle-stats">bundle analysis</Link>
            {coreGzip !== undefined && <>. The core is {formatBytes(coreGzip)}</>}.
          </p>
        </div>
        <div className={styles.cards}>
          <article className={`${styles.panel} ${styles.range}`}>
            <div className={styles.riders}>
              <Figurine name="riders" />
            </div>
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
            <article className={styles.panel}>
              <Plugin name="Timezone" gzip={lazyGzip("plugin-timezone.js")}>
                A timezone dropdown next to the time, with keyboard support.
              </Plugin>
            </article>
            <article className={styles.panel}>
              <Plugin name="Wheel">The scroll wheel and compact-wheel modes.</Plugin>
              <Link className={styles.more} href="/bundle-stats">
                Bundle analysis
              </Link>
            </article>
          </div>
        </div>
      </div>
    </section>
  );
}
