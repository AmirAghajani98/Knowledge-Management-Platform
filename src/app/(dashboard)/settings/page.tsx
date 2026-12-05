import { Navbar } from "@/components/layout/navbar";
import { Breadcrumb } from "@/components/layout/breadcrumb";
import { SettingsView } from "@/features/settings/settings-view";

export const metadata = { title: "تنظیمات" };

export default function SettingsPage() {
  return (
    <>
      <Navbar breadcrumb={<Breadcrumb items={[{ label: "تنظیمات" }]} />} />
      <SettingsView />
    </>
  );
}
