import { config } from "dotenv";
import { prisma } from "@/lib/prisma";

// Load environment variables
config();

// Sample expense data templates
const expenseTemplates = [
  { description: "Grocery shopping", categoryHint: "Food" },
  { description: "Coffee at Starbucks", categoryHint: "Food" },
  { description: "Gas station", categoryHint: "Transportation" },
  { description: "Uber ride", categoryHint: "Transportation" },
  { description: "Netflix subscription", categoryHint: "Entertainment" },
  { description: "Gym membership", categoryHint: "Health" },
  { description: "Restaurant dinner", categoryHint: "Food" },
  { description: "Movie tickets", categoryHint: "Entertainment" },
  { description: "Electricity bill", categoryHint: "Utilities" },
  { description: "Internet bill", categoryHint: "Utilities" },
  { description: "Phone bill", categoryHint: "Utilities" },
  { description: "Clothing shopping", categoryHint: "Shopping" },
  { description: "Book purchase", categoryHint: "Education" },
  { description: "Medical checkup", categoryHint: "Health" },
  { description: "Haircut", categoryHint: "Personal Care" },
  { description: "Pet food", categoryHint: "Pets" },
  { description: "Car wash", categoryHint: "Transportation" },
  { description: "Parking fee", categoryHint: "Transportation" },
  { description: "Online course", categoryHint: "Education" },
  { description: "Concert tickets", categoryHint: "Entertainment" },
];

/**
 * Seeds random expenses for a specific user
 * @param userId - The ID of the user to seed expenses for
 * @param count - Number of expenses to generate
 * @param options - Additional options for seeding
 */
export async function seedExpenses(
  userId: string,
  count: number,
  options?: {
    minAmount?: number;
    maxAmount?: number;
    daysBack?: number;
    source?: string;
    type?: string;
    createCategories?: boolean;
  }
) {
  const {
    minAmount = 5,
    maxAmount = 500,
    daysBack = 90,
    source = "web",
    type = "expense",
    createCategories = true,
  } = options || {};

  try {
    // Verify user exists
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: { categories: true },
    });

    if (!user) {
      throw new Error(`User with ID ${userId} not found`);
    }

    console.log(`✓ Found user: ${user.name} (${user.email})`);

    // Create categories if they don't exist and createCategories is true
    let categoryMap: Map<string, string> = new Map();

    if (createCategories) {
      const categoryNames = [
        ...new Set(expenseTemplates.map((t) => t.categoryHint)),
      ];

      for (const categoryName of categoryNames) {
        const existingCategory = user.categories.find(
          (c) => c.name === categoryName
        );

        if (existingCategory) {
          categoryMap.set(categoryName, existingCategory.id);
        } else {
          const newCategory = await prisma.category.create({
            data: {
              name: categoryName,
              userId: user.id,
            },
          });
          categoryMap.set(categoryName, newCategory.id);
          console.log(`✓ Created category: ${categoryName}`);
        }
      }
    } else {
      // Map existing categories
      user.categories.forEach((cat) => {
        categoryMap.set(cat.name, cat.id);
      });
    }

    console.log(`\nGenerating ${count} expenses...`);

    // Generate expenses
    const expenses = [];
    const now = new Date();

    for (let i = 0; i < count; i++) {
      const template =
        expenseTemplates[Math.floor(Math.random() * expenseTemplates.length)];

      // Random amount between min and max
      const amount =
        Math.floor(Math.random() * (maxAmount - minAmount + 1)) + minAmount;

      // Random date within the last X days
      const randomDaysBack = Math.floor(Math.random() * daysBack);
      const createdAt = new Date(now);
      createdAt.setDate(createdAt.getDate() - randomDaysBack);

      const categoryId = categoryMap.get(template.categoryHint) || undefined;

      expenses.push({
        userId: user.id,
        amount,
        description: template.description,
        categoryId,
        source,
        type,
        createdAt,
        updatedAt: createdAt,
      });
    }

    // Bulk insert expenses
    const result = await prisma.expense.createMany({
      data: expenses,
    });

    console.log(`\n✓ Successfully created ${result.count} expenses!`);

    // Calculate and display statistics
    const totalAmount = expenses.reduce((sum, exp) => sum + exp.amount, 0);
    const avgAmount = totalAmount / expenses.length;

    console.log(`\nStatistics:`);
    console.log(`- Total amount: $${totalAmount.toFixed(2)}`);
    console.log(`- Average amount: $${avgAmount.toFixed(2)}`);
    console.log(`- Date range: ${daysBack} days`);

    return result;
  } catch (error) {
    console.error("Error seeding expenses:", error);
    throw error;
  }
}

/**
 * Clear all expenses for a specific user
 * @param userId - The ID of the user to clear expenses for
 */
export async function clearExpenses(userId: string) {
  try {
    const result = await prisma.expense.deleteMany({
      where: { userId },
    });

    console.log(`✓ Deleted ${result.count} expenses for user ${userId}`);
    return result;
  } catch (error) {
    console.error("Error clearing expenses:", error);
    throw error;
  }
}


// CLI execution
const args = process.argv.slice(2);

if (args.length < 2) {
  console.log(`
Usage: npm run seed:expenses <userId> <count> [options]

Arguments:
  userId    - The ID of the user to seed expenses for
  count     - Number of expenses to generate

Options:
  --min=<number>        Minimum expense amount (default: 5)
  --max=<number>        Maximum expense amount (default: 500)
  --days=<number>       Days back to generate expenses (default: 90)
  --source=<string>     Source of expenses (default: "web")
  --type=<string>       Type of expenses (default: "expense")
  --no-categories       Don't create categories if they don't exist
  --clear               Clear existing expenses before seeding

Examples:
  npm run seed:expenses 69516d36198bad32c3656633 50
  npm run seed:expenses 69516d36198bad32c3656633 100 --min=10 --max=1000 --days=180
  npm run seed:expenses 69516d36198bad32c3656633 0 --clear
  npm run seed:expenses 69516d36198bad32c3656633 100 --source=telegram --days=60
  `);
  process.exit(1);
}

const userId = args[0];
const count = parseInt(args[1], 10);

if (isNaN(count)) {
  console.error("Error: Count must be a valid number");
  process.exit(1);
}

// Parse options
const options: Parameters<typeof seedExpenses>[2] = {
  createCategories: true,
};

let shouldClear = false;

for (let i = 2; i < args.length; i++) {
  const arg = args[i];

  if (arg.startsWith("--min=")) {
    options.minAmount = parseInt(arg.split("=")[1], 10);
  } else if (arg.startsWith("--max=")) {
    options.maxAmount = parseInt(arg.split("=")[1], 10);
  } else if (arg.startsWith("--days=")) {
    options.daysBack = parseInt(arg.split("=")[1], 10);
  } else if (arg.startsWith("--source=")) {
    options.source = arg.split("=")[1];
  } else if (arg.startsWith("--type=")) {
    options.type = arg.split("=")[1];
  } else if (arg === "--no-categories") {
    options.createCategories = false;
  } else if (arg === "--clear") {
    shouldClear = true;
  }
}

// Execute seeding
(async () => {
  try {
    if (shouldClear) {
      await clearExpenses(userId);
    }

    if (count > 0) {
      await seedExpenses(userId, count, options);
    }

    await prisma.$disconnect();
    process.exit(0);
  } catch (error) {
    console.error("Fatal error:", error);
    await prisma.$disconnect();
    process.exit(1);
  }
})();
