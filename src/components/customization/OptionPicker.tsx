import { formatMoney } from "@/lib/money";
import type { CustomOption } from "@/types/customization";

export interface PickerProps {
  value: string;
  onChange: (id: string) => void;
  /** Colour shown for the "original" option. */
  originalHex?: string;
}

export function OptionPicker({ title, name, options, value, onChange, originalHex }: PickerProps & { title: string; name: string; options: CustomOption[] }) {
  return (
    <fieldset>
      <legend className="mb-3 font-display text-3xl text-ivory">{title}</legend>
      <div className="grid gap-1">
        {options.map((o) => {
          const hex = o.id === "original" ? (originalHex ?? o.hex) : o.hex;
          return (
            <label key={o.id} className="flex min-h-12 items-center gap-3 rounded-lg px-3 transition-colors hover:bg-pale/5 has-checked:bg-pale/10 has-checked:text-ivory has-checked:shadow-[inset_0_0_0_1px_var(--color-glow)] has-focus-visible:outline-2 has-focus-visible:outline-glow">
              <input type="radio" name={name} value={o.id} checked={value === o.id} onChange={() => onChange(o.id)} className="sr-only" />
              {hex && <span className="size-7 shrink-0 rounded-full shadow-[inset_0_0_0_1px_rgb(255_255_255/0.25),0_0_0_1px_rgb(0_0_0/0.5)]" style={{ background: `radial-gradient(circle at 35% 30%, rgb(255 255 255 / 0.35), transparent 55%), ${hex}` }} />}
              <span className="flex-1">{o.name}</span>
              <span className="price text-lg text-pale/90">{o.price ? `+${formatMoney(o.price)}` : "Included"}</span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
