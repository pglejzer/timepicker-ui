import type { ReactNode } from "react";
import { Breadcrumb } from "@/components/breadcrumb";
import { NavTree } from "@/components/nav-tree";
import { Pager } from "@/components/pager";
import { Toc, TocBar } from "@/components/toc";
import type { NavSection } from "@/lib/nav";
import styles from "./docs-shell.module.css";

type DocsShellProps = {
  nav: NavSection[];
  navLabel: string;
  withBreadcrumb?: boolean;
  withPager?: boolean;
  children: ReactNode;
};

export function DocsShell({ nav, navLabel, withBreadcrumb = false, withPager = false, children }: DocsShellProps) {
  return (
    <div className={styles.root}>
      <aside className={styles.side}>
        <nav aria-label={navLabel} className={styles.sticky}>
          <NavTree sections={nav} />
        </nav>
      </aside>
      <main id="main-content" className={styles.main}>
        <TocBar sections={nav} navLabel={navLabel} />
        {withBreadcrumb && <Breadcrumb />}
        <article id="doc-content" className={styles.content}>
          {children}
        </article>
        {withPager && <Pager />}
      </main>
      <aside className={styles.rail}>
        <Toc />
      </aside>
    </div>
  );
}
