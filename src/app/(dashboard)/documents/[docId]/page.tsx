import { initialDocuments } from "@/data/mock-data";
import { DocumentDetailView } from "@/features/documents/document-detail-view";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ docId: string }>;
}) {
  const { docId } = await params;
  const doc = initialDocuments.find((d) => d.id === docId);
  return { title: doc?.title ?? "سند" };
}

export default async function DocumentPage({
  params,
}: {
  params: Promise<{ docId: string }>;
}) {
  const { docId } = await params;
  return <DocumentDetailView docId={docId} />;
}
