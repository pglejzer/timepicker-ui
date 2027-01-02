// One field for each kind of setting, each with its option's name and default.
import Image from "next/image";
import { useId, type ReactNode } from 'react';
import { ChevronDownIcon } from "@/components/icons";
import styles from "@/components/playground/playground.module.css";
import { cssReference } from "@/lib/css-reference";
import { defaultText, isChanged, type Control } from "@/lib/playground/controls";
import { APPEARANCE_VARS, appearanceEntries, type PlaygroundState } from "@/lib/playground/state";

export type Change = (next: Partial<PlaygroundState>) => void;

type AppearanceVar = (typeof APPEARANCE_VARS)[number];

const DEFAULTS = new Map(cssReference.variables.map((variable) => [variable.name, variable.default ?? ""]));

function coerce(current: unknown, raw: string): unknown {
  if (typeof current === 'number') return Number(raw);
  return raw;
}

function toHex(value: string): string | null {
  const trimmed = value.trim().toLowerCase();
  if (/^#[0-9a-f]{6}$/.test(trimmed)) return trimmed;
  if (/^#[0-9a-f]{3}$/.test(trimmed)) {
    return `#${trimmed
      .slice(1)
      .split('')
      .map((digit) => digit + digit)
      .join('')}`;
  }
  return null;
}

function LabelText({ label, changed }: { label: ReactNode; changed: boolean }) {
  return (
    <>
      {label}
      {changed && (
        <>
          {' '}
          <span className={styles.changed}>changed</span>
        </>
      )}
    </>
  );
}

function Description({ id, control }: { id: string; control: Control }) {
  return (
    <div id={id} className={styles.meta}>
      <p>
        <code>{control.option}</code>,{' '}
        <span>
          default <code>{defaultText(control)}</code>
        </span>
      </p>
      {control.help && <p>{control.help}</p>}
    </div>
  );
}

export function Field({ control, state, onChange }: { control: Control; state: PlaygroundState; onChange: Change }) {
  const id = useId();
  const descriptionId = `${id}-description`;
  const value = state[control.key];
  const label = <LabelText label={control.label} changed={isChanged(control, state)} />;
  const description = <Description id={descriptionId} control={control} />;
  const set = (next: unknown) => onChange({ [control.key]: next } as Partial<PlaygroundState>);

  if (control.kind === 'toggle') {
    return (
      <div className={styles.field}>
        <label className={styles.choice}>
          <input
            type="checkbox"
            checked={Boolean(value)}
            aria-describedby={descriptionId}
            onChange={(event) => set(event.target.checked)}
          />
          {label}
        </label>
        {description}
      </div>
    );
  }

  if (control.kind === 'radio') {
    return (
      <fieldset className={styles.field} aria-describedby={descriptionId}>
        <legend className={styles.label}>{label}</legend>
        <div className={styles.choices}>
          {control.choices.map((choice) => (
            <label key={choice.value} className={styles.choice}>
              <input
                type="radio"
                className="sr-only"
                name={id}
                value={choice.value}
                checked={String(value) === choice.value}
                onChange={() => set(coerce(value, choice.value))}
              />
              {choice.label}
            </label>
          ))}
        </div>
        {description}
      </fieldset>
    );
  }

  if (control.kind === 'swatches') {
    return (
      <fieldset className={styles.field} aria-describedby={descriptionId}>
        <legend className={styles.label}>{label}</legend>
        <div className={styles.themes}>
          {control.choices.map((choice) => {
            const checked = String(value) === choice.value;
            return (
              <label key={choice.value} className={styles.theme} data-checked={checked ? '' : undefined}>
                <Image
                  className={styles.thumb}
                  src={`/pickers/thumb-${choice.value}.webp`}
                  alt=""
                  width={200}
                  height={267}
                  sizes="10rem"
                />
                <input
                  type="radio"
                  className="sr-only"
                  name={id}
                  value={choice.value}
                  checked={checked}
                  onChange={() => set(choice.value)}
                />
                <span>{choice.label}</span>
              </label>
            );
          })}
        </div>
        {description}
      </fieldset>
    );
  }

  if (control.kind === 'select') {
    return (
      <div className={styles.field}>
        <label className={styles.label} htmlFor={id}>
          {label}
        </label>
        <div className={styles.select}>
          <select
            id={id}
            className={styles.input}
            value={String(value)}
            aria-describedby={descriptionId}
            onChange={(event) => set(coerce(value, event.target.value))}
          >
            {control.choices.map((choice) => (
              <option key={choice.value} value={choice.value}>
                {choice.label}
              </option>
            ))}
          </select>
          <ChevronDownIcon size={20} />
        </div>
        {description}
      </div>
    );
  }

  if (control.kind === 'number') {
    return (
      <div className={styles.field}>
        <label className={styles.label} htmlFor={id}>
          {label}
        </label>
        <input
          id={id}
          className={styles.input}
          type="number"
          inputMode="numeric"
          min={control.min}
          max={control.max}
          step={control.step}
          value={value === null ? '' : String(value)}
          aria-describedby={descriptionId}
          onChange={(event) => set(event.target.value === '' ? null : Number(event.target.value))}
        />
        {description}
      </div>
    );
  }

  return (
    <div className={styles.field}>
      <label className={styles.label} htmlFor={id}>
        {label}
      </label>
      <input
        id={id}
        className={styles.input}
        type="text"
        value={String(value)}
        aria-describedby={descriptionId}
        onChange={(event) => set(event.target.value)}
      />
      {description}
    </div>
  );
}

function AppearanceField({
  variable,
  state,
  changed,
  onChange,
}: {
  variable: AppearanceVar;
  state: PlaygroundState;
  changed: boolean;
  onChange: Change;
}) {
  const id = useId();
  const current = state.appearance[variable.name] ?? '';
  const fallback = DEFAULTS.get(variable.name) ?? "";
  const update = (next: string) => onChange({ appearance: { ...state.appearance, [variable.name]: next } });
  const text = (
    <input
      id={id}
      className={styles.input}
      type="text"
      spellCheck={false}
      autoComplete="off"
      placeholder={fallback}
      value={current}
      onChange={(event) => update(event.target.value)}
    />
  );

  return (
    <div className={styles.field}>
      <label className={styles.label} htmlFor={id}>
        <LabelText
          label={
            <>
              {variable.label} <code>{variable.name}</code>
            </>
          }
          changed={changed}
        />
      </label>
      {variable.kind === 'color' ? (
        <div className={styles.color}>
          <input
            type="color"
            className={styles.swatch}
            aria-label={`${variable.label} color picker`}
            value={toHex(current || fallback) ?? '#000000'}
            onChange={(event) => update(event.target.value)}
          />
          {text}
        </div>
      ) : (
        text
      )}
    </div>
  );
}

export function AppearanceFields({ state, onChange }: { state: PlaygroundState; onChange: Change }) {
  const changed = new Set(appearanceEntries(state).map(([name]) => name));
  return (
    <>
      {APPEARANCE_VARS.map((variable) => (
        <AppearanceField
          key={variable.name}
          variable={variable}
          state={state}
          changed={changed.has(variable.name)}
          onChange={onChange}
        />
      ))}
    </>
  );
}
