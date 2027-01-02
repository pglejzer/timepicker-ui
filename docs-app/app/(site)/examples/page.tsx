"use client";

import Image from "next/image";
import Link from "next/link";
import { PageHeader } from "@/components/page-header";
import { Section } from "@/components/section";
import { Callout } from "@/components/callout";
import { TimepickerExample } from "@/components/examples/timepicker-example";
import { examplesNav, type NavSection } from "@/lib/nav";
import styles from "./page.module.css";

// Page folders whose name differs from the theme name.
const THEME_OF_SLUG: Record<string, string> = { "material-2": "m2", "material-3": "m3-green" };

function thumbOf(href: string): string {
  const slug = href.slice(href.lastIndexOf("/") + 1);
  return `/pickers/theme-${THEME_OF_SLUG[slug] ?? slug}.webp`;
}

function headingOf({ title, links }: NavSection) {
  return (
    <h2>
      {title} <span className={styles.count}>{links.length}</span>
    </h2>
  );
}

export default function ExamplesPage() {
  // The lists of examples come first, the themes after them.
  const themes = examplesNav.find((group) => group.title === "Themes")!;
  const lists = examplesNav
    .filter((group) => group !== themes)
    .map((group) => ({ ...group, links: group.links.filter((link) => link.href !== "/examples") }));

  return (
    <div className={styles.root}>
      <PageHeader
        title="Examples"
        description="Working configurations you can copy into your project."
      />

      <p>
        Demos run inline so you can try them right away. In your app the picker
        opens in a modal when the input is clicked. Switch a demo to Modal to
        see that.
      </p>

      <nav aria-label="All examples">
        <div className={styles.groups}>
          {lists.map((group) => (
            <section key={group.title}>
              {headingOf(group)}
              <ul>
                {group.links.map((link) => (
                  <li key={link.href}>
                    <Link href={link.href}>{link.title}</Link>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
        <section className={styles.themes}>
          {headingOf(themes)}
          <ul>
            {themes.links.map((link) => (
              <li key={link.href}>
                <Link href={link.href}>
                  <Image
                    src={thumbOf(link.href)}
                    alt=""
                    width={328}
                    height={532}
                    sizes="(min-width: 60rem) 120px, 33vw"
                  />
                  {link.title}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </nav>

      <Callout title="React examples">
        These examples use React and Next.js, but{" "}
        <strong>TimepickerUI works with any JavaScript framework</strong> or
        vanilla JS. The same API is available in Vue, Angular, Svelte, or plain
        JavaScript. Check the{" "}
        <Link href="/docs/quick-start">Quick Start</Link>{" "}
        guide for framework-specific examples.
      </Callout>

      <Section title="Basic Usage">
        <h3>Default Timepicker</h3>
        <p>Simple time picker with default settings</p>
        <TimepickerExample
          code={`import { useEffect, useRef } from "react";
import { TimepickerUI } from "timepicker-ui";

export default function BasicTimePicker() {
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!inputRef.current) return;
    const picker = new TimepickerUI(inputRef.current);
    picker.create();
    return () => picker.destroy();
  }, []);

  return <input ref={inputRef} type="text" placeholder="Select time" />;
}`}
        />
      </Section>

      <Section title="Clock Format">
        <h3>24-Hour Format</h3>
        <p>Use 24-hour clock instead of 12-hour with AM/PM</p>
        <TimepickerExample
          code={`import { useEffect, useRef } from "react";
import { TimepickerUI } from "timepicker-ui";

export default function Clock24Example() {
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!inputRef.current) return;
    const picker = new TimepickerUI(inputRef.current, {
      clock: { type: "24h" },
    });
    picker.create();
    return () => picker.destroy();
  }, []);

  return <input ref={inputRef} type="text" />;
}`}
          options={{
            clock: { type: "24h" },
          }}
          inputPlaceholder="24-hour format"
        />
      </Section>

      <Section title="Theming">
        <h3>Dark Theme</h3>
        <p>Apply the built-in dark theme</p>
        <TimepickerExample
          code={`import { useEffect, useRef } from "react";
import { TimepickerUI } from "timepicker-ui";
import "timepicker-ui/main.css";
import "timepicker-ui/theme-dark.css";

export default function DarkThemeExample() {
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!inputRef.current) return;
    const picker = new TimepickerUI(inputRef.current, {
      ui: { theme: "dark" },
    });
    picker.create();
    return () => picker.destroy();
  }, []);

  return <input ref={inputRef} type="text" />;
}`}
          options={{
            ui: { theme: "dark" },
          }}
          inputPlaceholder="Dark theme"
        />
      </Section>

      <Section title="Callbacks">
        <h3>Handle Time Selection</h3>
        <p>React to user actions with callback functions</p>
        <TimepickerExample
          code={`import { useEffect, useRef, useState } from "react";
import { TimepickerUI } from "timepicker-ui";

export default function CallbackExample() {
  const inputRef = useRef<HTMLInputElement>(null);
  const [selectedTime, setSelectedTime] = useState("");

  useEffect(() => {
    if (!inputRef.current) return;
    const picker = new TimepickerUI(inputRef.current, {
      callbacks: {
        onConfirm: (data) => {
          const time = \`\${data.hour}:\${data.minutes}\${data.type ? " " + data.type : ""}\`;
          setSelectedTime(time);
        },
      },
    });
    picker.create();
    return () => picker.destroy();
  }, []);

  return (
    <div>
      <input ref={inputRef} type="text" />
      {selectedTime && <p>Selected: {selectedTime}</p>}
    </div>
  );
}`}
        />
      </Section>

      <Section title="Increments">
        <h3>Custom Minute Steps</h3>
        <p>Allow only specific minute intervals (e.g., 15-minute increments)</p>
        <TimepickerExample
          code={`import { useEffect, useRef } from "react";
import { TimepickerUI } from "timepicker-ui";

export default function IncrementExample() {
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!inputRef.current) return;
    const picker = new TimepickerUI(inputRef.current, {
      clock: { incrementMinutes: 15 },
    });
    picker.create();
    return () => picker.destroy();
  }, []);

  return <input ref={inputRef} type="text" />;
}`}
          options={{
            clock: { incrementMinutes: 15 },
          }}
          inputPlaceholder="15-minute intervals"
        />
      </Section>

      <Section title="Restrictions">
        <h3>Disabled Time Ranges</h3>
        <p>Prevent selection of specific hours or time ranges</p>
        <TimepickerExample
          code={`import { useEffect, useRef } from "react";
import { TimepickerUI } from "timepicker-ui";

export default function DisabledTimeExample() {
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!inputRef.current) return;
    const picker = new TimepickerUI(inputRef.current, {
      clock: {
        disabledTime: {
          ranges: "12:00 PM - 1:00 PM",
        },
      },
    });
    picker.create();
    return () => picker.destroy();
  }, []);

  return <input ref={inputRef} type="text" />;
}`}
          options={{
            clock: {
              disabledTime: {
                ranges: "12:00 PM - 1:00 PM",
              },
            },
          }}
          inputPlaceholder="Restricted hours"
        />
      </Section>
    </div>
  );
}
