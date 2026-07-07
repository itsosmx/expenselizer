import { PrismaClient } from "@prisma/client";
import { addDays, subDays } from "date-fns";
import "dotenv/config";

const prisma = new PrismaClient();

const BASE_CATEGORIES = [
  "بقالة",
  "مواصلات",
  "مطاعم",
  "فواتير",
  "ترفيه",
  "صحة",
  "إيجار",
  "تعليم",
  "ادخار",
  "دخل",
];

const EXPENSE_DESCRIPTIONS = [
  "تسوق البقالة الأسبوعي",
  "قهوة مع الأصدقاء",
  "توصيلة مشاركة للمكتب",
  "اشتراك بث مباشر",
  "فاتورة الخدمات",
  "اشتراك النادي الرياضي",
  "إعادة تعبئة الأدوية",
  "عشاء في مطعم",
  "دورة تعليمية عبر الإنترنت",
  "سهرة سينما",
];

const INCOME_DESCRIPTIONS = [
  "الراتب الشهري",
  "مشروع عمل حر",
  "مكافأة مالية",
  "استرداد مبلغ",
  "عائد استثمار",
];

const randomBetween = (min: number, max: number) =>
  Math.round((Math.random() * (max - min) + min) * 100) / 100;

const randomDateWithinDays = (days: number) => {
  const start = subDays(new Date(), days);
  return addDays(start, Math.floor(Math.random() * days));
};

const pickRandom = <T,>(items: T[]): T => items[Math.floor(Math.random() * items.length)];

export async function main(userId: string, count: number = 100) {
  try {
    if (!userId) {
      throw new Error("معرف المستخدم مطلوب لإنشاء بيانات المصروفات.");
    }

    const user = await prisma.user.findUnique({ where: { id: userId } });

    if (!user) {
      throw new Error(`المستخدم ${userId} غير موجود.`);
    }

    const existingCategories = await prisma.category.findMany({ where: { userId } });
    const existingNames = new Set(existingCategories.map((category) => category.name.toLowerCase()));

    const categoriesToCreate = BASE_CATEGORIES.filter(
      (name) => !existingNames.has(name.toLowerCase()),
    );

    const createdCategories = await Promise.all(
      categoriesToCreate.map((name) =>
        prisma.category.create({
          data: { name, userId },
        }),
      ),
    );

    const categories = [...existingCategories, ...createdCategories];

    const fallbackCategory =
      categories[0] ||
      (await prisma.category.create({
        data: { name: "عام", userId },
      }));

    const transactions = Array.from({ length: Math.max(1, count) }).map((_, index) => {
      const isIncome = index % 8 === 0;
      const category = categories.length ? pickRandom(categories) : fallbackCategory;

      const value = isIncome ? randomBetween(500, 2500) : randomBetween(8, 180);
      const description = isIncome
        ? pickRandom(INCOME_DESCRIPTIONS)
        : pickRandom(EXPENSE_DESCRIPTIONS);

      return {
        userId,
        amount: value,
        description,
        categoryId: category?.id ?? null,
        type: isIncome ? "income" : "expense",
        source: "seed",
        createdAt: randomDateWithinDays(30),
      };
    });

    if (transactions.length) {
      const t = await prisma.expense.createMany({
        data: transactions,
      });
      console.log(`Added ${t.count} transactions for user ${userId}.`);
    }
  } catch (error) {
    console.error(error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

main("69946db8646c04688edc2ebc", 1000);
