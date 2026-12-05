import { initialSpaces } from "@/data/mock-data";
import { SpaceDetailView } from "@/features/spaces/space-detail-view";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ spaceId: string }>;
}) {
  const { spaceId } = await params;
  const space = initialSpaces.find((s) => s.id === spaceId);
  return { title: space?.name ?? "فضای دانش" };
}

export default async function SpaceDetailPage({
  params,
}: {
  params: Promise<{ spaceId: string }>;
}) {
  const { spaceId } = await params;
  return <SpaceDetailView spaceId={spaceId} />;
}
