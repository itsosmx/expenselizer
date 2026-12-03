# Contributing to Expenselizer

Thanks for helping out. Bug reports, fixes, translations and new features are all welcome.

## Before you start

- For anything bigger than a small fix, open an issue first so we can agree on the approach.
- Look for issues labelled `good first issue` if you're new to the codebase.
- Security problems should not go in public issues. See [SECURITY.md](SECURITY.md).

## Local setup

You need Node.js 20.9+ and a MongoDB database running as a replica set (a free MongoDB Atlas cluster works).

```bash
git clone https://github.com/itsosmx/expenselizer.git
cd expenselizer
npm install            # also runs `prisma generate`
cp .env.example .env   # then fill in at least the [required] values
npm run dev
```

Open http://localhost:3000.

### Testing the Telegram bot locally

1. Create a bot with [@BotFather](https://t.me/BotFather) and put the token in `TELEGRAM_BOT_TOKEN`.
2. Expose your dev server with a tunnel, e.g. `npm run live` (ngrok) or `cloudflared tunnel --url http://localhost:3000`.
3. Register the webhook:
   ```bash
   curl "https://api.telegram.org/bot<TOKEN>/setWebhook?url=<TUNNEL_URL>/api/v1/webhooks/telegram"
   ```

### Sample data

```bash
npm run seed:expenses
```

## Project conventions

[AGENTS.md](AGENTS.md) holds the full coding guidelines. The short version:

- TypeScript strict mode. Avoid `any`; if it can't be avoided, leave a comment saying why.
- Validate input with **zod**. Shared schemas and types live in `src/types`
  (`Z[Name]Props` for zod schemas, `I[Name]Props` for interfaces and types, `E[Name]Props` for enums).
- All database access goes through **Prisma**, and every query must check that the resource belongs to the signed-in user.
- Data fetching on the client uses TanStack Query hooks in `src/queries/<domain>` and the `fetcher` helper.
- Forms use React Hook Form + zod + shadcn `Field` with a `Controller` per field.
- Use `date-fns` for dates and `cn()` for conditional classes.
- Mobile-first UI. Every user-facing string goes through `next-intl`. Add keys to **both** `locales/en.json` and `locales/ar.json`.
- No `console.log` in committed code.

## Before opening a pull request

```bash
npm run typecheck
npm run lint
npm run build
```

- Keep PRs focused on one change.
- Use [Conventional Commits](https://www.conventionalcommits.org/) for messages, e.g. `feat(analytics): add yearly view`, `fix(bot): handle empty message`.
- Add screenshots for UI changes, in both English and Arabic (RTL) where relevant.

## License

By contributing you agree that your contributions are licensed under the [GNU AGPL-3.0](LICENSE).
