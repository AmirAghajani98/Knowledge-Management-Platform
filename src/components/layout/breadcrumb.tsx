"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import { Fragment } from "react";
import { motion } from "motion/react";

export interface Crumb {
  label: string;
  href?: string;
}

export function Breadcrumb({ items }: { items: Crumb[] }) {
  const pathname = usePathname();

  return (
    <motion.nav
      key={pathname}
      aria-label="مسیر صفحه"
      initial={{ opacity: 0, x: -6 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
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
    </motion.nav>
  );
}
