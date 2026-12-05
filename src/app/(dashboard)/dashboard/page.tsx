import { Navbar } from "@/components/layout/navbar";
import { Breadcrumb } from "@/components/layout/breadcrumb";
import { DashboardView } from "@/features/dashboard/dashboard-view";

export const metadata = { title: "داشبورد" };

export default function DashboardPage() {
  return (
    <>
      <Navbar breadcrumb={<Breadcrumb items={[{ label: "داشبورد" }]} />} />
      <DashboardView />
    </>
  );
}
