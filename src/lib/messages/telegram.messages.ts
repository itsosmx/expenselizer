export const LocalizedTelegramMessages = {
  ENTRIES_TYPE_QUESTION: {
    en: "How would you like to classify the entries ?",
    ar: "كيف تود تصنيف الإدخالات ؟"
  },
  CONNECTION_SUCCESSFUL: {
    en: `🎉 Hi {{name}}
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
    ar: `🎉 مرحباً {{name}}
تم ربط حساب Telegram الخاص بك بنجاح بحساب Expenselizer الخاص بك.
يمكنك الآن البدء في تتبع نفقاتك مباشرة من خلال Telegram. بالتنسيق التالي:
المبلغ، الوصف (اختياري)
على سبيل المثال:
  50، غداء في المقهى
  20، أجرة تاكسي
  1000، راتب شهر أغسطس
  200، دفعة مشروع حر
  `
  },
  CONNECTION_SUCCESSFUL_ONBOARDING: {
    en: `🎉 Hi {{name}}
Your Telegram account has been successfully linked to Expenselizer.

Head back to the app to finish setup and pick your plan.`,
    ar: `🎉 مرحباً {{name}}
تم ربط حساب Telegram بنجاح في Expenselizer.

ارجع إلى التطبيق لإكمال إعداداتك واختيار خطتك.`
  },
  SELECT_CATEGORY_PROMPT: {
    en: `
Please select a category for the following entries
`,
    ar: `
يرجى اختيار فئة للإدخالات التالية
`
  },
  SUCCESSFULLY_ADDED_ENTRIES: {
    en: `✅ Successfully added`,
    ar: `✅ تم إضافة`
  },
  NO_USER_CONNECTION_FOUND: {
    en: `
Hello {{name}} 👋
To get started with Expenselizer, please sign in or sign up to get your unique link and connect your Telegram account.

Happy budgeting! 🎉
    `,
    ar: `
مرحباً {{name}} 👋
لبدء استخدام Expenselizer، يرجى تسجيل الدخول أو التسجيل للحصول على رابطك الفريد وربط حساب Telegram الخاص بك.

ميزانية سعيدة! 🎉
    `
  },
  SUBSCRIPTION_REQUIRED: {
    en: `
⚠️ You need an active subscription to log expenses via Telegram.
Please visit your dashboard to explore available plans and upgrade options.
    `,
    ar: `
⚠️ تحتاج إلى اشتراك نشط لتسجيل النفقات عبر Telegram.
للاطلاع على المخططات المتاحة وخيارات التحويل، يرجى زيارة لوحة تحكم.

    `,
  },
  MAX_EXPENSES_REACHED: {
    en: `
⚠️ You have reached the maximum number of expenses allowed for your current plan.
Please upgrade your subscription to log more expenses.
Visit your dashboard to explore available plans and upgrade options.
    `,
    ar: `
      ⚠️ تم الوصول إلى عدد النفقات المسموح به في هذا المخطط الحالي.
      يرجى التحويل إلى اشتراك جديد لتسجيل المزيد من النفقات.
    `
  }
}

export function getLocalizedTelegramMessage(id: keyof typeof LocalizedTelegramMessages, locale: "en" | "ar", args?: Record<string, string>): string {
  let template = LocalizedTelegramMessages[id][locale];
  if (!args) return template;
  for (const [key, value] of Object.entries(args || {})) {
    const placeholder = `{{${key}}}`;
    template = template.replaceAll(new RegExp(placeholder, 'g'), value);
  }
  return template;
}