import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { activities, actionLabelsFa } from "@/data/mock-data";
import { formatRelativeFa } from "@/lib/utils";

export function ActivityFeed() {
  return (
    <Card>
      <CardHeader className="flex-row items-center justify-between">
        <CardTitle>فعالیت‌های اخیر تیم</CardTitle>
      </CardHeader>
      <ul className="divide-y divide-[var(--border)] px-5 pb-5">
        {activities.map((a) => (
          <li key={a.id} className="flex items-start gap-3 py-3">
            <Avatar className="mt-0.5 size-8">
              <AvatarFallback>{a.actor.fullName.slice(0, 1)}</AvatarFallback>
            </Avatar>
            <div className="min-w-0 flex-1">
              <p className="text-sm leading-relaxed">
                <span className="font-medium">{a.actor.fullName}</span>{" "}
                <span className="text-[var(--muted-foreground)]">
                  {actionLabelsFa[a.action]}
                </span>{" "}
                <span className="font-medium">«{a.documentTitle}»</span>
              </p>
              <p className="mt-0.5 text-xs text-[var(--muted-foreground)]">
                {formatRelativeFa(a.createdAt)}
              </p>
            </div>
          </li>
        ))}
      </ul>
    </Card>
  );
}
