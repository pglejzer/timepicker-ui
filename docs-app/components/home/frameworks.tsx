import { FrameworkTabs } from "@/components/home/framework-tabs";
import styles from "./frameworks.module.css";

export function Frameworks() {
  return (
    <section className={styles.root} aria-labelledby="frameworks-title">
      <div className={styles.box}>
        <div className={styles.about}>
          <h2 id="frameworks-title" className={styles.title}>
            Works where your app runs
          </h2>
          <p className={styles.lead}>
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
