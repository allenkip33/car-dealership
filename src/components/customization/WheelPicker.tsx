import { WHEELS } from "@/lib/customization";
import { OptionPicker, type PickerProps } from "./OptionPicker";

export const WheelPicker = (props: PickerProps) => <OptionPicker title="Wheels" name="wheels" options={WHEELS} {...props} />;
