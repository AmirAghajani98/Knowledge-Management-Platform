import { Navbar } from "@/components/layout/navbar";
import { Breadcrumb } from "@/components/layout/breadcrumb";
import { RecentView } from "@/features/documents/recent-view";

export const metadata = { title: "اخیر مشاهده‌شده" };

export default function RecentPage() {
  return (
    <>
      <Navbar
        breadcrumb={<Breadcrumb items={[{ label: "اخیر مشاهده‌شده" }]} />}
      />
      <RecentView />
    </>
  );
}
