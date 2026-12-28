import { JsonLdBreadcrumb, JsonLdTechArticle } from "@/components/json-ld";

export default function Layout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <JsonLdBreadcrumb pathname="/docs/installation" />
      <JsonLdTechArticle
        pathname="/docs/installation"
        headline="Installation"
        description="Install timepicker-ui via npm, yarn, pnpm or CDN. Zero-dependency, framework-agnostic and SSR-safe - works in React, Vue, Angular, Svelte and vanilla JS."
      />
      {children}
    </>
  );
}
