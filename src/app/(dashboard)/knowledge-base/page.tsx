import { Navbar } from "@/components/layout/navbar";
import { Breadcrumb } from "@/components/layout/breadcrumb";
import { KnowledgeBaseView } from "@/features/spaces/knowledge-base-view";

export const metadata = { title: "پایگاه دانش" };

export default function KnowledgeBasePage() {
  return (
    <>
      <Navbar breadcrumb={<Breadcrumb items={[{ label: "پایگاه دانش" }]} />} />
      <KnowledgeBaseView />
    </>
  );
}
