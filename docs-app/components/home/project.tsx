import Link from "next/link";
import { Figurine } from "@/components/figures/figurine";
import { CalendarIcon, ExternalIcon } from "@/components/icons";
import { InstallCommand } from "@/components/install-command";
import { getStarCount } from "@/lib/github";
import { ISSUES_URL, LIBRARY_VERSION, NPM_URL, REPO, REPO_URL } from "@/lib/site";
import styles from "./project.module.css";

export async function Project() {
  const stars = await getStarCount();

  // name, address, what stands under it
  const places = [
    ["GitHub repository", REPO_URL, stars === null ? REPO : `${stars.toLocaleString("en-US")} stars`],
    ["npm package", NPM_URL, "timepicker-ui"],
    ["Changelog", "/docs/changelog", LIBRARY_VERSION],
    ["Roadmap", "/docs/roadmap", "5.0"],
    ["Report a bug", ISSUES_URL, "issues"],
  ];

  return (
    <section className={styles.root} aria-labelledby="oss-title">
      <div className={styles.box}>
        <div className={styles.open}>
          <div className={styles.source}>
            <h2 id="oss-title" className={styles.title}>
              Open source, MIT
            </h2>
            <p className={styles.lead}>
              Written and maintained by one developer. No runtime dependencies, no telemetry. Bugs and ideas go
              to GitHub issues. Every release is listed in the changelog.
            </p>
            <a className={styles.secondary} href={REPO_URL} target="_blank" rel="noreferrer">
              Star on GitHub
            </a>
          </div>
          <ul className={styles.places}>
            {places.map(([name, href, note]) => (
              <li key={name}>
                {href.startsWith("https:") ? (
                  <a className={styles.place} href={href} target="_blank" rel="noreferrer">
                    {name}
                    <ExternalIcon />
                  </a>
                ) : (
                  <Link className={styles.place} href={href}>
                    {name}
                  </Link>
                )}
                <span className={styles.note}>{note}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className={styles.dates}>
          <div className={styles.about}>
            <h3 id="datepicker-title" className={styles.subtitle}>
              Need dates too? <span>datepicker-ui</span>
            </h3>
            <p className={styles.text}>
              <code>@pglejzer/datepicker-ui</code> is the companion date picker. It has the same architecture,
              follows Material Design 3 and ships ten themes named like the timepicker ones. It opens as a
              docked popover, a modal dialog or an inline calendar, for one date, a range or several dates.
            </p>
            <Link className={styles.more} href="/datepicker">
              <CalendarIcon />
              Date picker docs
            </Link>
          </div>
          <div className={styles.sheet}>
            <Figurine name="sheet" />
          </div>
        </div>
        <div className={styles.closing}>
          <div className={styles.call}>
            <h2 className={styles.title}>Put a picker on your first input.</h2>
            <div className={styles.actions}>
              <Link className={styles.main} href="/docs/quick-start">
                Get started
              </Link>
              <InstallCommand />
            </div>
          </div>
          <div className={styles.lifter}>
            <Figurine name="lifter" />
          </div>
          <div className={styles.sleeper}>
            <Figurine name="sleeper" />
          </div>
        </div>
      </div>
    </section>
  );
}
