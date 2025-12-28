import { addExpenseEntry } from '@/controllers/expenses.controller';
import { sendTelegramMessage } from '@/controllers/telegram.controller';
import { getUserByTelegramId, linkUserTelegramAccount } from '@/controllers/user.controller';
import { prisma } from '@/lib/prisma';
import { ITelegramMessageProps } from '@/types/telegram.type';
import { Context, Elysia, t } from 'elysia'

const queue = new Map<string, string>();

export const WebhookRoutes = new Elysia({ prefix: "/webhooks" })
  .post("/telegram", async (context: Context) => {
    try {
      const payload: ITelegramMessageProps = await context.request.json();
      const user = await getUserByTelegramId(`${payload.message.chat.id}`)

      if (!user) {
        const linkedUser = await linkUserTelegramAccount(payload.message.text, {
          telegramChatId: `${payload.message.chat.id}`,
          firstName: payload.message.from.first_name,
          lastName: payload.message.from.last_name,
          username: payload.message.from.username
        });
        if (linkedUser) {
          await sendTelegramMessage(`${payload.message.chat.id}`, `
🎉 Hi ${payload.message.from.first_name}!
Your Telegram account has been successfully linked to your Expenselizer account.

You can now start tracking your expenses directly through Telegram. Use the commands below to get started:
- /addexpense - Add a new expense
- /addincome - Add a new income
- /viewexpenses - View your recent expenses
- /help - Get a list of all commands
Happy budgeting! 💰
          `);
          return;
        } else {
          await sendTelegramMessage(`${payload.message.chat.id}`, `
Hello ${payload.message.from.first_name} 👋
To get started with Expenselizer, please sign in or sign up to get your unique link and connect your Telegram account.

Happy budgeting! 🎉
            `,
            [{ text: "Sign In", url: `${process.env.BASE_URL}/signin` }, { text: "Sign Up", url: `${process.env.BASE_URL}/signup` }, { text: "Dashboard", url: `${process.env.BASE_URL}/dashboard` }]
          );
          return;
        }
      }


      switch (payload.message.text) {
        case '/addexpense':
          await sendTelegramMessage(`${payload.message.chat.id}`, `
Sure! To add an expense, please provide the details in the following format:
Amount, Category, (optional) Description
For example:
50, Food, Lunch at cafe
20, Transport, Taxi fare
Feel free to send multiple expenses in one message, each on a new line.
            `);
          queue.set(`${payload.message.chat.id}`, 'awaiting_expense_details');
          break;
        case '/addincome':
          await sendTelegramMessage(`${payload.message.chat.id}`, `
Sure! To add an income, please provide the details in the following format:
Amount, (optional) Description
For example:
1000, Salary for August
200, Freelance project payment
Feel free to send multiple incomes in one message, each on a new line.
            `);
          queue.set(`${payload.message.chat.id}`, 'awaiting_income_details');
          break;
        case '/viewexpenses':
          break;
        default: {
          if (queue.get(`${payload.message.chat.id}`) === 'awaiting_expense_details') {
            const expenseLines = payload.message.text.split('\n');

            let addedExpensesCount = 0;
            for (const line of expenseLines) {
              try {

                await addExpenseEntry(user.id, line, 'expense', 'telegram');
              } catch {
                await sendTelegramMessage(`${payload.message.chat.id}`, `
⚠️ Could not add expense for line: "${line.trim()}".
Please ensure it follows the correct format: Amount, Category, (optional) Description
`);
                break;
              }
              addedExpensesCount++;
            }
            if (addedExpensesCount > 0) {
              await sendTelegramMessage(`${payload.message.chat.id}`, `
✅ Successfully added ${addedExpensesCount} expense(s)!
You can view your expenses in your dashboard or continue adding more.
              `);
            }
          } else if (queue.get(`${payload.message.chat.id}`) === 'awaiting_income_details') {
            const incomeLines = payload.message.text.split('\n');

            let addedIncomesCount = 0;
            for (const line of incomeLines) {
              try {
                await addExpenseEntry(user.id, line, 'income', 'telegram');
              }
              catch {
                await sendTelegramMessage(`${payload.message.chat.id}`, `
⚠️ Could not add income for line: "${line.trim()}".
Please ensure it follows the correct format: Amount, (optional) Description
`);
                break;
              }
              addedIncomesCount++;
            }
            if (addedIncomesCount > 0) {
              await sendTelegramMessage(`${payload.message.chat.id}`, `
✅ Successfully added ${addedIncomesCount} income(s)!
You can view your incomes in your dashboard or continue adding more.
              `);
            }
          }

        }
      }

      console.log("Received Telegram webhook payload:", JSON.stringify(payload, null, 2));
      // if (!user || user.token !== payload.message.text || !user.telegramChatId) {
      // }


    } catch (error) {
      console.error("Error processing Telegram webhook:", error);
    }
  })