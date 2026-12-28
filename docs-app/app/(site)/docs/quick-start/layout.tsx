import { JsonLdBreadcrumb, JsonLdTechArticle } from "@/components/json-ld";

export default function Layout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <JsonLdBreadcrumb pathname="/docs/quick-start" />
      <JsonLdTechArticle
        pathname="/docs/quick-start"
        headline="Quick Start"
        description="Quick start guide for timepicker-ui - render your first analog clock time picker. Zero-dependency, framework-agnostic, SSR-safe and fully typed."
      />
      {children}
    </>
  );
}
