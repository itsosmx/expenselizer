import { addExpenseEntry, extractExpenseEntries } from '@/controllers/expenses.controller';
import { sendTelegramCallback, sendTelegramMessage } from '@/controllers/telegram.controller';
import { getUserByTelegramId, linkUserTelegramAccount } from '@/controllers/user.controller';
import { prisma } from '@/lib/prisma';
import { ITelegramCallbackProps, ITelegramMessageProps } from '@/types/telegram.type';
import { Context, Elysia, t } from 'elysia'
import { writeFileSync } from 'node:fs';

type IStatus = "none" | "awaiting_expense_details" | "awaiting_expense_category" | "awaiting_income_details"
const queue = new Map<string, IStatus>();
const entriesQueue = new Map<string, { amount: number; description?: string }[]>();

export const WebhookRoutes = new Elysia({ prefix: "/webhooks" })
  .post("/telegram", async (context: Context) => {
    try {
      const payload: ITelegramMessageProps = await context.request.json();
      // @ts-ignore
      const chatId = payload.message?.chat?.id ? `${payload.message.chat.id}` : `${payload.callback_query?.message?.chat.id}`;
      // @ts-ignore
      const messageText = payload?.message?.chat?.id ? payload?.message.text : payload?.callback_query?.data;
      const user = await getUserByTelegramId(chatId);

      writeFileSync('./telegram-webhook-log.json', JSON.stringify(payload, null, 2));

      if (!user) {
        const linkedUser = await linkUserTelegramAccount(messageText, {
          telegramChatId: chatId,
          firstName: payload.message.from.first_name,
          lastName: payload.message.from.last_name,
          username: payload.message.from.username
        });
        if (linkedUser) {
          await sendTelegramMessage(chatId, `
🎉 Hi ${payload.message.from.first_name}!
Your Telegram account has been successfully linked to your Expenselizer account.

You can now start tracking your expenses directly through Telegram. Use the commands below to get started:
- /addexpense - Add a new expense
- /addincome - Add a new income
- /help
Happy budgeting! 💰
          `);
          return;
        } else {
          await sendTelegramMessage(chatId, `
Hello ${payload.message.from.first_name} 👋
To get started with Expenselizer, please sign in or sign up to get your unique link and connect your Telegram account.

Happy budgeting! 🎉
            `,
            [[{ text: "Sign In", url: `${process.env.BASE_URL}/signin` }, { text: "Sign Up", url: `${process.env.BASE_URL}/signup` }, { text: "Dashboard", url: `${process.env.BASE_URL}/dashboard` }]]
          );
          return;
        }
      }


      switch (messageText) {
        case '/addexpense':
          await sendTelegramMessage(chatId, `
Sure! To add an expense, please provide the details in the following format:
Amount, (optional) Description
For example:
50, Lunch at cafe
20, Taxi fare
Feel free to send multiple expenses in one message, each on a new line.
            `);
          queue.set(chatId, 'awaiting_expense_details');
          break;
        case '/addincome':
          await sendTelegramMessage(chatId, `
Sure! To add an income, please provide the details in the following format:
Amount, (optional) Description
For example:
1000, Salary for August
200, Freelance project payment
Feel free to send multiple incomes in one message, each on a new line.
            `);
          queue.set(chatId, 'awaiting_income_details');
          break;
        case '/help':
          await sendTelegramMessage(chatId, `
Here are some commands you can use to manage your expenses and incomes:
- /addexpense - Add a new expense
- /addincome - Add a new income
- /help - Show this help message
Feel free to reach out if you need any assistance!
            `);
          break;
        default: {
          const currentStatus = queue.get(chatId) as IStatus;
          switch (currentStatus) {
            case "awaiting_income_details":
            case "awaiting_expense_details": {
              const entries = extractExpenseEntries(messageText);
              if (entries.length === 0) return;
              entriesQueue.set(chatId, entries);
              const categories = await prisma.category.findMany({ where: { userId: user.id } });

              await sendTelegramMessage(chatId, `
                Please select a category for the following entries
                  ${entries.map(e => `\n- ${e.amount} ${e.description ? `(${e.description})` : ''}`).join('')}
                `, categories?.map(cat => ([{ text: cat.name, callback_data: cat.id }])));

              queue.set(chatId, 'awaiting_expense_category');
              break;
            }
            case "awaiting_expense_category": {
              const pendingEntries = entriesQueue.get(chatId);
              if (!pendingEntries) return;
              const categoryId = messageText;
              // @ts-ignore
              const callbackId = payload.callback_query?.id;
              for (const entry of pendingEntries) {
                await addExpenseEntry({
                  amount: entry.amount,
                  description: entry.description,
                  userId: user.id,
                  categoryId,
                  type: "expense",
                  source: "telegram"
                })
              }
              await sendTelegramCallback(callbackId, `
✅ Successfully added ${pendingEntries.length} expense(s)!
You can view your expenses in your dashboard or continue adding more.
              `);
              queue.delete(chatId);
              entriesQueue.delete(chatId);
              // Handle expense category if needed
              break;
            }
            default:
              break;
          }
          //           if (queue.get(chatId) === 'awaiting_expense_details') {
          //             const expenseLines = messageText.split('\n');

          //             let addedExpensesCount = 0;
          //             for (const line of expenseLines) {
          //               try {

          //                 await addExpenseEntry(user.id, line, 'expense', 'telegram');
          //               } catch {
          //                 await sendTelegramMessage(chatId, `
          // ⚠️ Could not add expense for line: "${line.trim()}".
          // Please ensure it follows the correct format: Amount, Category, (optional) Description
          // `);
          //                 break;
          //               }
          //               addedExpensesCount++;
          //             }
          //             if (addedExpensesCount > 0) {
          //               await sendTelegramMessage(chatId, `
          // ✅ Successfully added ${addedExpensesCount} expense(s)!
          // You can view your expenses in your dashboard or continue adding more.
          //               `);
          //             }
          //           } else if (queue.get(chatId) === 'awaiting_income_details') {
          //             const incomeLines = messageText.split('\n');

          //             let addedIncomesCount = 0;
          //             for (const line of incomeLines) {
          //               try {
          //                 await addExpenseEntry(user.id, line, 'income', 'telegram');
          //               }
          //               catch {
          //                 await sendTelegramMessage(chatId, `
          // ⚠️ Could not add income for line: "${line.trim()}".
          // Please ensure it follows the correct format: Amount, (optional) Description
          // `);
          //                 break;
          //               }
          //               addedIncomesCount++;
          //             }
          //             if (addedIncomesCount > 0) {
          //               await sendTelegramMessage(chatId, `
          // ✅ Successfully added ${addedIncomesCount} income(s)!
          // You can view your incomes in your dashboard or continue adding more.
          //               `);
          //             }
          //           }

        }
      }

      console.log("Received Telegram webhook payload:", JSON.stringify(payload, null, 2));
      // if (!user || user.token !== messageText || !user.telegramChatId) {
      // }


    } catch (error) {
      console.error("Error processing Telegram webhook:", error);
    }
  })