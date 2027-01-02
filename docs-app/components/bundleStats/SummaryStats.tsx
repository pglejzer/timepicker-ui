import { Figurine } from "@/components/figures/figurine";
import { formatBytes } from "./types";
import { CriteriaItem } from "./CriteriaItem";
import styles from "./SummaryStats.module.css";

export function SummaryStats({
  rollupCore,
  rollupFull,
  pluginOverhead,
  criteria,
}: {
  rollupCore: number;
  rollupFull: number;
  pluginOverhead: number;
  criteria?: Array<{ passed: boolean; text: string }>;
}) {
  const others = [
    {
      value: formatBytes(rollupFull),
      label: "Full bundle",
      note: "With Range and Timezone plugins",
    },
    {
      value: formatBytes(pluginOverhead),
      label: "Plugin cost",
      note: "Additional overhead",
    },
    {
      value: `${((pluginOverhead / rollupCore) * 100).toFixed(1)}%`,
      label: "Overhead ratio",
      note: "Relative increase",
    },
  ];

  return (
    <section aria-label="Bundle overview" className={styles.overview}>
      <div>
        <div className={styles.core}>
          <dl>
            <dt className={styles.coreLabel}>Core bundle</dt>
            <dd className={styles.size}>{formatBytes(rollupCore)}</dd>
            <dd>Minimum production size</dd>
          </dl>
          <div className={styles.lifter}>
            <Figurine name="lifter" />
          </div>
        </div>

        <dl className={styles.others}>
          {others.map((s) => (
            <div key={s.label} className={styles.other}>
              <dt className={styles.label}>{s.label}</dt>
              <dd className={styles.value}>{s.value}</dd>
              <dd className={styles.note}>{s.note}</dd>
            </div>
          ))}
        </dl>
      </div>

      {criteria && criteria.length > 0 && (
        <div>
          <h2 className={styles.heading}>Success criteria</h2>
          <ul className={styles.criteria}>
            {criteria.map((item, index) => (
              <CriteriaItem key={index} passed={item.passed} text={item.text} />
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
