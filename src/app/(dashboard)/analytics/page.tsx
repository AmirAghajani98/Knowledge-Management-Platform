import { Navbar } from "@/components/layout/navbar";
import { Breadcrumb } from "@/components/layout/breadcrumb";
import { AnalyticsView } from "@/features/analytics/analytics-view";

export const metadata = { title: "تحلیل و گزارش" };

export default function AnalyticsPage() {
  return (
    <>
      <Navbar
        breadcrumb={<Breadcrumb items={[{ label: "تحلیل و گزارش" }]} />}
      />
      <AnalyticsView />
    </>
  );
}
