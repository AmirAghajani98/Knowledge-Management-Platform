# کسرا دانش — Kasra Knowledge

پلتفرم مدیریت دانش سازمانی (Enterprise KMS) — **Phase 1 foundation**.

این مخزن یک اسکلت واقعی و قابل اجراست، نه یک نمای ظاهری. `npm install && npm run build` روی این
پروژه بدون خطا اجرا می‌شود و همه صفحات (شامل مسیرهای پویا برای ۶ فضای دانش و ۸ سند) به‌صورت استاتیک
تولید می‌گردند.

---

## چرا "Phase 1" و نه "کامل"؟

بریف اولیه یک KMS سازمانی کامل با ده‌ها ماژول (احراز هویت، RBAC، ادیتور همکاری real-time، جست‌وجوی
معنایی، گردش کار تأیید، تحلیل و گزارش، چندزبانگی و…) روی یک بک‌اند GraphQL/Postgres/Redis واقعی
درخواست کرده. این حجم کار معادل چند ماه کار یک تیم مهندسی است، نه یک پاسخ. به‌جای شبیه‌سازی سطحی
همه ماژول‌ها، این تحویل روی **پایه معماری صحیح + چند صفحه کاملاً واقعی و قابل توسعه** تمرکز کرده تا
مبنای درستی برای ادامه کار باشد.

## چه چیزی واقعاً ساخته شده

- معماری Feature-based کامل مطابق بریف (`app/`, `components/`, `features/`, `lib/`, `types/`, `data/`)
- Design tokens اختصاصی (نه پیش‌فرض Tailwind) — پالت "دفتر ثبت آرشیوی": آبی ایندیگو + طلایی گرم
- Design system: Button، Card، Badge، Avatar، Input، Tabs، Tooltip، Dropdown Menu، Skeleton، Empty State
- چیدمان کامل RTL فارسی با فونت Vazirmatn، دارک‌مود (CSS variables)، فوکوس کیبورد، `prefers-reduced-motion`
- صفحات کاملاً واقعی با محتوای فارسی معتبر (نه Lorem Ipsum):
  - `/login` — صفحه ورود دو ستونه
  - `/dashboard` — آمار، اسناد اخیر، فضاهای دانش، فید فعالیت
  - `/knowledge-base` — فهرست فضاهای دانش
  - `/knowledge-base/[spaceId]` — جزئیات فضا با تب‌ها (همه / منتشرشده / پیش‌نویس) و Empty State
  - `/documents/[docId]` — نمایش سند با متادیتا، تاریخچه نسخه، دستیار AI (UI-only)
- تایپ‌اسکریپت strict، بدون `any`، Server Components به‌صورت پیش‌فرض (فقط Sidebar/Navbar/Dropdown که
  به تعامل مرورگر نیاز دارند `"use client"` هستند)

## چه چیزی عمداً ساخته **نشده** (و چرا)

این پروژه یک بک‌اند GraphQL/Postgres/Redis واقعی ندارد — همه داده‌ها در `src/data/mock-data.ts`
هستند. دلیل: بدون یک schema دیتابیس واقعی، تصمیم‌گیری در مورد resolverها، auth، و caching صرفاً
حدس زدن است. مسیر درست، طراحی schema به‌عنوان یک گام جداگانه و آگاهانه است (رئوس آن در پایین آمده).

به همین ترتیب، Tiptap Editor واقعی، احراز هویت واقعی (NextAuth/session)، Apollo Client + GraphQL
API، و WebSocket برای Real-time Collaboration پیاده‌سازی نشده‌اند — این‌ها هرکدام تصمیمات معماری
مستقلی نیاز دارند که باید جداگانه و آگاهانه گرفته شوند.

---

## معماری اطلاعات (IA)

```
داشبورد
پایگاه دانش
 ├─ فضای دانش (بر اساس واحد سازمانی)
 │   ├─ دسته‌بندی / پوشه
 │   │   └─ سند (پیش‌نویس → بازبینی → انتشار → بایگانی)
 │   └─ قالب‌ها
 ├─ برچسب‌ها (Cross-cutting)
 ├─ علاقه‌مندی‌ها
 ├─ اخیر مشاهده‌شده
 └─ بایگانی
کاربران و تیم‌ها (نقش‌ها: Owner/Admin/Manager/Editor/Reviewer/Viewer/Guest)
تحلیل و گزارش
تنظیمات
```

## پیشنهاد اولیه GraphQL Schema (برای فاز بعد)

```graphql
type Document {
  id: ID!
  title: String!
  content: JSON!          # Tiptap JSON document
  status: DocumentStatus!
  space: Space!
  author: User!
  tags: [Tag!]!
  versions: [DocumentVersion!]!
  comments: [Comment!]!
  viewCount: Int!
  createdAt: DateTime!
  updatedAt: DateTime!
}

type Space {
  id: ID!
  name: String!
  description: String
  department: Department!
  documents: [Document!]!
  members: [User!]!
}

type User {
  id: ID!
  fullName: String!
  email: String!
  role: UserRole!
  department: Department!
}

enum DocumentStatus { DRAFT IN_REVIEW PUBLISHED ARCHIVED }
enum UserRole { OWNER ADMIN MANAGER EDITOR REVIEWER VIEWER GUEST }

type Query {
  documents(spaceId: ID, status: DocumentStatus, search: String): [Document!]!
  document(id: ID!): Document
  spaces: [Space!]!
  space(id: ID!): Space
  me: User
}

type Mutation {
  createDocument(input: CreateDocumentInput!): Document!
  updateDocument(id: ID!, input: UpdateDocumentInput!): Document!
  publishDocument(id: ID!): Document!
  archiveDocument(id: ID!): Document!
}
```

## نقشه راه فازهای بعدی

1. **دیتابیس و API واقعی** — schema PostgreSQL، GraphQL resolvers، Redis برای cache و session
2. **احراز هویت و RBAC** — NextAuth یا Auth.js، middleware محافظت از مسیرها، اعمال نقش در UI
3. **ادیتور Tiptap واقعی** — Slash commands، جداول، تصاویر، Autosave، Draft/Publish workflow
4. **جست‌وجوی سراسری** — Command Palette فعال (⌘K) با جست‌وجوی full-text و فیلترهای پیشرفته
5. **همکاری هم‌زمان** — Yjs/Hocuspocus برای ویرایش هم‌زمان چند کاربر
6. **کاربران و تیم‌ها، تنظیمات، تحلیل و گزارش (Recharts با داده واقعی)**
7. **AI Features واقعی** — اتصال به یک LLM برای خلاصه‌سازی، ترجمه، تولید SOP/FAQ

---

## اجرای پروژه

```bash
npm install
npm run dev      # اجرای محیط توسعه روی http://localhost:3000
npm run build    # ساخت نسخه Production (تست شده، بدون خطا)
```

## ساختار پوشه‌ها

```
src/
  app/                    # مسیرها (App Router)
    (auth)/login/
    (dashboard)/dashboard|knowledge-base|documents/
  components/
    ui/                   # Design system (Button, Card, Badge, ...)
    layout/               # Sidebar, Navbar, Breadcrumb
  features/
    dashboard/            # StatCard, ActivityFeed
    documents/            # DocumentCard, DocumentRow
    knowledge-base/       # (برای فاز بعد)
  data/mock-data.ts        # داده نمونه فارسی واقعی
  types/knowledge.ts       # تایپ‌های دامنه
  lib/utils.ts              # cn(), فرمت اعداد/تاریخ فارسی
```
