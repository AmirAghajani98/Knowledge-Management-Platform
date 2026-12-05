import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { Fragment } from "react";

export interface Crumb {
  label: string;
  href?: string;
}

export function Breadcrumb({ items }: { items: Crumb[] }) {
  return (
    <nav
      aria-label="مسیر صفحه"
      className="flex min-w-0 items-center gap-1.5 text-sm"
    >
      {items.map((item, i) => (
        <Fragment key={i}>
          {i > 0 && (
            <ChevronLeft
              size={14}
              className="shrink-0 text-[var(--muted-foreground)]"
            />
          )}
          {item.href ? (
            <Link
              href={item.href}
              className="shrink-0 whitespace-nowrap text-[var(--muted-foreground)] transition-colors hover:text-[var(--foreground)]"
            >
              {item.label}
            </Link>
          ) : (
            <span className="truncate font-semibold text-[var(--foreground)]">
              {item.label}
            </span>
          )}
        </Fragment>
      ))}
    </nav>
  );
}
