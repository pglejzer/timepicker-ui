"use client";

import { useState } from "react";
import { Figurine } from "@/components/figures/figurine";
import { DEFAULT_STATE, type PlaygroundState } from "@/lib/playground/state";
import { Settings } from "./settings";
import { Stage } from "./stage";
import styles from "./playground.module.css";

export function Playground() {
  const [state, setState] = useState<PlaygroundState>(DEFAULT_STATE);

  return (
    <div className={styles.root}>
      <div className={styles.page}>
        <header className={styles.head}>
          <h1>Playground</h1>
          <p>Every change to the settings updates the preview and the generated code.</p>
          <div className={styles.figure}>
            <Figurine name="lifter" />
          </div>
        </header>
        <div className={styles.layout}>
          <Stage state={state} />
          <Settings state={state} setState={setState} />
        </div>
      </div>
    </div>
  );
}
