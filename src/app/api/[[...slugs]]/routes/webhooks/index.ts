import { sendTelegramMessage } from '@/controllers/telegram.controller';
import { getUserByTelegramId, linkUserTelegramAccount } from '@/controllers/user.controller';
import { getLocalizedTelegramMessage } from '@/lib/messages/telegram.messages';
import { TelegramService } from '@/lib/services/telegram.service';
import { ITelegramMessageProps } from '@/types/telegram.type';
import { Context, Elysia, t } from 'elysia'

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
          username: payload.message.from.username
        });

        if (linkedUser) {
          const locale = (linkedUser.locale as "en" | "ar") ?? "en";
          const name = payload.message.from.first_name || 'there';
          const localizedMessage = getLocalizedTelegramMessage('CONNECTION_SUCCESSFUL_ONBOARDING', locale, { name });
          const buttonLabel = locale === 'ar' ? 'إكمال الإعداد' : 'Complete Setup';
          await sendTelegramMessage(chatId, localizedMessage, [[{ text: buttonLabel, url: `${process.env.BASE_URL}/onboarding` }]]);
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
          await sendTelegramMessage(chatId, getLocalizedTelegramMessage('CONNECTION_SUCCESSFUL', user?.locale as any, {
            name: payload.message.from.first_name || 'there'
          }));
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