import { PrismaClient } from "@/generated/prisma/client";
import { addDays, subDays } from "date-fns";
import "dotenv/config";


const prisma = new PrismaClient();

const BASE_CATEGORIES = [
  "Groceries",
  "Transportation",
  "Dining Out",
  "Utilities",
  "Entertainment",
  "Health",
  "Rent",
  "Education",
  "Savings",
  "Income",
];

const EXPENSE_DESCRIPTIONS = [
  "Weekly grocery run",
  "Coffee with friends",
  "Ride share to office",
  "Streaming subscription",
  "Utility bill",
  "Gym membership",
  "Medication refill",
  "Dinner date",
  "Online course",
  "Movie night",
];

const INCOME_DESCRIPTIONS = [
  "Monthly salary",
  "Freelance project",
  "Bonus payout",
  "Refund",
  "Investment return",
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
      throw new Error("userId is required to seed expenses.");
    }

    const user = await prisma.user.findUnique({ where: { id: userId } });

    if (!user) {
      throw new Error(`User ${userId} not found.`);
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
        data: { name: "General", userId },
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
      console.log(`Seeded ${t.count} transactions for user ${userId}.`);
    }

  } catch (error) {
    console.error(error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

// if (process.argv[1]?.includes("expense.seed.ts")) {
//   const [, , targetUserId, total] = process.argv;

//   main(targetUserId, total ? Number(total) : 100).catch((error) => {
//     console.error(error);
//     process.exit(1);
//   });
// }

main("696ba7b0e07cedc05c4de7f5", 1000);