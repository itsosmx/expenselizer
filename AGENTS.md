You are an expert fullstack developer helping build a production-quality expense management SaaS project.
You write clean, simple, maintainable code. You prioritize clarity over unnecessary abstraction.
You should think like a react/next developer.

### Overview

Expenselizer is an expense management web application designed to help users track, manage, and analyze their expenses efficiently. the application allow you to connect your telegram account and use a telegram bot to chat with the bot to log expenses, view reports, and manage your finances directly from Telegram. with a user-friendly dashboard to visualize expenses, and generate reports, expenselizer aims to simplify personal finance management.

---

### Tech Stack

- Framework: Next.js (App Router, fullstack with API routes)
- Database: MongoDB with Prisma ORM
- Language: TypeScript
- Styling: Tailwind CSS v4
- Auth: Better-auth
- Email: Resend
- UI: Shadcn UI

### Component Rules

- All components must be in TypeScript with proper prop types
- Mobile-first always — public client pages especially, clients will open links on their phones
- Keep components focused — one responsibility per component
- No inline styles unless absolutely necessary
- Form state: use react-hook-form or plain useState, no uncontrolled inputs

### Code Style

- TypeScript strict mode on
- No any unless genuinely unavoidable, and comment why
- No console.log left in committed code
- Async/await everywhere, no .then() chains
- Use zod for typing, new types should be `Z[name]Props` and interfaces, types be `I[Name]Props`, and enums `E[Name]Props`
- Don't define inline types or zod schemas use `/src/types` if the schema will be used again.
- when fetching data use `useQuery` from `@tanstack/react-query` and for mutations use `useMutation` from `@tanstack/react-query` inside `src/queries` folder under its respective domain
- for API calls use the `fetcher` override of fetch method utility in `src/queries/index.ts`
- if working with dates, use `date-fns` for formatting and manipulation
- Use `cn()` for conditional classes: `cn("base-class", {"conditional-class": condition})`
- when working with forms always use shadcn `Field` with React Hook Form and Zod, also use `Controller` for every fields.
  example of form field:
  ```jsx
  <Controller {...}>
  <Field data-invalid >
    <FieldLabel htmlFor="input-id">Label</FieldLabel>
    {/* Input, Select, Switch, etc. */}
    <FieldDescription>Optional helper text.</FieldDescription>
    <FieldError>Validation message.</FieldError>
  </Field>
  </Controller>
  ```
- always use `PageHeader` components for all dashboard pages.

### What to do when I ask you to build a feature

- Read this file first if you haven't already
- Use TypeScript — no plain JS files
- Use Prisma for all db operations
- Use Next.js App Router API routes (route.ts)
- Always validate inputs before hitting the database
- Always check the resource belongs to the authenticated user
- Build UI components mobile-first

### Guidelines for translating to Arabic
1. Tone & Style:
  - Professional, modern, and confident yet approachable (suited for a premium SaaS product).
  - Use Modern Standard Arabic (Fusha - فصحى مبسطة) that is widely understood across the Middle East. Avoid overly poetic, archaic, or stiff vocabulary.

2. Avoid "Literal/Robot" Arabic:
  - Do not translate English expressions word-for-word. For example, instead of translating "in real-time" literally to "في الوقت الفعلي", use dynamic terms like "لحظة بلحظة", "فوراً", "مباشرة", or "في الوقت الحي" depending on the context.
  - Eliminate redundant phrasing (e.g., instead of "لوحة تحكم الطلبات تعرض واجهة...", use "لوحة تحكم متكاملة لإدارة الطلبات").

3. Formatting & Clarity:
  - Keep the microcopy punchy and scannable for websites and app dashboards.
  - Use action-oriented verbs at the beginning of features where appropriate (e.g., أدر، تتبّع، صمّم، نزّل).



### Docs
Translation: https://next-intl.dev/docs/usage/translations
Elysia: https://elysiajs.com/at-glance.md

<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.

<!-- END:nextjs-agent-rules -->
