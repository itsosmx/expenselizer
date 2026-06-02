import { prisma } from "@/lib/prisma";

const REGEX = /^\s*(\d+)\s*,\s*(.+)$/

export function extractExpenseEntries(text: string): { amount: number; description?: string }[] {
  const lines = text.split('\n');
  const entries: { amount: number; description?: string }[] = [];
  for (const line of lines) {
    const match = line.match(REGEX);
    if (match) {
      const amount = Number.parseFloat(match[1]);
      const description = match[2].trim();
      entries.push({ amount, description });
    }
  }
  return entries;
}

type IExpenseEntryProps = {
  amount: number;
  description?: string;
  userId: string;
  categoryId: string;
  type: "expense" | "income";
  source?: string;
}
export async function addExpenseEntry({ amount, description, userId, categoryId, type, source }: IExpenseEntryProps) {
  try {

    await prisma.expense.create({
      data: {
        amount,
        description,
        userId,
        type,
        source,
        categoryId
      }
    });


  } catch (error) {
    console.error("Error adding expense entry:", error);
  }
}


export async function initBaseCategoriesForUser(userId: string) {
  try {
    const BASE_CATEGORIES = ["Food", "Transport", "Utilities", "Entertainment", "Health", "Education", "Shopping", "Travel", "Miscellaneous"];
    const BASE_CATEGORIES_AR = ["طعام", "مواصلات", "فواتير", "ترفيه", "صحة", "تعليم", "تسوق", "سفر", "متفرقات"];

    await prisma.category.createMany({
      data: BASE_CATEGORIES.map((name, index) => ({ name, arabicName: BASE_CATEGORIES_AR[index], userId })),
    })

  } catch (error) {
    console.error("Error initializing base categories for user:", error);
  }
}