---
applyTo: "**/*.ts, **/*.tsx"
---

# Widget Ease Project Overview

Widget Ease is a AI-powered customer support that integrates seamlessly with websites to provide instant, accurate, and context-aware responses to customer inquiries. Leveraging advanced natural language processing and machine learning algorithms, Widget Ease enhances user experience by delivering real-time assistance, reducing response times, and improving overall customer satisfaction.

# Pricing
- For pricing details refer to `src/shared/constants/pricing-plans.ts`
- We are not offering any free plan, only a 7-day free trial.
- Credit card is required for starting the free trial.

# Rules

- use shadcn/ui components where applicable, check the MCP for reference
- don't use Card component on every design think for creative ways to display information if applicable.
- ensure responsiveness and accessibility best practices
- maintain existing functionality and design consistency
- optimize imports and remove unused code
- ensure to use theme colors and not hardcoded colors, only when necessary.
- Use `cn()` for conditional classes: `cn("base-class", {"conditional-class": condition})`
- Leverage CSS variables from Tailwind config in `globals.css`
- if working with dates, use `date-fns` for formatting and manipulation
- check the prisma schema for data models and relationships
- for loading states use the loader component in `src/components/blocks/loader`
- design must be mobile first and responsive
- when defining type keep types in `src/types` if they are shared across multiple files
- types should be for zod naming should be `Z[Name]Props` and interfaces should be `I[Name]Props` and enums should be `E[Name]Props` and for zod infer to type named `I[Name]Props`
- when working with forms use `react-hook-form` and `zod` for validation
- when fetching data use `useQuery` from `@tanstack/react-query` and for mutations use `useMutation` from `@tanstack/react-query` inside queries folder under its respective domain
- in case of forms don't define zod schema look for existing first and if the form is part of a bigger existing zod schema use `z.object().pick()` or `z.object().omit()` to create a smaller schema
- when working with triggering fetch request use toast promise for better UX
- try not to override shadcn components styles or adding classes unless necessary
- when working with `Card`, `Tabs`, `AlertDialog`, `DropdownMenu`, `Select`, `DataTable` use their respective shadcn sub components and avoid custom divs
- if the page require SEO make sure to add JSON-LD where applicable in `src/lib/json-ld.ts` and use the component in `src/components/blocks/json-ld.tsx` to render it in the page.
- if the page require Metadata make sure to add it to `src/lib/metadata.ts` and use the function in the page to generate metadata, if the page is client side don't add metadata to it add it to the layout.
- DON't write any unsupported claims in pages or JSON-LD or in pages