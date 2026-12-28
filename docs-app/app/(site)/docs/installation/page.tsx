import { CodeBlock } from "@/components/code-block";
import { buildMetadata } from "@/lib/metadata";
import { PageHeader } from "@/components/page-header";
import { Section } from "@/components/section";
import { Faq } from "@/components/faq";
import { Callout } from "@/components/callout";
import Link from "next/link";

export const metadata = buildMetadata({
  title: "Installation",
  description:
    "Install timepicker-ui via npm, yarn, pnpm or CDN. Zero-dependency, framework-agnostic and SSR-safe - works in React, Vue, Angular, Svelte and vanilla JS.",
  path: "/docs/installation",
});

const faqQuestions = [
  {
    question: "How do I install timepicker-ui?",
    answer:
      "Install it from npm with npm install timepicker-ui, or the yarn and pnpm equivalents. It has zero runtime dependencies, so nothing else is pulled in.",
  },
  {
    question: "How do I import the timepicker-ui styles?",
    answer:
      "Import timepicker-ui/main.css once in your entry file. For another look, also import a theme file such as timepicker-ui/theme-dark.css and set ui.theme to 'dark'.",
  },
  {
    question: "Can I use timepicker-ui from a CDN?",
    answer:
      "Yes. Link dist/css/main.css and the UMD bundle from jsDelivr, then use the global TimepickerUI class for quick prototypes. Plugins load as separate UMD files and register with TimepickerUI.PluginRegistry.register(...).",
  },
];

export default function InstallationPage() {
  return (
    <div>
      <PageHeader
        title="Installation"
        description="Add Timepicker-UI to your project from npm or a CDN"
      />

      <Section title="Package Manager">
        <p>
          Install via npm, yarn, or pnpm:
        </p>
        <CodeBlock
          code={`npm install timepicker-ui

yarn add timepicker-ui

pnpm add timepicker-ui`}
          language="bash"
        />
      </Section>

      <Section title="Box Sizing">
        <p>
          You do not need a global <code>box-sizing</code> reset for the
          picker. It sets <code>box-sizing: border-box</code> on its own modal
          and on every element inside it.
        </p>
        <p>
          If your own layout already uses the common reset below, keep it. It
          does not conflict with the picker.
        </p>
        <CodeBlock
          code={`*,
*::before,
*::after {
  box-sizing: border-box;
}`}
          language="css"
        />
      </Section>

      <Section title="Import Styles">
        <p>
          Import the library styles in your main entry file:
        </p>
        <CodeBlock
          code={`import "timepicker-ui/main.css";`}
          language="typescript"
        />
      </Section>

      <Section title="CDN">
        <p>
          For quick prototyping, use the CDN version:
        </p>
        <CodeBlock
          code={`<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/timepicker-ui@4.8.1/dist/css/main.css">
<script src="https://cdn.jsdelivr.net/npm/timepicker-ui@4.8.1/dist/index.umd.js"></script>
<script>
  // The UMD build exposes the class as the global TimepickerUI
  const picker = new TimepickerUI('#timepicker');
  picker.create();
</script>`}
          language="html"
        />
        <p>
          Plugins load as separate UMD files after the core script. Each one
          sets its own global: <code>TimepickerUIRange</code> exposes{" "}
          <code>RangePlugin</code>, <code>TimepickerUITimezone</code> exposes{" "}
          <code>TimezonePlugin</code> and <code>TimepickerUIWheel</code> exposes{" "}
          <code>WheelPlugin</code>. Register them once with{" "}
          <code>TimepickerUI.PluginRegistry.register()</code> before creating a
          picker, then turn the feature on in the options.
        </p>
        <CodeBlock
          code={`<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/timepicker-ui@4.8.1/dist/css/main.css">
<script src="https://cdn.jsdelivr.net/npm/timepicker-ui@4.8.1/dist/index.umd.js"></script>
<script src="https://cdn.jsdelivr.net/npm/timepicker-ui@4.8.1/dist/plugins/range.umd.js"></script>
<script>
  TimepickerUI.PluginRegistry.register(TimepickerUIRange.RangePlugin);
  const picker = new TimepickerUI('#timepicker', { range: { enabled: true } });
  picker.create();
</script>`}
          language="html"
        />
      </Section>

      <Callout title="Next step" tone="tip">
        The{" "}
        <Link href="/docs/quick-start">Quick Start</Link>{" "}
        guide creates your first picker.
      </Callout>

      <Faq questions={faqQuestions} />
    </div>
  );
}
