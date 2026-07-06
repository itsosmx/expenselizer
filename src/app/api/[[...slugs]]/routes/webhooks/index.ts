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
    } catch (error) {
      console.error("Error processing Telegram webhook:", error);
    }
  }, {
    body: t.Any()
  })