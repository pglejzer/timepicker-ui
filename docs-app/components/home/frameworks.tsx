import { FrameworkTabs } from "./framework-tabs";
import styles from "./frameworks.module.css";
import section from "./section.module.css";

export function Frameworks() {
  return (
    <section className={`${section.section} ${styles.frameworks}`} aria-labelledby="frameworks-title">
      <div className={`${section.box} ${styles.columns}`}>
        <div className={styles.head}>
          <h2 id="frameworks-title" className={section.h2}>
            Works where your app runs
          </h2>
          <p className={section.lead}>
            The core is plain TypeScript with no DOM access at import time, so it runs under Next.js, Nuxt and
            other SSR setups. React has its own wrapper.
          </p>
        </div>
        <div className={`window ${styles.window}`}>
          <FrameworkTabs />
        </div>
      </div>
    </section>
  );
}
