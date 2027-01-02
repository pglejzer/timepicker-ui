import type { ReactNode } from "react";
import { PageFigurine } from "@/components/figures/page-figurine";
import { RelatedLinks } from "@/components/related-links";
import styles from "./page-header.module.css";

type PageHeaderProps = {
  title: string;
  description?: ReactNode;
  badge?: ReactNode;
  meta?: ReactNode;
};

export function PageHeader({ title, description, badge, meta }: PageHeaderProps) {
  return (
    <header className={styles.head}>
      <div className={styles.name}>
        <h1 className={styles.title}>{title}</h1>
        {badge && <span className={styles.badge}>{badge}</span>}
      </div>
      <div className={styles.intro}>
        {description && <p className={styles.lead}>{description}</p>}
        <RelatedLinks />
        {meta && <div className={styles.meta}>{meta}</div>}
      </div>
      <PageFigurine className={styles.figure} />
    </header>
  );
}
