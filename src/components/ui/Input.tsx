import { type ComponentProps, type ReactNode, useId } from "react";

interface Shared {
  label: string;
  hint?: string;
  error?: string;
}

function Field({ id, label, hint, error, children }: Shared & { id: string; children: ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className="mb-1 block font-semibold">{label}</label>
      {children}
      {hint && !error && <p id={`${id}-note`} className="mt-1 text-sm opacity-80">{hint}</p>}
      {error && <p id={`${id}-note`} className="mt-1 text-sm font-semibold text-alarm">{error}</p>}
    </div>
  );
}

const state = (id: string, p: Shared) => ({
  id,
  className: "field",
  "aria-invalid": !!p.error,
  "aria-describedby": p.hint || p.error ? `${id}-note` : undefined,
});

export function Input({ label, hint, error, ...rest }: Shared & ComponentProps<"input">) {
  const id = useId();
  const shared = { label, hint, error };
  return <Field id={id} {...shared}><input {...state(id, shared)} {...rest} /></Field>;
}

export function TextArea({ label, hint, error, ...rest }: Shared & ComponentProps<"textarea">) {
  const id = useId();
  const shared = { label, hint, error };
  return <Field id={id} {...shared}><textarea rows={3} {...state(id, shared)} {...rest} /></Field>;
}

export function Select({ label, hint, error, ...rest }: Shared & ComponentProps<"select">) {
  const id = useId();
  const shared = { label, hint, error };
  return <Field id={id} {...shared}><select {...state(id, shared)} {...rest} /></Field>;
}
