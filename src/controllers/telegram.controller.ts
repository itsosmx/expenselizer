export async function sendTelegramMessage(telegramId: string, message: string, links?: { text: string, url?: string, callback_data?: string }[][]): Promise<void> {
  try {
    const response = await fetch(`https://api.telegram.org/bot${process.env.TELEGRAM_BOT_TOKEN}/sendMessage`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        chat_id: telegramId,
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
  } catch (error) {
    console.error("Error sending Telegram message:", error);
  }
}
export async function sendTelegramCallback(callback_query_id: string, message: string): Promise<void> {
  try {
    const response = await fetch(`https://api.telegram.org/bot${process.env.TELEGRAM_BOT_TOKEN}/answerCallbackQuery`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        callback_query_id,
        text: message,
      })
    });
    const data = await response.json();
    if (!data.ok) {
      console.error("Failed to send Telegram message:", data);
    }
  } catch (error) {
    console.error("Error sending Telegram message:", error);
  }
}