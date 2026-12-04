import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { Fragment } from "react";

export interface Crumb {
  label: string;
  href?: string;
}

export function Breadcrumb({ items }: { items: Crumb[] }) {
  return (
    <nav aria-label="مسیر صفحه" className="flex items-center gap-1.5 text-sm">
      {items.map((item, i) => (
        <Fragment key={i}>
          {i > 0 && (
            <ChevronLeft size={14} className="text-(--muted-foreground)" />
          )}
          {item.href ? (
            <Link
              href={item.href}
              className="text-(--muted-foreground) hover:text-(--foreground)"
            >
              {item.label}
            </Link>
          ) : (
            <span className="font-semibold">{item.label}</span>
          )}
        </Fragment>
      ))}
    </nav>
  );
}
