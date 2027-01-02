import Link from "next/link";
import { buildMetadata } from "@/lib/metadata";
import { PageHeader } from "@/components/page-header";
import { ChevronRightIcon, ExternalIcon } from "@/components/icons";
import linkRows from "@/components/link-rows.module.css";
import styles from "./page.module.css";

export const metadata = buildMetadata({
  title: "React Time Picker",
  description:
    "React time picker - the official timepicker-ui-react wrapper. SSR-safe and fully typed for React, with analog clock, wheel modes and 12 themes.",
  path: "/react",
});

export default function ReactPage() {
  return (
    <div>
      <PageHeader
        badge="Official React Wrapper"
        title="timepicker-ui-react"
        description="A thin, SSR-safe React wrapper around timepicker-ui with TypeScript types."
      />

      <dl className={linkRows.pills}>
        <div>
          <dt>
            <a
              href="https://www.npmjs.com/package/timepicker-ui-react"
              target="_blank"
              rel="noopener noreferrer"
            >
              npm Package
              <ExternalIcon size={16} />
            </a>
          </dt>
          <dd>View on npm registry</dd>
        </div>
        <div>
          <dt>
            <a
              href="https://github.com/pglejzer/timepicker-ui-react"
              target="_blank"
              rel="noopener noreferrer"
            >
              GitHub Repository
              <ExternalIcon size={16} />
            </a>
          </dt>
          <dd>Source code & issues</dd>
        </div>
        <div>
          <dt>
            <Link href="/react/examples">Live Examples</Link>
          </dt>
          <dd>Interactive demos</dd>
        </div>
      </dl>

      <h2>Features</h2>
      <dl className={styles.features}>
        {[
          {
            title: "Full TypeScript Support",
            description:
              "All types directly from timepicker-ui core with full IntelliSense",
          },
          {
            title: "SSR-Safe",
            description:
              "Works with Next.js, Remix, Gatsby, and other SSR frameworks",
          },
          {
            title: "Zero Type Duplication",
            description: "Re-exports core types, no duplicated interfaces",
          },
          {
            title: "Event-Driven",
            description: "Direct mapping to timepicker-ui's EventEmitter API",
          },
          {
            title: "Controlled & Uncontrolled",
            description: "Support for both value patterns",
          },
          {
            title: "ForwardRef Support",
            description:
              "Compatible with React Hook Form and other form libraries",
          },
        ].map((feature) => (
          <div key={feature.title}>
            <dt>{feature.title}</dt>
            <dd>{feature.description}</dd>
          </div>
        ))}
      </dl>

      <h2>Next Steps</h2>
      <dl className={linkRows.rows}>
        <div>
          <dt>
            <Link href="/react/installation">
              Installation
              <ChevronRightIcon />
            </Link>
          </dt>
          <dd>Install timepicker-ui-react in your project</dd>
        </div>
        <div>
          <dt>
            <Link href="/react/quick-start">
              Quick Start
              <ChevronRightIcon />
            </Link>
          </dt>
          <dd>Get started with your first timepicker</dd>
        </div>
        <div>
          <dt>
            <Link href="/react/examples">
              View Live Examples
              <ChevronRightIcon />
            </Link>
          </dt>
          <dd>Interactive demos with code samples</dd>
        </div>
        <div>
          <dt>
            <a
              href="https://github.com/pglejzer/timepicker-ui-react#readme"
              target="_blank"
              rel="noopener noreferrer"
            >
              Full Documentation <ExternalIcon size={16} />
              <ChevronRightIcon />
            </a>
          </dt>
          <dd>API reference, props, and advanced usage</dd>
        </div>
        <div>
          <dt>
            <Link href="/docs">
              Core Library Documentation
              <ChevronRightIcon />
            </Link>
          </dt>
          <dd>Learn about timepicker-ui options and features</dd>
        </div>
      </dl>
    </div>
  );
}
