import { JsonLdBreadcrumb, JsonLdTechArticle } from "@/components/json-ld";

export default function Layout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <JsonLdBreadcrumb pathname="/docs/advanced/styling" />
      <JsonLdTechArticle
        pathname="/docs/advanced/styling"
        headline="Custom Styling"
        description="Customize timepicker-ui with CSS variables and the tp-ui class contract - colors, sizing and themes. Zero-dependency, framework-agnostic and SSR-safe."
      />
      {children}
    </>
  );
}
