import { PAINTS } from "@/lib/customization";
import { OptionPicker, type PickerProps } from "./OptionPicker";

export const ColorPicker = (props: PickerProps) => <OptionPicker title="Paint" name="paint" options={PAINTS} {...props} />;
