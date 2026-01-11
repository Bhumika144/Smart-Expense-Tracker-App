import { Expense } from "@/storage/expenseStorage";

export const generateMonthlyReport = (
  expenses: Expense[],
  month: number,
  year: number,
  monthlyBudget: number
) => {
  const monthlyExpenses = expenses.filter(e => {
    const d = new Date(e.date);
    return d.getMonth() === month && d.getFullYear() === year;
  });

  const totalSpent = monthlyExpenses.reduce(
    (sum, e) => sum + e.amount,
    0
  );

  const categoryMap: Record<string, number> = {};
  monthlyExpenses.forEach(e => {
    categoryMap[e.category] =
      (categoryMap[e.category] || 0) + e.amount;
  });

  const topCategories = Object.entries(categoryMap)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3);

  const savingTip =
    totalSpent > monthlyBudget
      ? "Try reducing food & online shopping expenses."
      : "Great job! Consider investing your savings.";

  return {
    totalSpent,
    topCategories,
    budgetUsedPercent:
      (totalSpent / monthlyBudget) * 100,
    savingTip,
  };
};
