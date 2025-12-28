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
          break;
        case '/viewexpenses':
          break;
        default: {
          if (queue.get(`${payload.message.chat.id}`) !== 'awaiting_expense_details') { return; }

          const expenseLines = payload.message.text.split('\n');
          const expenseRegex = /^(\d+(\.\d{1,2})?),\s*([a-zA-Z\s]+)(,\s*(.+))?$/;
          let addedExpensesCount = 0;
          for (const line of expenseLines) {
            const match = line.match(expenseRegex);
            if (match) {
              const amount = Number.parseFloat(match[1]);
              const category = match[3].trim();
              const description = match[5] ? match[5].trim() : '';
              // Here you would typically save the expense to your database
              // console.log(`Adding expense for user ${user.id}: Amount=${amount}, Category=${category}, Description=${description}`);
              let categoryData = await prisma.category.findFirst({
                where: { userId: user.id, AND: [{ name: { contains: category, mode: "insensitive" } }] }
              });
              if (!categoryData) {
                categoryData = await prisma.category.create({
                  data: {
                    name: category,
                    userId: user.id,
                  }
                });
              }
              await prisma.expense.create({
                data: {
                  amount,
                  description,
                  userId: user.id,
                  categoryId: categoryData.id
                }
              });

              addedExpensesCount++;
            }
          }
          if (addedExpensesCount > 0) {
            await sendTelegramMessage(`${payload.message.chat.id}`, `
✅ Successfully added ${addedExpensesCount} expense(s)!
You can view your expenses in your dashboard or add more using the /addexpense command.
              `);
          }
          break;
        }
      }

      console.log("Received Telegram webhook payload:", JSON.stringify(payload, null, 2));
      // if (!user || user.token !== payload.message.text || !user.telegramChatId) {
      // }


    } catch (error) {
      console.error("Error processing Telegram webhook:", error);
    }
  })