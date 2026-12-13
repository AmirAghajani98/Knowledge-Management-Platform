import { PageTransition } from "@/components/layout/page-transition";

export default function AuthTemplate({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <PageTransition as="div" variant="auth" className="min-h-screen">
      {children}
    </PageTransition>
  );
}
