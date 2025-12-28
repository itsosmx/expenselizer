import { prisma } from "@/lib/prisma";

const expenseRegex = /^(\d+(\.\d{1,2})?),\s*([a-zA-Z\s]+)(,\s*(.+))?$/;
const incomeRegex = /^(\d+(\.\d{1,2})?),\s*([a-zA-Z\s]+)(,\s*(.+))?$/;

export async function addExpenseEntry(userId: string, text: string, type: "expense" | "income" = 'expense', source: string = 'telegram') {
  try {
    let match = text.match(expenseRegex);
    if (type === 'income') {
      match = text.match(incomeRegex);
    }

    if (!match) {
      throw new Error('Invalid expense format');
    }
    const amount = Number.parseFloat(match[1]);
    const category = match[3].trim();
    const description = match[5] ? match[5].trim() : '';

    let categoryData = await prisma.category.findFirst({
      where: { userId, AND: [{ name: { contains: category, mode: "insensitive" } }] }
    });

    if (!categoryData) {
      categoryData = await prisma.category.create({
        data: {
          name: category,
          userId,
        }
      });
    }

    await prisma.expense.create({
      data: {
        amount,
        description,
        userId,
        type,
        source,
        categoryId: categoryData.id
      }
    });


  } catch (error) {
    console.error("Error adding expense entry:", error);
  }
}