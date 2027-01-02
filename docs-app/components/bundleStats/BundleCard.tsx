import { BundleResult, formatBytes } from "./types";
import styles from "./BundleCard.module.css";

export function BundleCard({ title, result }: { title: string; result: BundleResult }) {
  return (
    <div className={styles.bundle}>
      <div className={styles.head}>
        <h3 className={styles.title}>{title}</h3>
        <span className={styles.count}>{result.files.length} files</span>
      </div>
      <div className={styles.wrap}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th scope="col">File</th>
              <th scope="col">Raw</th>
              <th scope="col">Gzip</th>
              <th scope="col">Brotli</th>
            </tr>
          </thead>
          <tbody>
            {result.files.map((file) => (
              <tr key={file.name}>
                <th scope="row">{file.displayName || file.name}</th>
                <td>{formatBytes(file.raw)}</td>
                <td>{formatBytes(file.gzip)}</td>
                <td>{formatBytes(file.brotli)}</td>
              </tr>
            ))}
            <tr className={styles.total}>
              <th scope="row">TOTAL</th>
              <td>{formatBytes(result.total.raw)}</td>
              <td>{formatBytes(result.total.gzip)}</td>
              <td>{formatBytes(result.total.brotli)}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}
