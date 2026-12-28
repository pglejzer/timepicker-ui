import type { PrismTheme } from "prism-react-renderer";

export const inkTheme: PrismTheme = {
  plain: { color: "var(--ink)", backgroundColor: "transparent" },
  styles: [
    { types: ["comment", "prolog", "doctype", "cdata"], style: { color: "var(--ink-2)", fontStyle: "italic" } },
    { types: ["keyword", "boolean", "null", "nil", "important", "atrule", "rule", "tag", "selector"], style: { color: "var(--syntax-keyword)" } },
    { types: ["string", "char", "attr-value", "template-string", "regex", "url"], style: { color: "var(--syntax-string)" } },
    { types: ["punctuation", "operator"], style: { color: "var(--ink-2)" } },
    { types: ["deleted"], style: { color: "var(--danger)" } },
  ],
};
