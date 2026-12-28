import Link from "next/link";
import { InstallCommand } from "@/components/install-command";
import { getStarCount } from "@/lib/github";
import { ISSUES_URL, LIBRARY_VERSION, NPM_URL, REPO, REPO_URL } from "@/lib/site";
import styles from "./project.module.css";
import section from "./section.module.css";

export async function Project() {
  const stars = await getStarCount();

  return (
    <section className={section.section} aria-labelledby="oss-title">
      <div className={section.box}>
        <div className={styles.halves}>
          <div className={styles.source}>
            <h2 id="oss-title" className={section.h2}>
              Open source, MIT
            </h2>
            <p className={section.lead}>
              Written and maintained by one developer. No runtime dependencies, no telemetry. Bugs and ideas go
              to GitHub issues. Every release is listed in the changelog.
            </p>
            <a href={REPO_URL} target="_blank" rel="noreferrer" className={section.secondary}>
              Star on GitHub
            </a>
          </div>
          <ul className={styles.places}>
            <li>
              <a href={REPO_URL} target="_blank" rel="noreferrer">
                GitHub repository
              </a>
              <span>{stars === null ? REPO : `${stars.toLocaleString("en-US")} stars`}</span>
            </li>
            <li>
              <a href={NPM_URL} target="_blank" rel="noreferrer">
                npm package
              </a>
              <span>timepicker-ui</span>
            </li>
            <li>
              <Link href="/docs/changelog">Changelog</Link>
              <span>{LIBRARY_VERSION}</span>
            </li>
            <li>
              <Link href="/docs/roadmap">Roadmap</Link>
              <span>5.0</span>
            </li>
            <li>
              <a href={ISSUES_URL} target="_blank" rel="noreferrer">
                Report a bug
              </a>
              <span>issues</span>
            </li>
          </ul>
        </div>
        <div className={styles.dates}>
          <h3 id="datepicker-title" className={styles.datesTitle}>
            Need dates too? <span>datepicker-ui</span>
          </h3>
          <p className={styles.datesText}>
            <code>@pglejzer/datepicker-ui</code> is the companion date picker. It has the same architecture,
            follows Material Design 3 and ships ten themes named like the timepicker ones. It opens as a docked
            popover, a modal dialog or an inline calendar, for one date, a range or several dates.
          </p>
          <Link href="/datepicker" className={styles.datesLink}>
            Date picker docs
          </Link>
        </div>
        <div className={styles.closing}>
          <h2 className={section.h2}>Put a picker on your first input.</h2>
          <div className={styles.actions}>
            <Link href="/docs/quick-start" className={section.primary}>
              Get started
            </Link>
            <InstallCommand />
          </div>
        </div>
      </div>
    </section>
  );
}
