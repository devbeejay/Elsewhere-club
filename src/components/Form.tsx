import { useId, type ComponentProps, type ReactNode, type Ref } from "react";
import { classes } from "../lib/format.ts";
import { Icon } from "./Icon.tsx";
import styles from "./Form.module.css";

interface FieldText {
  label: ReactNode;
  hint?: string;
  error?: string;
}

/** “(optional)” after a label or legend, styled the same everywhere. */
export const Optional = () => <span className={styles.optional}>(optional)</span>;

/** Links a label, hint and error to one control, so every field announces the same way. */
function useField({ hint, error }: Pick<FieldText, "hint" | "error">, givenId?: string) {
  const generated = useId();
  const id = givenId ?? generated;
  const describedBy = [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(" ");
  return {
    id,
    control: {
      id,
      "aria-invalid": error ? true : undefined,
      "aria-describedby": describedBy || undefined,
    },
  };
}

function FieldFrame({
  id,
  label,
  hint,
  error,
  children,
}: FieldText & { id: string; children: ReactNode }) {
  return (
    <div>
      <label className={styles.label} htmlFor={id}>
        {label}
      </label>
      {hint && (
        <p id={`${id}-hint`} className="small muted">
          {hint}
        </p>
      )}
      {children}
      {error && (
        <p id={`${id}-error`} className={classes("small", styles.error)}>
          {error}
        </p>
      )}
    </div>
  );
}

export function TextField({
  label,
  hint,
  error,
  id: givenId,
  ...props
}: FieldText & ComponentProps<"input">) {
  const { id, control } = useField({ hint, error }, givenId);
  return (
    <FieldFrame {...{ id, label, hint, error }}>
      <input type="text" {...props} {...control} className={styles.control} />
    </FieldFrame>
  );
}

export function TextArea({
  label,
  hint,
  error,
  id: givenId,
  ...props
}: FieldText & ComponentProps<"textarea">) {
  const { id, control } = useField({ hint, error }, givenId);
  return (
    <FieldFrame {...{ id, label, hint, error }}>
      <textarea rows={4} {...props} {...control} className={styles.control} />
    </FieldFrame>
  );
}

export function SelectField({
  label,
  hint,
  error,
  id: givenId,
  ...props
}: FieldText & ComponentProps<"select">) {
  const { id, control } = useField({ hint, error }, givenId);
  return (
    <FieldFrame {...{ id, label, hint, error }}>
      <select {...props} {...control} className={styles.control} />
    </FieldFrame>
  );
}

interface ChoiceGroupProps {
  legend: ReactNode;
  legendClass?: string;
  note?: ReactNode;
  error?: string;
  /** Minimum width before choices sit side by side. Leave out to stack them. */
  columnWidth?: string;
  children: ReactNode;
}

export function ChoiceGroup({
  legend,
  legendClass = "strong",
  note,
  error,
  columnWidth,
  children,
}: ChoiceGroupProps) {
  const id = useId();
  return (
    <fieldset aria-describedby={error ? `${id}-error` : undefined}>
      <legend className={classes(legendClass, styles.legend)}>{legend}</legend>
      {note && <div className={styles.legendNote}>{note}</div>}
      {error && (
        <p
          id={`${id}-error`}
          role="alert"
          className={classes("small", styles.error, styles.legend)}
        >
          {error}
        </p>
      )}
      <div
        className={classes(styles.choices, columnWidth && styles.columns)}
        style={
          columnWidth
            ? { gridTemplateColumns: `repeat(auto-fit, minmax(min(100%, ${columnWidth}), 1fr))` }
            : undefined
        }
      >
        {children}
      </div>
    </fieldset>
  );
}

type ChoiceProps = Omit<ComponentProps<"input">, "type"> & {
  type: "radio" | "checkbox";
  label: ReactNode;
  text?: ReactNode;
  price?: string;
  /** A short status in place of a price, such as “Waitlist”. Marks the choice as not open. */
  tag?: string;
  /** A single line, for short answers. */
  compact?: boolean;
  ref?: Ref<HTMLInputElement>;
};

export function Choice({ label, text, price, tag, compact = false, ...props }: ChoiceProps) {
  return (
    <label className={classes(styles.choice, compact && styles.compact, tag && styles.closed)}>
      <input {...props} />
      <span className={styles.choiceBody}>
        <span className={classes("row", !compact && "strong")}>
          <span>{label}</span>
          {price && <span className="numbers">{price}</span>}
          {tag && <span className={`small ${styles.tag}`}>{tag}</span>}
        </span>
        {text && <span className={styles.choiceText}>{text}</span>}
      </span>
    </label>
  );
}

interface SwitchProps {
  label: string;
  text: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}

export function Switch({ label, text, checked, onChange }: SwitchProps) {
  const id = useId();
  return (
    <div className="row">
      <div>
        <p id={id} className="strong">
          {label}
        </p>
        <p id={`${id}-text`} className="muted">
          {text}
        </p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-labelledby={id}
        aria-describedby={`${id}-text`}
        className={styles.switch}
        onClick={() => onChange(!checked)}
      >
        <span aria-hidden="true" className="small">
          {checked ? "On" : "Off"}
        </span>
        <span aria-hidden="true" className={styles.track} />
      </button>
    </div>
  );
}

interface StepperProps {
  label: string;
  note: string;
  value: number;
  min: number;
  max: number;
  onChange: (value: number) => void;
}

export function Stepper({ label, note, value, min, max, onChange }: StepperProps) {
  const id = useId();
  // `aria-disabled` keeps the button focusable when the limit is reached under someone's finger.
  const step = (amount: number) => {
    const next = value + amount;
    if (next >= min && next <= max) onChange(next);
  };
  return (
    <div className="row" style={{ alignItems: "center" }}>
      <div>
        <p id={id} className="strong">
          {label}
        </p>
        <p role="status" className="small muted">
          {note}
        </p>
      </div>
      <div role="group" aria-labelledby={id} className={styles.stepper}>
        <button
          type="button"
          aria-label="Remove one person"
          aria-disabled={value <= min}
          onClick={() => step(-1)}
        >
          <Icon name="minus" size={20} stroke={2} />
        </button>
        <output className="numbers">{value}</output>
        <button
          type="button"
          aria-label="Add one person"
          aria-disabled={value >= max}
          onClick={() => step(1)}
        >
          <Icon name="plus" size={20} stroke={2} />
        </button>
      </div>
    </div>
  );
}
