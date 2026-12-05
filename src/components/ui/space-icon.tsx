import {
  Server,
  Users,
  Landmark,
  Factory,
  Megaphone,
  Scale,
  BookOpen,
  Shield,
  Code2,
  Briefcase,
  type LucideIcon,
} from "lucide-react";
import type { KSpace, SpaceIconKey } from "@/types/knowledge";
import { cn } from "@/lib/utils";

export const spaceIconMap: Record<SpaceIconKey, LucideIcon> = {
  server: Server,
  users: Users,
  landmark: Landmark,
  factory: Factory,
  megaphone: Megaphone,
  scale: Scale,
  book: BookOpen,
  shield: Shield,
  code: Code2,
  briefcase: Briefcase,
};

export const spaceColorMap: Record<KSpace["color"], string> = {
  ink: "bg-[var(--color-ink-50)] text-[var(--color-ink-700)] dark:bg-[#1a283d] dark:text-[#93b4db]",
  gold: "bg-[var(--color-gold-50)] text-[var(--color-gold-700)] dark:bg-[#2b2214] dark:text-[#e6be73]",
  success:
    "bg-[var(--color-success-100)] text-[var(--color-success-500)] dark:bg-[#142a21] dark:text-[#63c399]",
  info: "bg-[var(--color-info-100)] text-[var(--color-info-500)] dark:bg-[#152439] dark:text-[#7db0e8]",
  warning:
    "bg-[var(--color-warning-100)] text-[var(--color-warning-500)] dark:bg-[#2d2313] dark:text-[#e4b35a]",
  danger:
    "bg-[var(--color-danger-100)] text-[var(--color-danger-500)] dark:bg-[#2f1817] dark:text-[#e3867f]",
};

export function SpaceIconBadge({
  icon,
  color,
  size = "md",
  className,
}: {
  icon: SpaceIconKey;
  color: KSpace["color"];
  size?: "sm" | "md" | "lg";
  className?: string;
}) {
  const Icon = spaceIconMap[icon] ?? BookOpen;
  const dims =
    size === "sm"
      ? "size-8 rounded-[var(--radius-sm)]"
      : size === "lg"
        ? "size-12 rounded-[var(--radius-md)]"
        : "size-10 rounded-[var(--radius-md)]";
  const iconSize = size === "sm" ? 15 : size === "lg" ? 22 : 18;

  return (
    <span
      className={cn(
        "flex shrink-0 items-center justify-center",
        dims,
        spaceColorMap[color],
        className
      )}
    >
      <Icon size={iconSize} strokeWidth={1.8} />
    </span>
  );
}
