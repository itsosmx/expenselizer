export const TelegramMessages = {
  CONNECTION_SUCCESSFUL:
    `🎉 Hi {{name}}
  Your Telegram account has been successfully linked to your Expenselizer account.
  
  You can now start tracking your expenses directly through Telegram. With the following format:
  Amount, Description (optional)
  For example:
    50, Lunch at cafe
    20, Taxi fare
    1000, Salary for August
    200, Freelance project payment
  Happy budgeting! 💰
  `,
  NO_USER_CONNECTION_FOUND:
    `
  Hello {{name}} 👋
  To get started with Expenselizer, please sign in or sign up to get your unique link and connect your Telegram account.

  Happy budgeting! 🎉
  `,
  ADD_EXPENSE_PROMPT:
    `Sure! To add an expense, please provide the details in the following format:
  Amount, (optional) Description
  For example:
  50, Lunch at cafe
  20, Taxi fare
      `,
  ADD_INCOME_PROMPT:
    `Sure! To add an income, please provide the details in the following format:
  Amount, (optional) Description
  For example:
  1000, Salary for August
  200, Freelance project payment
      `,
  HELP_MESSAGE:
    `
  You can now start tracking your expenses directly through Telegram. With the following format:
  Amount, Description (optional)
  For example:
    50, Lunch at cafe
    20, Taxi fare
    1000, Salary for August
    200, Freelance project payment
  Happy budgeting! 💰
          `,
  MAX_EXPENSES_REACHED:
    `⚠️ You have reached the maximum number of expenses allowed for your current plan.
  Please upgrade your subscription to log more expenses.
  Visit your dashboard to explore available plans and upgrade options.
  `,
}


export function getTelegramMessageTemplate(id: keyof typeof TelegramMessages, args?: Record<string, string>): string {
  let template = TelegramMessages[id];
  if (!args) return template;
  for (const [key, value] of Object.entries(args || {})) {
    const placeholder = `{{${key}}}`;
    template = template.replaceAll(new RegExp(placeholder, 'g'), value);
  }
  return template;
}