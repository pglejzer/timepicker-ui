"use client";

import { useRef, useState } from "react";
import { PickerSkeleton, type PickerMode } from "@/components/picker-skeleton";
import { useTimepicker, type PluginName } from "@/lib/use-timepicker";
import styles from "./live-picker.module.css";

type LivePickerProps = {
  mode?: PickerMode;
  options?: Record<string, unknown>;
  plugins?: PluginName[];
  theme?: string;
  onReady?: () => void;
};

export function LivePicker({ mode = "clock", options, plugins, theme, onReady }: LivePickerProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);

  useTimepicker({
    inputRef,
    containerRef,
    options,
    plugins,
    theme,
    onReady: () => {
      setReady(true);
      onReady?.();
    },
  });

  return (
    <div className={styles.picker} data-mode={mode} aria-busy={ready ? undefined : true}>
      <input ref={inputRef} type="text" className="sr-only" tabIndex={-1} aria-hidden="true" />
      <div ref={containerRef} />
      {!ready && <PickerSkeleton mode={mode} />}
    </div>
  );
}
