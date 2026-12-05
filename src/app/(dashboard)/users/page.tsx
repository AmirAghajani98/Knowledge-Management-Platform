import { Navbar } from "@/components/layout/navbar";
import { Breadcrumb } from "@/components/layout/breadcrumb";
import { UsersView } from "@/features/users/users-view";

export const metadata = { title: "کاربران و تیم‌ها" };

export default function UsersPage() {
  return (
    <>
      <Navbar
        breadcrumb={<Breadcrumb items={[{ label: "کاربران و تیم‌ها" }]} />}
      />
      <UsersView />
    </>
  );
}
