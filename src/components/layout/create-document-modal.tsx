"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useKnowledgeStore } from "@/store/knowledge-store";
import type { DocumentStatus } from "@/types/knowledge";

export function CreateDocumentModal() {
  const router = useRouter();
  const open = useKnowledgeStore((s) => s.createDocOpen);
  const defaultSpaceId = useKnowledgeStore((s) => s.createDocDefaultSpaceId);
  const close = useKnowledgeStore((s) => s.closeCreateDocModal);
  const spaces = useKnowledgeStore((s) => s.spaces);
  const createDocument = useKnowledgeStore((s) => s.createDocument);
  const pushToast = useKnowledgeStore((s) => s.pushToast);

  const [title, setTitle] = useState("");
  const [spaceId, setSpaceId] = useState(spaces[0]?.id ?? "sp1");
  const [status, setStatus] = useState<DocumentStatus>("DRAFT");
  const [tagsRaw, setTagsRaw] = useState("");
  const [excerpt, setExcerpt] = useState("");
  const [body, setBody] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (open) {
      setSpaceId(defaultSpaceId ?? spaces[0]?.id ?? "sp1");
      setTitle("");
      setStatus("DRAFT");
      setTagsRaw("");
      setExcerpt("");
      setBody("");
      setError("");
      setSaving(false);
    }
  }, [open, defaultSpaceId, spaces]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (title.trim().length < 3) {
      setError("عنوان سند باید حداقل ۳ کاراکتر باشد.");
      return;
    }

    const tags = tagsRaw
      .split(/[،,]/)
      .map((t) => t.trim())
      .filter(Boolean);

    setSaving(true);
    try {
      const created = await createDocument({
        title,
        excerpt,
        spaceId,
        status,
        tags,
        body,
      });
      if (!created) return;

      pushToast({
        title: "سند جدید در سرور ذخیره شد",
        description: `«${created.title}» در فضای ${created.spaceName} ثبت گردید.`,
        variant: "success",
      });

      close();
      router.push(`/documents/${created.id}`);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(v) => (!v ? close() : undefined)}>
      <DialogContent className="max-w-xl">
        <DialogHeader>
          <DialogTitle>ایجاد سند جدید</DialogTitle>
          <DialogDescription>
            اطلاعات پایه و محتوای اولیه سند را وارد کنید؛ سند مستقیماً در سرور ذخیره می‌شود.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label htmlFor="new-doc-title" className="text-sm font-medium">
              عنوان سند
            </label>
            <Input
              id="new-doc-title"
              placeholder="مثلاً: راهنمای استقرار سرویس‌های جدید"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (error) setError("");
              }}
              autoFocus
            />
            {error && (
              <p className="text-xs text-[var(--color-danger-500)]">{error}</p>
            )}
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label htmlFor="new-doc-space" className="text-sm font-medium">
                فضای دانش
              </label>
              <select
                id="new-doc-space"
                value={spaceId}
                onChange={(e) => setSpaceId(e.target.value)}
                className="flex h-10 w-full rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--card)] px-3 text-sm text-[var(--foreground)] focus-visible:border-[var(--ring)] focus-visible:outline-none"
              >
                {spaces.map((sp) => (
                  <option key={sp.id} value={sp.id}>
                    {sp.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="new-doc-status" className="text-sm font-medium">
                وضعیت اولیه
              </label>
              <select
                id="new-doc-status"
                value={status}
                onChange={(e) => setStatus(e.target.value as DocumentStatus)}
                className="flex h-10 w-full rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--card)] px-3 text-sm text-[var(--foreground)] focus-visible:border-[var(--ring)] focus-visible:outline-none"
              >
                <option value="DRAFT">پیش‌نویس</option>
                <option value="IN_REVIEW">ارسال برای بازبینی</option>
                <option value="PUBLISHED">انتشار فوری</option>
              </select>
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="new-doc-excerpt" className="text-sm font-medium">
              چکیده کوتاه
            </label>
            <Input
              id="new-doc-excerpt"
              placeholder="یک یا دو جمله درباره هدف و کاربرد این سند..."
              value={excerpt}
              onChange={(e) => setExcerpt(e.target.value)}
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="new-doc-tags" className="text-sm font-medium">
              برچسب‌ها (جدا شده با ویرگول)
            </label>
            <Input
              id="new-doc-tags"
              placeholder="امنیت، زیرساخت، راهنما"
              value={tagsRaw}
              onChange={(e) => setTagsRaw(e.target.value)}
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="new-doc-body" className="text-sm font-medium">
              متن اصلی سند
            </label>
            <textarea
              id="new-doc-body"
              rows={4}
              placeholder="شرح کامل رویه یا مستند را اینجا بنویسید. هر پاراگراف جدید با یک خط خالی به بخش جداگانه تبدیل می‌شود..."
              value={body}
              onChange={(e) => setBody(e.target.value)}
              className="w-full rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--card)] p-3 text-sm leading-7 text-[var(--foreground)] placeholder:text-[var(--muted-foreground)] focus-visible:border-[var(--ring)] focus-visible:outline-none"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={close}
              disabled={saving}
            >
              انصراف
            </Button>
            <Button type="submit" loading={saving}>
              ذخیره و ایجاد سند
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
