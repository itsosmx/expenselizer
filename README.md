# Expenselizer

## Summary

Expenselizer is a personal finance app that makes tracking your money as easy as sending a text. You message the Expenselizer Telegram bot what you spent or earned, and it's saved instantly. Then you open the web dashboard to see where your money goes through clear charts, reports and a full transaction history. It's available in English and Arabic.

---

## Description

### The problem

Most people stop tracking their expenses within a few weeks. Opening a dedicated app, finding the right screen and filling in a form every time you buy a coffee is too much effort, so the habit fades and the data becomes useless.

### The idea

Expenselizer puts expense logging where people already spend their time: in a chat. Instead of filling in forms, you send the Telegram bot a quick message like:

```
120, groceries
45, taxi
300, electricity bill
```

The bot reads each line as a separate entry and asks two quick questions with tap-to-answer buttons: is this an **expense or income**, and **which category** does it belong to? One more tap and everything is saved. You can log several transactions at once, and you never leave the chat.

The bot is built with Arabic speakers in mind. You can write numbers in Arabic numerals (٣٠٠), use the Arabic comma (،), and get every reply in your own language.

### Getting started

Signing up takes a couple of minutes and walks you through three short steps:

1. **Set your preferences:** choose your currency (around 30 are supported, including USD, EUR, EGP and AED) and your language.
2. **Connect the bot:** open the Expenselizer bot on Telegram and link it to your account with a single message.
3. **Pick a plan:** choose monthly or yearly billing and you're ready to go.

You can sign up with email and password or with your Google account.

### The dashboard

Everything you log, whether through the bot or on the website, shows up in a clean, mobile-friendly dashboard:

- **Overview:** your total spending for any period compared with the previous one, your daily average, your average transaction, a spending trend chart and your most recent activity.
- **Analytics:** income against expenses, your net balance, month-over-month changes, a breakdown by category, and which categories are growing or shrinking over time.
- **Transactions:** your full history, searchable and filterable by date, where you can edit or delete any entry.
- **Categories:** every account starts with ready-made categories (Food, Transport, Bills, Entertainment, Health, Education, Shopping, Travel and Miscellaneous), and you can add, rename or remove your own.
- **Quick add:** log a new expense or income straight from the dashboard without leaving the page.
- **Billing and settings:** manage your plan, change your currency or language, and manage your connected Telegram account.

### Plans

Expenselizer is a paid service with two plans, both with a 20% discount when billed yearly:

| | **Basic** | **Pro** |
|---|---|---|
| Price | $3 / month | $9.99 / month |
| Telegram logging | ✓ | ✓ |
| Transactions per month | Up to 250 | Unlimited |
| Categories | Up to 10 | Up to 100 |
| Expense history | Last month only | Complete history |
| Advanced analytics | – | ✓ |

Prices are shown in the visitor's local currency, and you can upgrade, downgrade, cancel or resume your subscription at any time from the billing page.

### Bilingual by design

Expenselizer is fully available in **English and Arabic**. That includes the website, the dashboard, the Telegram bot, category names and even the blog. In Arabic the whole interface switches to right-to-left, charts included, so it feels native rather than translated.

### The website

The public site introduces the product with a feature tour, testimonials, pricing, an FAQ, a blog with tips and articles in both languages, and a contact form for support.

### Who it's for

- People who want to start tracking their spending but have never stuck with a budgeting app.
- Arabic-speaking users who want a finance tool that works properly in their own language.
- Anyone who wants to see clearly where their money goes each month without spreadsheets.

---

## Technology Used

- **Next.js** and **React**: the website and dashboard
- **TypeScript**: the programming language
- **Tailwind CSS** and **shadcn/ui**: design and interface components
- **Recharts**: charts and graphs
- **MongoDB**: the database
- **Prisma**: database access
- **Better Auth**: sign-in (email and Google)
- **Telegram Bot API**: the chat bot
- **Dodo Payments**: subscriptions and billing
- **Resend**: emails
- **Hygraph**: blog content
- **next-intl**: English and Arabic support
- **Google Analytics**, **Meta Pixel** and **TikTok Pixel**: usage and marketing analytics

---

## Self-hosting & development

Requirements: **Node.js 20.9+** and a **MongoDB replica set** (a free MongoDB Atlas cluster works).

```bash
git clone https://github.com/itsosmx/expenselizer.git
cd expenselizer
npm install
cp .env.example .env   # fill in the [required] values
npm run dev
```

Then open http://localhost:3000. To use the Telegram bot, set `TELEGRAM_BOT_TOKEN` and point the bot's webhook at `<BASE_URL>/api/v1/webhooks/telegram`. [CONTRIBUTING.md](CONTRIBUTING.md) has the full walkthrough.

| Script | What it does |
|---|---|
| `npm run dev` | Start the dev server |
| `npm run build` | Generate the Prisma client and build for production |
| `npm run typecheck` | Type-check the project |
| `npm run lint` | Run ESLint |
| `npm run seed:expenses` | Seed sample expenses |
| `npm run live` | Expose the dev server with ngrok (for Telegram webhooks) |

## Contributing

Contributions are welcome. Read [CONTRIBUTING.md](CONTRIBUTING.md) and the [Code of Conduct](CODE_OF_CONDUCT.md) first. Report security issues privately as described in [SECURITY.md](SECURITY.md).

## License

Expenselizer is licensed under the [GNU Affero General Public License v3.0](LICENSE). If you run a modified version as a network service, you must make your source code available to its users.
