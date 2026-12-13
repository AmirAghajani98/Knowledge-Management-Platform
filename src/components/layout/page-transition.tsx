"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { motion, type TargetAndTransition } from "motion/react";
import { cn } from "@/lib/utils";

const ROUTE_ORDER: readonly string[] = [
  "/dashboard",
  "/knowledge-base",
  "/favorites",
  "/recent",
  "/archive",
  "/users",
  "/analytics",
  "/settings",
];

// Client-only tracker updated strictly inside useEffect so SSR & initial client hydration match 100%
let lastVisitedPath: string | null = null;

function getRouteDepth(pathname: string): number {
  if (pathname.startsWith("/documents/")) return 2;
  if (pathname.startsWith("/knowledge-base/") && pathname !== "/knowledge-base") {
    return 1;
  }
  return 0;
}

function getRouteIndex(pathname: string): number {
  const exact = ROUTE_ORDER.indexOf(pathname);
  if (exact !== -1) return exact;
  if (pathname.startsWith("/knowledge-base/")) return 1;
  if (pathname.startsWith("/documents/")) return 1;
  return -1;
}

function resolveInitialMotion(
  currentPath: string,
  prevPath: string | null,
  variant: "dashboard" | "auth"
): TargetAndTransition {
  if (variant === "auth") {
    return { opacity: 0, x: 0, y: 10, scale: 0.992 };
  }

  // First load or SSR: deterministic, subtle vertical entrance
  if (!prevPath || prevPath === currentPath) {
    return { opacity: 0, x: 0, y: 8 };
  }

  const prevDepth = getRouteDepth(prevPath);
  const nextDepth = getRouteDepth(currentPath);

  // Drill-down / drill-up navigation (RTL-aware horizontal glide)
  if (nextDepth > prevDepth) {
    return { opacity: 0, x: -16, y: 0 };
  }
  if (nextDepth < prevDepth) {
    return { opacity: 0, x: 16, y: 0 };
  }

  // Sibling dynamic route switch (e.g. space -> another space, or doc -> related doc)
  if (nextDepth > 0 && prevDepth === nextDepth) {
    return { opacity: 0, x: -12, y: 0 };
  }

  // Sidebar vertical order glide
  const prevIdx = getRouteIndex(prevPath);
  const nextIdx = getRouteIndex(currentPath);
  if (prevIdx !== -1 && nextIdx !== -1 && prevIdx !== nextIdx) {
    return { opacity: 0, x: 0, y: nextIdx > prevIdx ? 12 : -12 };
  }

  return { opacity: 0, x: 0, y: 8 };
}

interface PageTransitionProps {
  children: React.ReactNode;
  className?: string;
  as?: "main" | "div";
  variant?: "dashboard" | "auth";
}

export function PageTransition({
  children,
  className,
  as = "main",
  variant = "dashboard",
}: PageTransitionProps) {
  const pathname = usePathname();
  // Capture directional initial offset once per mounted route instance
  const [initialOffset] = useState<TargetAndTransition>(() =>
    resolveInitialMotion(pathname, lastVisitedPath, variant)
  );

  useEffect(() => {
    lastVisitedPath = pathname;
  }, [pathname]);

  const animateState =
    variant === "auth"
      ? { opacity: 1, x: 0, y: 0, scale: 1 }
      : { opacity: 1, x: 0, y: 0 };

  const transitionConfig = {
    duration: variant === "auth" ? 0.28 : 0.24,
    ease: [0.16, 1, 0.3, 1] as const,
  };

  if (as === "div") {
    return (
      <motion.div
        key={pathname}
        initial={initialOffset}
        animate={animateState}
        transition={transitionConfig}
        className={cn("min-w-0", className)}
      >
        {children}
      </motion.div>
    );
  }

  return (
    <motion.main
      key={pathname}
      initial={initialOffset}
      animate={animateState}
      transition={transitionConfig}
      className={cn("min-w-0 flex-1", className)}
    >
      {children}
    </motion.main>
  );
}

/**
 * Subtle RTL top hairline progress sweep on client route changes.
 * Pure transform/opacity (compositor-only), zero layout impact.
 */
export function RouteProgressBar() {
  const pathname = usePathname();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    // Only sweep on subsequent client navigations (not initial page load)
    if (lastVisitedPath && lastVisitedPath !== pathname) {
      setVisible(true);
      const timer = window.setTimeout(() => setVisible(false), 380);
      return () => window.clearTimeout(timer);
    }
    return undefined;
  }, [pathname]);

  if (!visible) return null;

  return (
    <motion.div
      key={`progress-${pathname}`}
      aria-hidden="true"
      initial={{ scaleX: 0, opacity: 0.9 }}
      animate={{ scaleX: 1, opacity: 0 }}
      transition={{
        scaleX: { duration: 0.28, ease: [0.16, 1, 0.3, 1] },
        opacity: { duration: 0.18, delay: 0.18, ease: "easeOut" },
      }}
      className="pointer-events-none fixed inset-x-0 top-0 z-50 h-[2px] origin-right bg-[var(--primary)]"
    />
  );
}

/**
 * Lightweight, fast-settling stagger container for view sections / card grids.
 */
export function MotionStagger({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <motion.div
      initial="hidden"
      animate="visible"
      variants={{
        hidden: {},
        visible: {
          transition: {
            staggerChildren: 0.035,
            delayChildren: 0.02,
          },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function MotionItem({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <motion.div
      variants={{
        hidden: { opacity: 0, y: 8 },
        visible: {
          opacity: 1,
          y: 0,
          transition: { duration: 0.22, ease: [0.16, 1, 0.3, 1] },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
