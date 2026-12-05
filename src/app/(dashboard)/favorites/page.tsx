import { Navbar } from "@/components/layout/navbar";
import { Breadcrumb } from "@/components/layout/breadcrumb";
import { FavoritesView } from "@/features/documents/favorites-view";

export const metadata = { title: "علاقه‌مندی‌ها" };

export default function FavoritesPage() {
  return (
    <>
      <Navbar breadcrumb={<Breadcrumb items={[{ label: "علاقه‌مندی‌ها" }]} />} />
      <FavoritesView />
    </>
  );
}
