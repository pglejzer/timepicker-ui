// The right column: "Reset all", the presets and the six folded groups.
import styles from "@/components/playground/playground.module.css";
import { useId, useState, type Dispatch, type SetStateAction } from 'react';
import { ChevronDownIcon } from "@/components/icons";
import {
  CONTROL_GROUPS,
  changedCount,
  groupDefaults,
  isVisible,
  type ControlGroup,
  type GroupId,
} from "@/lib/playground/controls";
import { AppearanceFields, Field, type Change } from "@/components/playground/fields";
import { DEFAULT_STATE, PRESETS, presetState, type PlaygroundState } from "@/lib/playground/state";

const INITIAL_OPEN = Object.fromEntries(
  CONTROL_GROUPS.map((group) => [group.id, group.open]),
) as Record<GroupId, boolean>;

function Group({
  group,
  state,
  open,
  onToggle,
  onChange,
}: {
  group: ControlGroup;
  state: PlaygroundState;
  open: boolean;
  onToggle: (id: GroupId, open: boolean) => void;
  onChange: Change;
}) {
  const count = changedCount(group, state);

  return (
    <details
      className={styles.group}
      open={open}
      onToggle={(event) => onToggle(group.id, event.currentTarget.open)}
    >
      <summary className={styles.summary}>
        <span className={styles.legend}>
          {group.legend}
          {count > 0 && (
            <>
              {' '}
              <span className={styles.count}>{count} changed</span>
            </>
          )}
        </span>
        <ChevronDownIcon size={20} />
      </summary>
      <fieldset className={styles.fields}>
        <legend className="sr-only">{group.legend}</legend>
        <button
          type="button"
          className={`${styles.button} ${styles.groupReset}`}
          aria-disabled={count === 0}
          onClick={() => {
            if (count > 0) onChange(groupDefaults(group));
          }}
        >
          Reset<span className="sr-only"> {group.legend}</span>
        </button>
        {group.id === 'appearance' ? (
          <AppearanceFields state={state} onChange={onChange} />
        ) : (
          group.controls
            .filter((control) => isVisible(control, state))
            .map((control) => <Field key={control.key} control={control} state={state} onChange={onChange} />)
        )}
      </fieldset>
    </details>
  );
}

export function Settings({
  state,
  setState,
}: {
  state: PlaygroundState;
  setState: Dispatch<SetStateAction<PlaygroundState>>;
}) {
  const presetsId = useId();
  const [open, setOpen] = useState<Record<GroupId, boolean>>(INITIAL_OPEN);
  const toggle = (id: GroupId, next: boolean) =>
    setOpen((current) => (current[id] === next ? current : { ...current, [id]: next }));
  const update: Change = (next) => setState((current) => ({ ...current, ...next }));

  return (
    <div className={styles.settings}>
      <button type="button" className={`${styles.button} ${styles.reset}`} onClick={() => setState(DEFAULT_STATE)}>
        Reset all
      </button>
      <div role="group" aria-labelledby={presetsId} className={styles.presets}>
        <span id={presetsId} className={styles.label}>
          Start from
        </span>
        <div className={styles.choices}>
          {PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              className={styles.button}
              onClick={() => setState(presetState(preset))}
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>
      <div className={styles.groups}>
        {CONTROL_GROUPS.map((group) => (
          <Group
            key={group.id}
            group={group}
            state={state}
            open={open[group.id]}
            onToggle={toggle}
            onChange={update}
          />
        ))}
      </div>
    </div>
  );
}
