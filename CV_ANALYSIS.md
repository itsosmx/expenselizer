# Expenselizer — CV Analysis Report

## 1. Project Summary

Expenselizer is a multi-channel expense management SaaS platform that enables users to track, categorize, and analyze personal finances through both a responsive web dashboard and an AI-powered Telegram bot, with subscription-based feature gating and bilingual support.

---

## 2. Professional CV Description

Architected and developed a fullstack expense management SaaS from the ground up, delivering a dual-interface platform that serves users through both a responsive web dashboard and an intelligent Telegram bot. Engineered a composable API architecture by mounting the Elysia framework inside Next.js App Router handlers, enabling type-safe route composition with declarative middleware macros for authentication and input validation.

Designed and implemented a secure multi-tenant data layer using Prisma and MongoDB, enforcing resource ownership on every endpoint while supporting cascade deletion for data integrity. Built a comprehensive authentication and authorization system supporting email/password and Google OAuth, with custom database hooks that orchestrate user lifecycle events including welcome emails, contact provisioning, and default category initialization.

Integrated a stateful Telegram bot conversation engine that persists message staging in the database, enabling multi-step expense entry flows with inline keyboard interactions. Implemented AI-powered expense parsing using OpenAI's structured output capabilities to extract amounts, descriptions, and categories from natural language messages.

Developed a tiered subscription system with Dodo Payments integration, enforcing feature limits at the API layer including expense caps, category limits, and analytics access. Engineered real-time analytics with period-over-period comparisons, category trend analysis, and daily spending visualization using aggregated database queries with date-range indexing.

Delivered bilingual user experiences (English/Arabic) across both web and Telegram interfaces, with locale-aware content rendering, RTL support, and localized message templates. Implemented marketing attribution through TikTok Conversion API integration for subscription event tracking.

---

## 3. Resume Bullet Points

- **Architected** a hybrid API layer by mounting the Elysia framework inside Next.js App Router handlers, enabling type-safe composable routes with declarative auth macros and automatic request/response validation.
- **Designed** a stateful Telegram bot conversation engine using database-staged message flows, supporting multi-step expense entry with inline keyboard interactions, callback handling, and message editing.
- **Implemented** a secure multi-tenant authentication system with Better-auth, supporting email/password and Google OAuth, custom database lifecycle hooks, session tracking with IP/user-agent metadata, and role-based access control.
- **Developed** an AI-powered expense parsing service using OpenAI's structured output with Zod response formatting, enabling natural language expense extraction from Telegram messages with automatic categorization.
- **Engineered** a tiered subscription and feature-gating system integrated with Dodo Payments webhooks, enforcing plan limits at the API layer for expense counts, category quotas, and analytics access.
- **Built** a comprehensive analytics engine with period-over-period comparisons, category trend analysis, daily spending aggregation, and net balance calculations using optimized MongoDB queries with date-range filtering.
- **Integrated** marketing attribution pipeline through TikTok Conversion API with SHA-256 hashed user identifiers, enabling subscription event tracking for performance marketing campaigns.
- **Delivered** bilingual platform support (English/Arabic) with locale-aware database queries, localized Telegram message templates, RTL layout considerations, and automatic user locale detection.
- **Optimized** data fetching patterns using TanStack React Query with stale-time caching, infinite scroll pagination for transaction lists, and optimistic cache invalidation on mutations.
- **Automated** user onboarding workflows including welcome email delivery via Resend, default category provisioning, contact list synchronization, and step-based onboarding state tracking.

---

## 4. Technical Highlights

### Architecture
- **Hybrid Framework Architecture**: Mounts Elysia inside Next.js App Router API handlers (`src/app/api/[[...slugs]]/route.ts`), creating a composable route system where Elysia sub-routers are combined via `.use()` and auth handlers are mounted via `.mount()`.
- **Macro-Based Middleware**: Implements a custom `auth` macro on Elysia routes that resolves the session from request headers and injects the authenticated user into the route context, returning 401 automatically for unauthenticated requests.
- **Parallel Routes Pattern**: Uses Next.js parallel routes (`@newExpenseModal`, `@sidebar`) to implement modal overlays and persistent sidebars without route changes.
- **Multi-Tenant Design**: Every database query includes `userId` filtering, and all mutations verify resource ownership before executing updates or deletes.

### Frontend
- **Component Architecture**: Uses Shadcn UI component primitives with Tailwind CSS v4, building reusable block components (`PageHeader`, `PricingCards`, `OnboardingWizard`) that follow mobile-first responsive design.
- **Form Management**: Implements all forms using React Hook Form with Zod validation and Controller-based field management, ensuring type-safe form state.
- **Data Fetching Strategy**: Uses TanStack React Query with custom `fetcher` utility, implementing stale-time caching (5 minutes), infinite scroll pagination for transactions, and automatic cache invalidation on mutations.
- **Internationalization**: Full i18n support with `next-intl`, including locale-aware routing, message dictionaries, and RTL layout support for Arabic.
- **State Management**: React Query serves as the primary server state manager; local UI state uses React hooks with proper loading and error boundaries.

### Backend
- **Type-Safe API Routes**: Elysia routes use TypeBox schemas for query params, body, and route parameters, providing runtime validation and TypeScript inference.
- **Route Composition**: Expense, user, subscription, contact, and webhook routes are defined as separate Elysia instances and composed into the main API router.
- **Custom Auth Macro**: Declarative authentication middleware that extracts the session from Better-auth and injects it into the Elysia context, applied per-route via `{ auth: true }` metadata.
- **Expense Analytics Engine**: Complex aggregation pipeline computing period-over-period changes, category distributions, daily spending trends, and top categories using efficient Map-based data reduction.
- **Feature Gating**: Subscription plan enforcement happens at the API layer, checking product IDs against plan configurations before allowing expense creation.

### Database
- **Document-Oriented Modeling**: MongoDB with Prisma ORM, using proper ObjectId references and relations with cascade deletion (`onDelete: Cascade`).
- **Indexing Strategy**: Strategic indexes on `userId`, `telegramChatId`, `telegramUsername`, `category.name`, `messageId`, and `token` fields for query performance.
- **Connection Pattern**: Abstracts provider connections (Telegram, future OAuth providers) into a polymorphic `Connection` model, enabling multi-provider account linking.
- **Stateful Message Staging**: `TelegramMessage` model persists conversation state (`initial`, `awaiting_entries_type`, `awaiting_category`) with serialized entities, enabling resilient multi-step bot flows.
- **Binary Target Configuration**: Prisma client configured with `binaryTargets = ["native", "rhel-openssl-3.0.x"]` for serverless deployment compatibility.

### Authentication & Security
- **Multi-Provider Auth**: Better-auth with email/password and Google OAuth, supporting account linking and session management.
- **Database Lifecycle Hooks**: Custom `before` and `after` hooks on user creation generate verification tokens, initialize default categories, send welcome emails, and sync contacts to Resend.
- **Session Security**: Sessions track IP address and user agent for security auditing; tokens are unique and have expiration dates.
- **Cookie Configuration**: Custom cookie prefix and trusted origins enforcement to prevent CSRF attacks.
- **Resource Authorization**: Every mutating endpoint verifies the resource belongs to the authenticated user before executing database operations.
- **Role-Based Access**: `isAdmin` flag on User model for administrative capabilities.
- **Sensitive Data Hashing**: TikTok conversion events use SHA-256 hashing for user identifiers and email addresses before external transmission.

### Infrastructure
- **Serverless-Ready**: Next.js build output compatible with serverless deployment; Prisma binary targets configured for RHEL environments.
- **Webhook Endpoints**: Dedicated webhook route handling Telegram bot updates and Dodo Payments subscription events.
- **Environment-Based Configuration**: Product IDs switch between development and production environments for payment testing.
- **Local Development Tunnel**: ngrok integration for local Telegram webhook development and testing.

### DevOps
- **Build Pipeline**: `prisma generate` runs during postinstall and build steps to ensure generated client is always up-to-date.
- **Database Seeding**: Custom seed scripts for populating test expense data in multiple languages.
- **TypeScript Strict Mode**: Enforced strict type checking with explicit interfaces and types (`I` prefix) and Zod schemas (`Z` prefix).

### Integrations
- **Telegram Bot API**: Webhook-based bot with message sending, callback answering, inline keyboard rendering, and message editing capabilities.
- **OpenAI API**: Structured output parsing with Zod response formatting for expense extraction from natural language.
- **Dodo Payments**: Subscription billing with customer portal, webhook handling for payment success and subscription updates, and automatic user record synchronization.
- **Resend**: Transactional email delivery for welcome emails and contact list management.
- **TikTok Business API**: Server-side conversion tracking for subscription events with hashed user data.

### Performance
- **Query Optimization**: Uses `Promise.all()` for parallel database queries (e.g., fetching expenses and count simultaneously for pagination).
- **Caching Strategy**: React Query stale-time configuration (5 minutes) reduces redundant API calls for dashboard analytics.
- **Pagination**: Infinite scroll implementation with offset-based pagination for transaction lists, reducing initial payload size.
- **Date Range Indexing**: Expense queries filter by `createdAt` with `gte`/`lte` bounds, leveraging MongoDB's efficient date indexing.
- **Aggregation Efficiency**: Analytics endpoints use in-memory Map-based aggregation instead of multiple database round-trips for category and daily spending calculations.

### Scalability
- **Stateless API Design**: Elysia routes are stateless; conversation state is persisted in MongoDB rather than memory, enabling horizontal scaling.
- **Composable Route Architecture**: New features can be added as standalone Elysia routers without modifying existing route definitions.
- **Database Connection Pooling**: Prisma client singleton pattern ensures efficient connection reuse across serverless invocations.
- **Feature Flagging**: Subscription-based feature gating allows gradual rollout of premium features without code changes.

---

## 5. Technology Stack

### Frontend
- Next.js 16 (App Router)
- React 19
- TypeScript 5
- Tailwind CSS v4
- Shadcn UI
- Radix UI primitives
- Recharts (data visualization)
- React Hook Form
- TanStack React Query
- next-intl (i18n)
- next-themes (dark mode)
- Vaul (modals)
- Embla Carousel
- Lucide React (icons)

### Backend
- Next.js API Routes
- Elysia (API framework)
- TypeBox (runtime validation)
- Better-auth (authentication)

### Database
- MongoDB
- Prisma ORM

### Authentication
- Better-auth
- Google OAuth 2.0
- Custom session management

### Payments
- Dodo Payments
- @dodopayments/better-auth plugin

### AI / NLP
- OpenAI API
- Zod structured output parsing

### Messaging
- Telegram Bot API

### Email
- Resend
- Nodemailer

### Marketing / Analytics
- TikTok Business API (Conversion API)
- TikTok Pixel (client-side)

### Development Tools
- TypeScript
- ESLint
- tsx (TypeScript execution)
- ngrok (local tunneling)
- nodemon

---

## 6. Engineering Assessment

### Architecture Quality: 8/10
The hybrid Elysia + Next.js architecture is well-executed and provides type safety and composability. The macro-based auth pattern is elegant. Some areas for improvement include separating the API layer more distinctly from Next.js conventions and adding more comprehensive error handling middleware.

### Maintainability: 8/10
Strong TypeScript usage with strict mode, consistent naming conventions (`I` for interfaces, `Z` for Zod schemas), and clear folder organization by domain. The codebase would benefit from more comprehensive error handling and removal of commented-out code in production paths.

### Complexity: 7/10
The project handles multiple complex domains (payments, AI parsing, Telegram bot state machines, i18n, analytics) within a single codebase. The stateful Telegram conversation flow and subscription feature gating add meaningful complexity that is well-managed through database persistence and plan configuration abstractions.

### Scalability: 7/10
Stateless API design with database-backed conversation state supports horizontal scaling. MongoDB indexing is thoughtful. The main scaling consideration is the Prisma + MongoDB combination for high-write scenarios, which may require sharding strategies at scale. Analytics aggregation is done in-memory rather than using database aggregation pipelines.

### Code Organization: 8/10
Clear separation of concerns with dedicated directories for controllers, services, queries, types, and components. The Elysia route composition pattern keeps API routes modular. Some utility functions could be further consolidated.

### Engineering Maturity: 7/10
Production-ready features including authentication, payments, webhooks, and email delivery are implemented with proper security considerations. Areas for growth include adding comprehensive test coverage, implementing the commented-out rate limiting, and adding observability/logging infrastructure.

**Overall Score: 7.5/10**

A well-architected fullstack SaaS with strong type safety, thoughtful multi-tenant design, and production integrations. Demonstrates senior-level engineering decisions in authentication, API design, and third-party integrations. Would benefit from test coverage and infrastructure monitoring to reach enterprise maturity.

---

## 7. Hidden Engineering Achievements

### Modular Service Layer Architecture
The Telegram bot logic is abstracted into a `TelegramService` class with static methods, separating webhook handling from business logic. The service encapsulates message parsing, conversation state transitions, category selection UI generation, and API communication.

### Database Hook Orchestration
The user creation lifecycle demonstrates sophisticated orchestration: generating verification tokens, initializing 9 default categories in two languages, sending welcome emails, and syncing contacts to the email marketing platform — all within database transaction hooks.

### Stateful Conversation Persistence
Rather than using in-memory Maps for bot state (which would break on server restarts), the system persists conversation stages and pending entries in the `TelegramMessage` collection, enabling resilient multi-step flows across serverless invocations.

### Polymorphic Connection Model
The `Connection` model abstracts provider-specific integrations (Telegram today, extensible to other platforms), storing provider IDs and usernames with cascading deletes, enabling future multi-platform account linking without schema migrations.

### API-Level Feature Enforcement
Subscription limits are enforced at the API boundary rather than the UI layer, preventing circumvention. The `isFeatureUsageExceeded` function dynamically checks plan configurations against current usage counts.

### Locale-Aware Data Queries
The analytics endpoints query category names conditionally based on user locale, returning Arabic names for Arabic users and English names for others, with fallback handling for missing translations.

### Parallel Route Modal Pattern
Uses Next.js parallel routes to render expense creation modals as overlays while maintaining the underlying dashboard page state, providing a seamless UX without route transitions.

### Marketing Attribution Pipeline
Implemented server-side TikTok conversion tracking that hashes user identifiers before transmission, maintaining privacy compliance while enabling performance marketing measurement.

### Custom Fetcher Abstraction
The `fetcher` utility standardizes API calls with automatic JSON parsing, error extraction, and credential inclusion, used consistently across React Query hooks.

### Environment-Aware Payment Configuration
Product IDs switch automatically between development and production environments, preventing accidental test transactions in production while enabling seamless local payment flow testing.

---

## 8. Interview Talking Points

1. **Hybrid API Architecture**: Discuss the decision to mount Elysia inside Next.js API handlers rather than using Next.js API routes directly, and the benefits of type-safe route composition with macro-based middleware.

2. **Stateful Bot Conversation Design**: Explain the database-persisted state machine for Telegram bot interactions, why in-memory state was rejected, and how the system handles conversation recovery across serverless invocations.

3. **Multi-Tenant Authorization Strategy**: Describe the resource ownership verification pattern used across all API endpoints and the design decisions behind the polymorphic Connection model for third-party integrations.

4. **Subscription Feature Gating**: Walk through the tiered pricing implementation, API-level enforcement mechanism, and webhook-driven subscription state synchronization with Dodo Payments.

5. **AI-Powered Expense Parsing**: Discuss the OpenAI integration with Zod structured output, prompt engineering for expense extraction, and error handling when AI parsing fails or returns ambiguous results.

6. **Database Lifecycle Orchestration**: Explain the user creation hooks that initialize categories, send emails, and sync marketing contacts, and discuss how you would handle partial failure in this orchestration.

7. **Bilingual SaaS Architecture**: Describe the i18n implementation across web and Telegram interfaces, locale-aware database queries, RTL considerations, and maintaining message template parity across languages.

8. **Analytics Aggregation Strategy**: Compare the in-memory Map-based aggregation approach used for analytics versus database aggregation pipelines, and discuss trade-offs in performance, memory usage, and scalability.

9. **Security in Third-Party Integrations**: Discuss how user identifiers are hashed before TikTok API transmission, the trusted origins configuration for auth, and session security with IP/user-agent tracking.

10. **Production SaaS Considerations**: Talk about the webhook handling strategy for both Telegram and payments, error resilience (graceful degradation in marketing tracking), and what monitoring/observability you would add for production operations.
