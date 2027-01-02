"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { getDocsPager } from "@/lib/nav";
import styles from "./pager.module.css";

export function Pager() {
  const pathname = usePathname() ?? "";
  const { prev, next } = getDocsPager(pathname);
  if (!prev && !next) return null;

  return (
    <nav aria-label="Previous and next page" className={styles.pager}>
      {prev && (
        <Link href={prev.href} className={styles.turn}>
          <span className={styles.turnLabel}>Previous</span>
          <span className={styles.turnTitle}>{prev.title}</span>
        </Link>
      )}
      {next && (
        <Link href={next.href} className={`${styles.turn} ${styles.turnNext}`}>
          <span className={styles.turnLabel}>Next</span>
          <span className={styles.turnTitle}>{next.title}</span>
        </Link>
      )}
    </nav>
  );
}
