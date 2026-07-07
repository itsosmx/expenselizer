import { prisma } from "../prisma";
import { startOfMonth } from "date-fns";
import { isFeatureUsageExceeded } from "../pricing";
import { getLocalizedTelegramMessage } from "../messages/telegram.messages";
import { isActiveSubscription } from "./payment.service";

export class TelegramService {

  private normalizeNumbers(text: string): string {
    return text
      // Arabic-Indic digits
      .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - '٠'.charCodeAt(0)))
      // Eastern Arabic (Persian) digits
      .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - '۰'.charCodeAt(0)))
      // Arabic decimal separator (٫) -> .
      .replace(/٫/g, '.')
      // Arabic thousands separator (٬) -> remove
      .replace(/٬/g, '');
  }
  parseMessage(text: string): { amount: number; description?: string }[] {
    const MESSAGE_REGEX = /^\s*(\d+(?:\.\d+)?)\s*(?:[،,]\s*(.*))?$/;
    const lines = text.split('\n');
    const entries: { amount: number; description?: string }[] = [];
    for (const line of lines) {
      const cleanedLine = this.normalizeNumbers(line.trim());
      const match = cleanedLine.match(MESSAGE_REGEX);
      if (match) {
        const amount = Number.parseFloat(match[1]);
        const description = match?.[2]?.trim();
        entries.push({ amount, description });
      }
    }
    return entries;
  }

  static async connections(chatId: string, userId: string) {
    // const linkedAccounts = await prisma.connection.findMany({ where: { userId } });
    // if (linkedAccounts.length === 0) {
    //   await sendTelegramMessage(chatId, getTelegramMessageTemplate('NO_CONNECTIONS'));
    //   return;
    // }
  }
  static async bake(message: string, chatId: string, messageId: string, user: any) {
    try {

      let telegramEntry = await prisma.telegramMessage.findFirst({
        where: {
          messageId: messageId,
          userId: user.id,
        }
      });

      if (!telegramEntry) {
        telegramEntry = await prisma.telegramMessage.create({
          data: {
            chatId,
            userId: user.id,
            text: message,
            entities: JSON.stringify([]),
            stage: "initial",
            messageId: messageId // This will be updated after sending the message
          }
        });
      }


      switch (telegramEntry?.stage) {
        case "initial": {
          const entries = this.prototype.parseMessage(message);
          if (entries.length === 0) break;

          const count = await prisma.expense.count({
            where: {
              userId: user.id,
              createdAt: { gte: startOfMonth(new Date()) }
            }
          });

          const activeSub = await isActiveSubscription(user.id);

          if (!activeSub) {
            await this.prototype.sendMessage(chatId, getLocalizedTelegramMessage("SUBSCRIPTION_REQUIRED", user.locale));
            await prisma.telegramMessage.delete({ where: { id: telegramEntry.id } });
            break;
          }

          if (isFeatureUsageExceeded(user.paymentProductId!, "expense_limit", count)) {
            await this.prototype.sendMessage(chatId, getLocalizedTelegramMessage("MAX_EXPENSES_REACHED", user.locale));
            await prisma.telegramMessage.delete({ where: { id: telegramEntry.id } });
            break;
          }

          const typeMessage = await this.prototype.askEntriesType(chatId, user.locale);

          await prisma.telegramMessage.update({
            where: { id: telegramEntry.id },
            data: {
              entities: JSON.stringify(entries),
              stage: "awaiting_entries_type",
              messageId: typeMessage?.result?.message_id?.toString() || ""
            }
          });

          break;
        }
        case "awaiting_entries_type":

          await prisma.telegramMessage.update({
            where: { id: telegramEntry.id },
            data: {
              stage: "awaiting_category",
              messageId: messageId, // Update with the new message ID if needed
              entriesType: message
            }
          });

          await this.prototype.askCategory(user.id, chatId, telegramEntry.messageId, user.locale, JSON.parse(telegramEntry.entities));

          break;
        case "awaiting_category": {

          for (const entry of JSON.parse(telegramEntry.entities)) {
            await prisma.expense.create({
              data: {
                amount: entry.amount,
                description: entry.description,
                userId: user.id,
                type: telegramEntry.entriesType === "expense" ? "expense" : "income",
                source: "telegram",
                categoryId: message === "uncategorized" ? null : message
              }
            })
          }
          const successMessage = getLocalizedTelegramMessage("SUCCESSFULLY_ADDED_ENTRIES", user.locale);
          await this.prototype.editMessage(chatId, telegramEntry.messageId, successMessage, []);

          await prisma.telegramMessage.delete({ where: { id: telegramEntry.id } });

          break;

        }
        default:
          break;
      }


    } catch (error) {
      console.error("Failed to send message to Telegram:", error);
    }
  }

  async askEntriesType(chatId: string, locale: "ar" | "en") {
    try {
      const message = getLocalizedTelegramMessage("ENTRIES_TYPE_QUESTION", locale);
      return this.sendMessage(chatId, message, [[{ text: locale === "ar" ? "مصروف" : "Expense", callback_data: "expense" }, { text: locale === "ar" ? "دخل" : "Income", callback_data: "income" }]]);

    } catch (error) {
      console.error("Failed to ask entries type:", error);
    }
  }

  async askCategory(userId: string, chatId: string, messageId: string, locale: "ar" | "en", entries: { amount: number; description?: string }[]) {
    try {
      const categories = await prisma.category.findMany({ where: { userId } });
      const links = categories?.map((cat: any) => ([{ text: locale === "ar" && cat.arabicName ? cat.arabicName : cat.name, callback_data: cat.id }]));
      links.push([{ text: locale === "ar" ? "غير مصنف" : "Uncategorized", callback_data: "uncategorized" }]);

      const combinedLinks = [];
      const chunkSize = 2;
      for (let i = 0; i < links.length; i += chunkSize) {
        combinedLinks.push(links.slice(i, i + chunkSize).flat());
      }
      const message = getLocalizedTelegramMessage("SELECT_CATEGORY_PROMPT", locale);
      await this.editMessage(chatId, messageId, `
                      ${message}
                        ${entries.map(e => `\n- ${e.amount} ${e.description ? `(${e.description})` : ''}`).join('')}
          `, combinedLinks);

    } catch (error) {
      console.error("Failed to ask category:", error);
    }
  }



  async sendMessage(chatId: string, message: string, links?: { text: string, url?: string, callback_data?: string }[][]) {
    try {
      const response = await fetch(`https://api.telegram.org/bot${process.env.TELEGRAM_BOT_TOKEN}/sendMessage`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          chat_id: chatId,
          text: message,
          ...(links && {
            reply_markup: {
              inline_keyboard: links
            }
          })
        })
      });
      const data = await response.json();
      if (!data.ok) {
        console.error("Failed to send Telegram message:", data);
      }
      return data as { ok: boolean; result: { message_id: string } };
    } catch (error) {
      console.error("Error sending Telegram message:", error);
    }
  }
  async editMessage(chatId: string, messageId: string, newText: string, links?: { text: string, url?: string, callback_data?: string }[][]) {
    try {
      const response = await fetch(`https://api.telegram.org/bot${process.env.TELEGRAM_BOT_TOKEN}/editMessageText`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          chat_id: chatId,
          message_id: messageId,
          text: newText,
          ...(links ? {
            reply_markup: {
              inline_keyboard: links
            }
          } : { reply_markup: { inline_keyboard: [] } })
        })
      });
      const data = await response.json();
      if (!data.ok) {
        console.error("Failed to edit Telegram message:", data);
      }
      return data as { ok: boolean; result: { message_id: string } };
    } catch (error) {
      console.error("Error editing Telegram message:", error);
    }
  }
}