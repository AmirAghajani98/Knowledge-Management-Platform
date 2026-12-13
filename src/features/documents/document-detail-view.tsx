"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Star,
  Share2,
  MoreHorizontal,
  MessageSquare,
  History,
  BookOpenCheck,
  Eye,
  Pencil,
  Save,
  X,
  Copy,
  Download,
  Archive,
  RotateCcw,
  Trash2,
  Languages,
  ListChecks,
  Check,
  Send,
  FileText,
  Plus,
} from "lucide-react";
import { Navbar } from "@/components/layout/navbar";
import { Breadcrumb } from "@/components/layout/breadcrumb";
import { PageTransition } from "@/components/layout/page-transition";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Card } from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { EmptyState } from "@/components/ui/empty-state";
import { DocumentStatusLabel } from "@/components/ui/status-indicator";
import { roleLabelsFa, statusLabelsFa } from "@/data/mock-data";
import {
  cn,
  formatAbsoluteFa,
  formatNumberFa,
  formatRelativeFa,
  getInitialsFa,
} from "@/lib/utils";
import { useKnowledgeStore } from "@/store/knowledge-store";
import type { DocumentStatus, KDocumentSection } from "@/types/knowledge";

export function DocumentDetailView({ docId }: { docId: string }) {
  const router = useRouter();
  const documents = useKnowledgeStore((s) => s.documents);
  const toggleFavorite = useKnowledgeStore((s) => s.toggleFavorite);
  const recordDocumentView = useKnowledgeStore((s) => s.recordDocumentView);
  const updateDocument = useKnowledgeStore((s) => s.updateDocument);
  const setDocumentStatus = useKnowledgeStore((s) => s.setDocumentStatus);
  const duplicateDocument = useKnowledgeStore((s) => s.duplicateDocument);
  const deleteDocument = useKnowledgeStore((s) => s.deleteDocument);
  const addComment = useKnowledgeStore((s) => s.addComment);
  const restoreVersion = useKnowledgeStore((s) => s.restoreVersion);
  const pushToast = useKnowledgeStore((s) => s.pushToast);
  const clientNowMs = useKnowledgeStore((s) => s.clientNowMs);

  const doc = documents.find((d) => d.id === docId);

  const [isEditing, setIsEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [commenting, setCommenting] = useState(false);
  const [editTitle, setEditTitle] = useState("");
  const [editExcerpt, setEditExcerpt] = useState("");
  const [editStatus, setEditStatus] = useState<DocumentStatus>("PUBLISHED");
  const [editTags, setEditTags] = useState("");
  const [editSections, setEditSections] = useState<KDocumentSection[]>([]);
  const [changeSummary, setChangeSummary] = useState("");

  const [shareOpen, setShareOpen] = useState(false);
  const [shareScope, setShareScope] = useState<"ORG" | "SPACE" | "LINK">("ORG");
  const [copiedLink, setCopiedLink] = useState(false);

  const [activeSidePanel, setActiveSidePanel] = useState<
    "versions" | "comments" | null
  >("comments");
  const [commentInput, setCommentInput] = useState("");
  const [digestTab, setDigestTab] = useState<"none" | "keypoints" | "english">(
    "none"
  );

  useEffect(() => {
    if (docId) {
      void recordDocumentView(docId);
    }
    // Only record once per docId mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [docId]);

  if (!doc) {
    return (
      <>
        <Navbar
          breadcrumb={
            <Breadcrumb
              items={[
                { label: "پایگاه دانش", href: "/knowledge-base" },
                { label: "سند ناموجود" },
              ]}
            />
          }
        />
        <PageTransition className="p-6">
          <EmptyState
            icon={<FileText size={22} />}
            title="سند مورد نظر یافت نشد"
            description="این سند ممکن است حذف شده باشد یا نشانی آن تغییر کرده باشد."
            action={
              <Button asChild size="sm">
                <Link href="/dashboard">بازگشت به داشبورد</Link>
              </Button>
            }
          />
        </PageTransition>
      </>
    );
  }

  const startEditing = () => {
    setEditTitle(doc.title);
    setEditExcerpt(doc.excerpt);
    setEditStatus(doc.status);
    setEditTags(doc.tags.join("، "));
    setEditSections(doc.sections.map((s) => ({ ...s })));
    setChangeSummary("");
    setIsEditing(true);
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (saving) return;
    const tags = editTags
      .split(/[،,]/)
      .map((t) => t.trim())
      .filter(Boolean);

    setSaving(true);
    const ok = await updateDocument(doc.id, {
      title: editTitle,
      excerpt: editExcerpt,
      status: editStatus,
      tags,
      sections: editSections,
      changeSummary,
    });
    setSaving(false);

    if (ok) {
      setIsEditing(false);
      pushToast({
        title: "تغییرات سند ذخیره شد",
        description: "نسخه جدید در تاریخچه نسخه‌ها ثبت گردید.",
        variant: "success",
      });
    }
  };

  const handleExportMarkdown = () => {
    const mdLines = [
      `# ${doc.title}`,
      "",
      `> ${doc.excerpt}`,
      "",
      `- فضای دانش: ${doc.spaceName}`,
      `- وضعیت: ${statusLabelsFa[doc.status]}`,
      `- نویسنده: ${doc.author.fullName}`,
      "",
      ...doc.sections.flatMap((sec) => [
        `## ${sec.heading}`,
        "",
        sec.body,
        ...(sec.bullets ? ["", ...sec.bullets.map((b) => `- ${b}`)] : []),
        "",
      ]),
    ].join("\n");

    const blob = new Blob([mdLines], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${doc.id}.md`;
    a.click();
    URL.revokeObjectURL(url);

    pushToast({
      title: "خروجی Markdown آماده شد",
      description: `فایل ${doc.id}.md دانلود گردید.`,
    });
  };

  const handleCopyShareLink = async () => {
    const url =
      typeof window !== "undefined"
        ? window.location.href
        : `https://kasra.arian-tech.ir/documents/${doc.id}`;
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      // Clipboard fallback in restricted iframe contexts
    }
    setCopiedLink(true);
    pushToast({ title: "نشانی سند در کلیپ‌بورد کپی شد", variant: "success" });
    window.setTimeout(() => setCopiedLink(false), 2000);
  };

  const handleCommentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentInput.trim() || commenting) return;
    setCommenting(true);
    const ok = await addComment(doc.id, commentInput);
    setCommenting(false);
    if (ok) {
      setCommentInput("");
      pushToast({ title: "دیدگاه شما ثبت شد", variant: "success" });
    }
  };

  const relatedDocs = documents
    .filter(
      (d) =>
        d.spaceId === doc.spaceId && d.id !== doc.id && d.status !== "ARCHIVED"
    )
    .slice(0, 4);

  return (
    <>
      <Navbar
        breadcrumb={
          <Breadcrumb
            items={[
              { label: "پایگاه دانش", href: "/knowledge-base" },
              { label: doc.spaceName, href: `/knowledge-base/${doc.spaceId}` },
              { label: doc.title },
            ]}
          />
        }
      />

      <PageTransition className="flex flex-col gap-6 p-4 sm:p-6 xl:flex-row">
        {/* Document Main Column */}
        <div className="min-w-0 flex-1 space-y-5">
          {/* Header */}
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div className="min-w-0">
              <div className="mb-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[var(--muted-foreground)]">
                <DocumentStatusLabel status={doc.status} />
                <span aria-hidden="true">·</span>
                <Link
                  href={`/knowledge-base/${doc.spaceId}`}
                  className="hover:text-[var(--foreground)] hover:underline"
                >
                  {doc.spaceName}
                </Link>
                <span aria-hidden="true">·</span>
                <span className="tabular-fa">
                  {formatNumberFa(doc.readTimeMin)} دقیقه مطالعه
                </span>
                {doc.tags.length > 0 && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="flex flex-wrap gap-2">
                      {doc.tags.map((t) => (
                        <span key={t}>#{t}</span>
                      ))}
                    </span>
                  </>
                )}
              </div>
              <h1 className="text-balance text-2xl font-bold leading-snug text-[var(--foreground)]">
                {doc.title}
              </h1>
            </div>

            {/* Action buttons */}
            <div className="flex shrink-0 flex-wrap items-center gap-2">
              <Button
                variant="outline"
                size="icon"
                onClick={async () => {
                  const wasFavorite = doc.isFavorite;
                  const ok = await toggleFavorite(doc.id);
                  if (ok) {
                    pushToast({
                      title: wasFavorite
                        ? "از علاقه‌مندی‌ها حذف شد"
                        : "به علاقه‌مندی‌ها اضافه شد",
                    });
                  }
                }}
                aria-label="افزودن به علاقه‌مندی‌ها"
              >
                <Star
                  size={16}
                  className={
                    doc.isFavorite
                      ? "fill-[var(--color-gold-400)] text-[var(--color-gold-400)]"
                      : ""
                  }
                />
              </Button>

              <Button
                variant="outline"
                size="icon"
                onClick={() => setShareOpen(true)}
                aria-label="اشتراک‌گذاری سند"
              >
                <Share2 size={16} />
              </Button>

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="outline"
                    size="icon"
                    aria-label="گزینه‌های بیشتر"
                  >
                    <MoreHorizontal size={16} />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-48">
                  <DropdownMenuItem
                    onSelect={async () => {
                      const copy = await duplicateDocument(doc.id);
                      if (copy) {
                        pushToast({
                          title: "نسخه کپی ایجاد شد",
                          variant: "success",
                        });
                        router.push(`/documents/${copy.id}`);
                      }
                    }}
                  >
                    <Copy size={14} />
                    کپی‌برداری از سند
                  </DropdownMenuItem>
                  <DropdownMenuItem onSelect={handleExportMarkdown}>
                    <Download size={14} />
                    دانلود خروجی Markdown
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  {doc.status !== "PUBLISHED" && (
                    <DropdownMenuItem
                      onSelect={async () => {
                        const ok = await setDocumentStatus(doc.id, "PUBLISHED");
                        if (ok) {
                          pushToast({
                            title: "سند منتشر شد",
                            variant: "success",
                          });
                        }
                      }}
                    >
                      <Check size={14} />
                      انتشار رسمی سند
                    </DropdownMenuItem>
                  )}
                  {doc.status !== "ARCHIVED" ? (
                    <DropdownMenuItem
                      onSelect={async () => {
                        const ok = await setDocumentStatus(doc.id, "ARCHIVED");
                        if (ok) {
                          pushToast({ title: "سند به بایگانی منتقل شد" });
                        }
                      }}
                    >
                      <Archive size={14} />
                      انتقال به بایگانی
                    </DropdownMenuItem>
                  ) : (
                    <DropdownMenuItem
                      onSelect={async () => {
                        const ok = await setDocumentStatus(doc.id, "PUBLISHED");
                        if (ok) {
                          pushToast({
                            title: "سند از بایگانی بازیابی شد",
                            variant: "success",
                          });
                        }
                      }}
                    >
                      <RotateCcw size={14} />
                      بازیابی از بایگانی
                    </DropdownMenuItem>
                  )}
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    onSelect={async () => {
                      const ok = await deleteDocument(doc.id);
                      if (ok) {
                        pushToast({
                          title: "سند حذف شد",
                          variant: "danger",
                        });
                        router.push(`/knowledge-base/${doc.spaceId}`);
                      }
                    }}
                    className="text-[var(--color-danger-500)]"
                  >
                    <Trash2 size={14} />
                    حذف دائم سند
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>

              {!isEditing ? (
                <Button onClick={startEditing} className="gap-1.5">
                  <Pencil size={14} />
                  ویرایش سند
                </Button>
              ) : (
                <Button
                  variant="outline"
                  onClick={() => setIsEditing(false)}
                  className="gap-1.5"
                >
                  <X size={14} />
                  انصراف
                </Button>
              )}
            </div>
          </div>

          {/* Document Body OR Inline Editor */}
          {isEditing ? (
            <Card className="p-6">
              <form onSubmit={handleSaveEdit} className="space-y-5">
                <div className="space-y-1.5">
                  <label className="text-sm font-medium">عنوان سند</label>
                  <Input
                    value={editTitle}
                    onChange={(e) => setEditTitle(e.target.value)}
                    required
                  />
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <label className="text-sm font-medium">وضعیت سند</label>
                    <select
                      value={editStatus}
                      onChange={(e) =>
                        setEditStatus(e.target.value as DocumentStatus)
                      }
                      className="flex h-10 w-full rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--card)] px-3 text-sm"
                    >
                      <option value="DRAFT">پیش‌نویس</option>
                      <option value="IN_REVIEW">در حال بازبینی</option>
                      <option value="PUBLISHED">منتشرشده</option>
                      <option value="ARCHIVED">بایگانی‌شده</option>
                    </select>
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-sm font-medium">
                      برچسب‌ها (با ویرگول)
                    </label>
                    <Input
                      value={editTags}
                      onChange={(e) => setEditTags(e.target.value)}
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-sm font-medium">چکیده سند</label>
                  <textarea
                    rows={2}
                    value={editExcerpt}
                    onChange={(e) => setEditExcerpt(e.target.value)}
                    className="w-full rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--card)] p-3 text-sm leading-7 focus-visible:border-[var(--ring)] focus-visible:outline-none"
                  />
                </div>

                <div className="space-y-4 border-t border-[var(--border)] pt-4">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-semibold">بخش‌های محتوایی</p>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="gap-1"
                      onClick={() =>
                        setEditSections((prev) => [
                          ...prev,
                          {
                            id: `sec-${Date.now()}`,
                            heading: `${formatNumberFa(prev.length + 1)}. بخش جدید`,
                            body: "",
                          },
                        ])
                      }
                    >
                      <Plus size={14} />
                      افزودن بخش
                    </Button>
                  </div>

                  {editSections.map((sec, idx) => (
                    <div
                      key={sec.id}
                      className="space-y-2 rounded-[var(--radius-md)] border border-[var(--border)] p-4"
                    >
                      <div className="flex items-center gap-2">
                        <Input
                          value={sec.heading}
                          onChange={(e) =>
                            setEditSections((prev) =>
                              prev.map((item, i) =>
                                i === idx
                                  ? { ...item, heading: e.target.value }
                                  : item
                              )
                            )
                          }
                          placeholder="عنوان بخش"
                        />
                        {editSections.length > 1 && (
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            onClick={() =>
                              setEditSections((prev) =>
                                prev.filter((_, i) => i !== idx)
                              )
                            }
                            aria-label="حذف بخش"
                          >
                            <Trash2 size={14} />
                          </Button>
                        )}
                      </div>
                      <textarea
                        rows={4}
                        value={sec.body}
                        onChange={(e) =>
                          setEditSections((prev) =>
                            prev.map((item, i) =>
                              i === idx ? { ...item, body: e.target.value } : item
                            )
                          )
                        }
                        placeholder="متن این بخش..."
                        className="w-full rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--card)] p-3 text-sm leading-7 focus-visible:border-[var(--ring)] focus-visible:outline-none"
                      />
                    </div>
                  ))}
                </div>

                <div className="space-y-1.5 border-t border-[var(--border)] pt-4">
                  <label className="text-sm font-medium">
                    توضیح تغییرات این نسخه (برای تاریخچه نسخه‌ها)
                  </label>
                  <Input
                    value={changeSummary}
                    onChange={(e) => setChangeSummary(e.target.value)}
                    placeholder="مثلاً: به‌روزرسانی بند الزامات امنیتی"
                  />
                </div>

                <div className="flex items-center justify-end gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setIsEditing(false)}
                    disabled={saving}
                  >
                    انصراف
                  </Button>
                  <Button type="submit" disabled={saving} className="gap-1.5">
                    <Save size={15} />
                    {saving ? "در حال ذخیره..." : "ذخیره نسخه جدید"}
                  </Button>
                </div>
              </form>
            </Card>
          ) : (
            <Card className="p-6 sm:p-8">
              <article className="max-w-none space-y-6 text-[15px] leading-8 text-[var(--foreground)]">
                <p className="border-b border-[var(--border)] pb-5 text-base leading-8 text-[var(--muted-foreground)]">
                  {doc.excerpt}
                </p>

                {doc.sections.map((section) => (
                  <section key={section.id} className="space-y-3">
                    <h2 className="text-lg font-bold text-[var(--foreground)]">
                      {section.heading}
                    </h2>
                    <p className="whitespace-pre-line">{section.body}</p>

                    {section.bullets && section.bullets.length > 0 && (
                      <ul className="list-disc space-y-1.5 pr-6 text-[var(--foreground)]/90">
                        {section.bullets.map((b, i) => (
                          <li key={i}>{b}</li>
                        ))}
                      </ul>
                    )}

                    {section.callout && (
                      <div className="rounded-[var(--radius-md)] border border-[var(--color-info-100)] bg-[var(--color-info-100)]/70 p-4 text-sm text-[var(--color-info-500)] dark:border-[#243955] dark:bg-[#142235] dark:text-[#96c0ef]">
                        {section.callout}
                      </div>
                    )}
                  </section>
                ))}
              </article>
            </Card>
          )}

          {/* Executive Digest & Translation Helper */}
          <Card className="border-[var(--color-gold-200)] bg-[var(--color-gold-50)]/70 p-4 dark:border-[#3c301c] dark:bg-[#1c1710]">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <div className="flex size-9 shrink-0 items-center justify-center rounded-[var(--radius-sm)] bg-[var(--color-gold-400)] text-white">
                <BookOpenCheck size={17} />
              </div>
              <div className="flex-1">
                <p className="text-sm font-semibold text-[var(--foreground)]">
                  چکیده اجرایی و ترجمه سریع سند
                </p>
                <p className="text-xs text-[var(--muted-foreground)]">
                  مشاهده نکات کلیدی استخراج‌شده یا خلاصه انگلیسی این مستند
                </p>
              </div>
              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  variant={digestTab === "keypoints" ? "primary" : "outline"}
                  size="sm"
                  className="gap-1.5"
                  onClick={() =>
                    setDigestTab(digestTab === "keypoints" ? "none" : "keypoints")
                  }
                >
                  <ListChecks size={14} />
                  نکات کلیدی
                </Button>
                <Button
                  type="button"
                  variant={digestTab === "english" ? "primary" : "outline"}
                  size="sm"
                  className="gap-1.5"
                  onClick={() =>
                    setDigestTab(digestTab === "english" ? "none" : "english")
                  }
                >
                  <Languages size={14} />
                  چکیده انگلیسی
                </Button>
              </div>
            </div>

            {digestTab === "keypoints" && (
              <div className="mt-4 border-t border-[var(--color-gold-200)]/70 pt-3.5 dark:border-[#3c301c]">
                <ul className="list-disc space-y-1.5 pr-5 text-sm leading-7 text-[var(--foreground)]">
                  {doc.keyPoints.map((kp, i) => (
                    <li key={i}>{kp}</li>
                  ))}
                </ul>
              </div>
            )}

            {digestTab === "english" && (
              <div
                dir="ltr"
                className="mt-4 border-t border-[var(--color-gold-200)]/70 pt-3.5 text-left text-sm leading-7 text-[var(--foreground)] dark:border-[#3c301c]"
              >
                {doc.englishSummary}
              </div>
            )}
          </Card>
        </div>

        {/* Metadata & Collaboration Sidebar */}
        <aside className="w-full shrink-0 space-y-4 xl:w-80">
          {/* Document Metadata */}
          <Card className="p-4">
            <p className="mb-3 text-xs font-semibold text-[var(--muted-foreground)]">
              شناسنامه سند
            </p>
            <div className="space-y-3 text-sm">
              <div className="flex items-center gap-2.5 pb-1">
                <Avatar className="size-8">
                  <AvatarFallback className="text-[11px]">
                    {getInitialsFa(doc.author.fullName)}
                  </AvatarFallback>
                </Avatar>
                <div className="min-w-0">
                  <p className="truncate font-medium">{doc.author.fullName}</p>
                  <p className="truncate text-xs text-[var(--muted-foreground)]">
                    {roleLabelsFa[doc.author.role]} · نویسنده
                  </p>
                </div>
              </div>
              <MetaRow
                label="آخرین ویرایش"
                value={formatRelativeFa(doc.updatedAt, clientNowMs)}
              />
              <MetaRow
                label="تاریخ سند"
                value={formatAbsoluteFa(doc.updatedAt)}
              />
              <MetaRow label="فضای دانش" value={doc.spaceName} />
              <MetaRow
                label="تعداد بازدید"
                value={
                  <span className="inline-flex items-center gap-1 tabular-fa">
                    <Eye size={13} /> {formatNumberFa(doc.viewCount)}
                  </span>
                }
              />
            </div>
          </Card>

          {/* Interactive Version History */}
          <Card className="overflow-hidden">
            <button
              type="button"
              onClick={() =>
                setActiveSidePanel(
                  activeSidePanel === "versions" ? null : "versions"
                )
              }
              className="flex w-full items-center justify-between p-4 text-sm font-medium transition-colors hover:bg-[var(--muted)]/60"
            >
              <span className="flex items-center gap-2">
                <History size={15} className="text-[var(--primary)]" />
                تاریخچه نسخه‌ها
              </span>
              <span className="text-xs tabular-fa text-[var(--muted-foreground)]">
                {formatNumberFa(doc.versions.length)} نسخه
              </span>
            </button>

            {activeSidePanel === "versions" && (
              <div className="divide-y divide-[var(--border)] border-t border-[var(--border)] px-4 pb-3">
                {doc.versions.map((ver, idx) => (
                  <div key={ver.id} className="py-3 text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-[var(--foreground)]">
                        {ver.version}
                      </span>
                      <span className="text-[var(--muted-foreground)]">
                        {formatRelativeFa(ver.createdAt, clientNowMs)}
                      </span>
                    </div>
                    <p className="mt-1 leading-relaxed text-[var(--muted-foreground)]">
                      {ver.summary}
                    </p>
                    <div className="mt-2 flex items-center justify-between">
                      <span className="text-[11px] text-[var(--muted-foreground)]">
                        {ver.author.fullName}
                      </span>
                      {idx > 0 && (
                        <button
                          type="button"
                          onClick={async () => {
                            const ok = await restoreVersion(doc.id, ver.id);
                            if (ok) {
                              pushToast({
                                title: `${ver.version} بازیابی شد`,
                                variant: "success",
                              });
                            }
                          }}
                          className="font-medium text-[var(--primary)] hover:underline"
                        >
                          بازیابی نسخه
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>

          {/* Interactive Comments Thread */}
          <Card className="overflow-hidden">
            <button
              type="button"
              onClick={() =>
                setActiveSidePanel(
                  activeSidePanel === "comments" ? null : "comments"
                )
              }
              className="flex w-full items-center justify-between p-4 text-sm font-medium transition-colors hover:bg-[var(--muted)]/60"
            >
              <span className="flex items-center gap-2">
                <MessageSquare size={15} className="text-[var(--primary)]" />
                نظرات و گفت‌وگو
              </span>
              <span className="text-xs tabular-fa text-[var(--muted-foreground)]">
                {formatNumberFa(doc.comments.length)} نظر
              </span>
            </button>

            {activeSidePanel === "comments" && (
              <div className="space-y-3 border-t border-[var(--border)] p-4">
                <form onSubmit={handleCommentSubmit} className="space-y-2">
                  <textarea
                    rows={2}
                    value={commentInput}
                    onChange={(e) => setCommentInput(e.target.value)}
                    placeholder="دیدگاه یا پیشنهاد اصلاحی خود را بنویسید..."
                    className="w-full rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--background)] p-2.5 text-xs leading-6 text-[var(--foreground)] placeholder:text-[var(--muted-foreground)] focus-visible:border-[var(--ring)] focus-visible:outline-none"
                  />
                  <div className="flex justify-end">
                    <Button
                      type="submit"
                      size="sm"
                      disabled={!commentInput.trim() || commenting}
                      className="gap-1.5"
                    >
                      <Send size={13} />
                      {commenting ? "در حال ارسال..." : "ثبت دیدگاه"}
                    </Button>
                  </div>
                </form>

                {doc.comments.length === 0 ? (
                  <p className="py-3 text-center text-xs text-[var(--muted-foreground)]">
                    هنوز نظری روی این سند ثبت نشده است.
                  </p>
                ) : (
                  <div className="divide-y divide-[var(--border)]">
                    {doc.comments.map((c) => (
                      <div key={c.id} className="py-3 first:pt-1">
                        <div className="flex items-center justify-between gap-2 text-xs">
                          <span className="font-semibold text-[var(--foreground)]">
                            {c.author.fullName}
                          </span>
                          <span className="text-[11px] text-[var(--muted-foreground)]">
                            {formatRelativeFa(c.createdAt, clientNowMs)}
                          </span>
                        </div>
                        <p className="mt-1.5 text-xs leading-6 text-[var(--muted-foreground)]">
                          {c.content}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </Card>

          {/* Related Docs */}
          {relatedDocs.length > 0 && (
            <Card className="p-4">
              <p className="mb-3 text-xs font-semibold text-[var(--muted-foreground)]">
                اسناد مرتبط در {doc.spaceName}
              </p>
              <ul className="space-y-2.5">
                {relatedDocs.map((d) => (
                  <li key={d.id}>
                    <Link
                      href={`/documents/${d.id}`}
                      className="block truncate text-sm font-medium text-[var(--primary)] hover:underline"
                    >
                      {d.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </Card>
          )}
        </aside>
      </PageTransition>

      {/* Share Dialog */}
      <Dialog open={shareOpen} onOpenChange={setShareOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>اشتراک‌گذاری سند</DialogTitle>
            <DialogDescription>
              سطح دسترسی اعضای سازمان به «{doc.title}» را تعیین کنید.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div className="space-y-2">
              {(
                [
                  {
                    key: "ORG",
                    title: "تمام اعضای سازمان",
                    desc: "همه کارکنان شرکت فناوری آریان امکان مطالعه دارند",
                  },
                  {
                    key: "SPACE",
                    title: `فقط اعضای فضای ${doc.spaceName}`,
                    desc: "دسترسی محدود به اعضای واحد سازمانی مربوطه",
                  },
                  {
                    key: "LINK",
                    title: "افراد دارای لینک مستقیم",
                    desc: "فقط کاربرانی که نشانی سند را دریافت کرده‌اند",
                  },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.key}
                  type="button"
                  onClick={() => setShareScope(opt.key)}
                  className={cn(
                    "w-full rounded-[var(--radius-md)] border p-3 text-right transition-colors",
                    shareScope === opt.key
                      ? "border-[var(--primary)] bg-[var(--color-ink-50)]/60 dark:bg-[#1a283d]/60"
                      : "border-[var(--border)] hover:bg-[var(--muted)]"
                  )}
                >
                  <p className="text-sm font-semibold">{opt.title}</p>
                  <p className="mt-0.5 text-xs text-[var(--muted-foreground)]">
                    {opt.desc}
                  </p>
                </button>
              ))}
            </div>

            <div className="flex items-center justify-end gap-2 pt-1">
              <Button variant="outline" onClick={() => setShareOpen(false)}>
                بستن
              </Button>
              <Button onClick={handleCopyShareLink} className="gap-1.5">
                {copiedLink ? <Check size={15} /> : <Copy size={15} />}
                {copiedLink ? "کپی شد" : "کپی نشانی سند"}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}

function MetaRow({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <span className="text-[var(--muted-foreground)]">{label}</span>
      <span className="font-medium text-[var(--foreground)]">{value}</span>
    </div>
  );
}
