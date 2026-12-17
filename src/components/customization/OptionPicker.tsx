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
      <legend className="mb-2 text-lg font-bold">{title}</legend>
      <div className="grid gap-1">
        {options.map((o) => {
          const hex = o.id === "original" ? (originalHex ?? o.hex) : o.hex;
          return (
            <label key={o.id} className="flex min-h-11 items-center gap-3 rounded px-3 has-checked:bg-night has-checked:text-pale has-focus-visible:outline-3 has-focus-visible:outline-alarm">
              <input type="radio" name={name} value={o.id} checked={value === o.id} onChange={() => onChange(o.id)} className="sr-only" />
              {hex && <span className="size-7 shrink-0 rounded-full border-2 border-pale ring-1 ring-night/40" style={{ background: hex }} />}
              <span className="flex-1">{o.name}</span>
              <span className="price text-base">{o.price ? `+${formatMoney(o.price)}` : "Included"}</span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
