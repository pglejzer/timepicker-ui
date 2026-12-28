import { CodeBlock } from "@/components/code-block";
import { CopyButton } from "@/components/copy-button";
import styles from "./code-window.module.css";

type CodeWindowProps = {
  code: string;
  language?: string;
  filename?: string;
  className?: string;
};

export function CodeWindow({ code, language = "typescript", filename, className = "" }: CodeWindowProps) {
  return (
    <div className={`window ${styles.code} ${className}`}>
      <div className={styles.copy}>
        <CopyButton text={code.trim()} />
      </div>
      {filename && <p className={styles.file}>{filename}</p>}
      {/* A named file scrolls in a pane of a fixed height, so the pane takes the keyboard's focus. */}
      <div
        className={styles.pane}
        {...(filename && { role: "region", tabIndex: 0, "aria-label": `${filename} code` })}
      >
        <CodeBlock bare code={code} language={language} showLineNumbers={false} />
      </div>
    </div>
  );
}
