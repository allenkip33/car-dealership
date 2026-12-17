import { INTERIORS } from "@/lib/customization";
import { OptionPicker, type PickerProps } from "./OptionPicker";

export const InteriorPicker = (props: PickerProps) => <OptionPicker title="Interior" name="interior" options={INTERIORS} {...props} />;
