import { Navbar } from "@/components/layout/navbar";
import { Breadcrumb } from "@/components/layout/breadcrumb";
import { ArchiveView } from "@/features/documents/archive-view";

export const metadata = { title: "بایگانی" };

export default function ArchivePage() {
  return (
    <>
      <Navbar breadcrumb={<Breadcrumb items={[{ label: "بایگانی" }]} />} />
      <ArchiveView />
    </>
  );
}
