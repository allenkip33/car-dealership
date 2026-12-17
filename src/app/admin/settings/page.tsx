import { SettingsForm } from "@/components/admin/SettingsForm";
import { requireStaff } from "@/lib/auth";
import { getSettings } from "@/lib/orders";

export default async function SettingsPage() {
  await requireStaff();
  return (
    <>
      <h1 className="text-4xl">Payment settings</h1>
      <p className="mb-8 mt-3">Changes apply to new orders. Existing orders keep the terms the customer agreed to.</p>
      <SettingsForm settings={await getSettings()} />
    </>
  );
}
