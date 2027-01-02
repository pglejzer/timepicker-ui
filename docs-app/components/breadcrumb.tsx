"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronRightIcon } from "@/components/icons";
import { docsNav, findNavMeta } from "@/lib/nav";
import styles from "./breadcrumb.module.css";

export function Breadcrumb() {
  const pathname = usePathname() ?? "";
  const { section, title } = findNavMeta(docsNav, pathname);

  return (
    <nav aria-label="Breadcrumb" className={styles.crumbs}>
      <ol>
        <li>
          <Link href="/docs">Docs</Link>
        </li>
        {section && (
          <li>
            <ChevronRightIcon size={14} />
            {section}
          </li>
        )}
        {title && (
          <li aria-current="page">
            <ChevronRightIcon size={14} />
            {title}
          </li>
        )}
      </ol>
    </nav>
  );
}
