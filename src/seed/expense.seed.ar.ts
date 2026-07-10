import { initBaseCategoriesForUser } from "@/controllers/expenses.controller";
import { PrismaClient } from "@prisma/client";
import { addDays, subDays } from "date-fns";
import "dotenv/config";

const prisma = new PrismaClient()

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

export async function main(userId: string, count: number = 100, removeOld: boolean = false) {
  try {
    if (!userId) {
      throw new Error("معرف المستخدم مطلوب لإنشاء بيانات المصروفات.");
    }

    const user = await prisma.user.findUnique({ where: { id: userId } });

    if (!user) {
      throw new Error(`المستخدم ${userId} غير موجود.`);
    }

    if (removeOld) {
      await prisma.expense.deleteMany({ where: { userId } });
      await prisma.category.deleteMany({ where: { userId } });
    }

    let categories = await prisma.category.findMany({ where: { userId } });
    if (!categories.length) {
      await initBaseCategoriesForUser(user.id);
      categories = await prisma.category.findMany({ where: { userId } });
    }


    const transactions = Array.from({ length: Math.max(1, count) }).map((_, index) => {
      const isIncome = index % 8 === 0;
      const category = categories.length ? pickRandom(categories) : null;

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

main("6a4d4063db6aa7bab44fc43b", 1000, true);
