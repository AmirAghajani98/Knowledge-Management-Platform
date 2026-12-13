import { RouteProgressBar } from "@/components/layout/page-transition";

export default function DashboardTemplate({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <RouteProgressBar />
      {children}
    </>
  );
}
