import { addExpenseEntry, extractExpenseEntries } from '@/controllers/expenses.controller';
import { editTelegramMessage, sendTelegramCallback, sendTelegramMessage } from '@/controllers/telegram.controller';
import { getUserByTelegramId, linkUserTelegramAccount } from '@/controllers/user.controller';
import { formatExpenseRequest } from '@/lib/ai';
import { getLocalizedTelegramMessage, getTelegramMessageTemplate } from '@/lib/messages/telegram.messages';
import { isFeatureUsageExceeded } from '@/lib/pricing';
import { prisma } from '@/lib/prisma';
import { TelegramService } from '@/lib/services/telegram.service';
import { ITelegramMessageProps } from '@/types/telegram.type';
import { Context, Elysia, t } from 'elysia'

type IStatus = "none" | "awaiting_expense_details" | "awaiting_expense_category" | "awaiting_income_details" | "awaiting_income_category";
const queue = new Map<string, IStatus>();
const entriesQueue = new Map<string, { amount: number; description?: string }[]>();

export const WebhookRoutes = new Elysia({ prefix: "/webhooks" })
  .post("/telegram", async (context: Context) => {
    try {
      const payload = context.body as ITelegramMessageProps;
      // @ts-ignore
      const chatId = payload.message?.chat?.id ? `${payload.message.chat.id}` : `${payload.callback_query?.message?.chat.id}`;
      // @ts-ignore
      const messageText = payload?.message?.chat?.id ? payload?.message.text : payload?.callback_query?.data;
      // @ts-ignore
      const messageId = payload?.message?.chat?.id ? `${payload.message.message_id}` : `${payload.callback_query?.message?.message_id}`;
      const user = await getUserByTelegramId(chatId);

      if (messageText?.startsWith('conn-verification:')) {
        const linkedUser = await linkUserTelegramAccount(messageText, {
          telegramChatId: chatId,
          firstName: payload.message.from.first_name,
          lastName: payload.message.from.last_name,
          username: payload.message.from.username
        });

        if (linkedUser) {
          const localizedMessage = getLocalizedTelegramMessage('CONNECTION_SUCCESSFUL', linkedUser.locale as any ?? "en", { name: payload.message.from.first_name || 'there' });
          await sendTelegramMessage(chatId, localizedMessage);
          return;
        }
      }

      if (!user) {
        const localizedMessage = getLocalizedTelegramMessage('NO_USER_CONNECTION_FOUND', "ar", { name: payload.message.from.first_name || 'there' });
        await sendTelegramMessage(chatId, localizedMessage,
          [[{ text: "Sign In", url: `${process.env.BASE_URL}/signin` }, { text: "Sign Up", url: `${process.env.BASE_URL}/signup` }, { text: "Dashboard", url: `${process.env.BASE_URL}/dashboard` }]]
        );
        return;
      }

      // const expenses = await prisma.expense.count({ where: { userId: user.id } });
      switch (messageText) {
        case "/start": {
          break;
        }
        case "/help": {
          await sendTelegramMessage(chatId, getTelegramMessageTemplate('HELP_MESSAGE'));
          return;
        }
        case "/connections":
          await TelegramService.connections(chatId, user.id);
          break;
        default:
          await TelegramService.bake(messageText, chatId, messageId, user);
          break;
      }
      //       switch (messageText) {
      //         case '/addexpense':

      //           if (isFeatureUsageExceeded(user.paymentProductId!, "expense_limit", expenses)) {
      //             await sendTelegramMessage(chatId, getTelegramMessageTemplate('MAX_EXPENSES_REACHED'), [[
      //               { text: "Upgrade Plan", url: `${process.env.BASE_URL}/dashboard/billing` }
      //             ]]);
      //             return;
      //           }
      //           await sendTelegramMessage(chatId, getTelegramMessageTemplate('ADD_EXPENSE_PROMPT'));
      //           queue.set(chatId, 'awaiting_expense_details');
      //           break;
      //         case '/addincome':
      //           if (isFeatureUsageExceeded(user.paymentProductId!, "expense_limit", expenses)) {
      //             await sendTelegramMessage(chatId, getTelegramMessageTemplate('MAX_EXPENSES_REACHED'), [[
      //               { text: "Upgrade Plan", url: `${process.env.BASE_URL}/dashboard/billing` }
      //             ]]);
      //             return;
      //           }
      //           await sendTelegramMessage(chatId, getTelegramMessageTemplate('ADD_INCOME_PROMPT'));
      //           queue.set(chatId, 'awaiting_income_details');
      //           break;
      //         case '/help':
      //           await sendTelegramMessage(chatId, getTelegramMessageTemplate('HELP_MESSAGE'));
      //           break;
      //         default:
      //           {
      //             const currentStatus = queue.get(chatId) as IStatus;
      //             // const formatMessage = await formatExpenseRequest(messageText);
      //             switch (currentStatus) {
      //               case "awaiting_income_details":
      //               case "awaiting_expense_details": {
      //                 const entries = extractExpenseEntries(messageText);
      //                 if (entries.length === 0) return;
      //                 entriesQueue.set(chatId, entries);

      //                 const categories = await prisma.category.findMany({ where: { userId: user.id } });
      //                 const links = categories?.map((cat: any) => ([{ text: cat.name, callback_data: cat.id }]));
      //                 links.push([{ text: "Uncategorized", callback_data: "uncategorized" }]);

      //                 const combinedLinks = [];
      //                 const chunkSize = 2;
      //                 for (let i = 0; i < links.length; i += chunkSize) {
      //                   combinedLinks.push(links.slice(i, i + chunkSize).flat());
      //                 }


      //                 await sendTelegramMessage(chatId, `
      //                 Please select a category for the following entries
      //                   ${entries.map(e => `\n- ${e.amount} ${e.description ? `(${e.description})` : ''}`).join('')}
      //                 `, combinedLinks);

      //                 queue.set(chatId, currentStatus === "awaiting_expense_details" ? "awaiting_expense_category" : "awaiting_income_category");
      //                 break;
      //               }
      //               case "awaiting_income_category":
      //               case "awaiting_expense_category": {
      //                 const pendingEntries = entriesQueue.get(chatId);
      //                 if (!pendingEntries) return;
      //                 const categoryId = messageText;
      //                 // @ts-ignore
      //                 const callbackId = payload.callback_query?.id;
      //                 // @ts-ignore
      //                 const messageId = payload.callback_query?.message?.message_id;
      //                 for (const entry of pendingEntries) {
      //                   await addExpenseEntry({
      //                     amount: entry.amount,
      //                     description: entry.description,
      //                     userId: user.id,
      //                     categoryId: categoryId === "uncategorized" ? null : categoryId,
      //                     type: currentStatus === "awaiting_expense_category" ? "expense" : "income",
      //                     source: "telegram"
      //                   })
      //                 }
      //                 await sendTelegramCallback(callbackId, "Entries added successfully!");
      //                 await editTelegramMessage(chatId, `${messageId}`, `✅ Successfully added ${pendingEntries.length} expense(s) under the selected category!
      // You can view your expenses in your dashboard or continue adding more.`);
      //                 queue.delete(chatId);
      //                 entriesQueue.delete(chatId);
      //                 break;
      //               }
      //               default:
      //                 break;
      //             }
      //           }
      //       }

    } catch (error) {
      console.error("Error processing Telegram webhook:", error);
    }
  }, {
    body: t.Any()
  })