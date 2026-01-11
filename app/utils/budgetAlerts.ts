import { CategoryBudget } from "@/storage/budgetStorage";
import { Expense } from "@/storage/expenseStorage";

export type BudgetAlert = {
  category: string;
  status: "warning" | "exceeded";
  spent: number;
  budget: number;
};

export const checkBudgetAlerts = (
  categories: CategoryBudget[],
  expenses: Expense[]
): BudgetAlert[] => {
  const alerts: BudgetAlert[] = [];

  categories.forEach((cat) => {
    if (cat.budget <= 0) return;

    const spent = expenses
      .filter((e) => e.category === cat.name)
      .reduce((sum, e) => sum + e.amount, 0);

    const percent = spent / cat.budget;

    if (percent >= 1) {
      alerts.push({
        category: cat.name,
        status: "exceeded",
        spent,
        budget: cat.budget,
      });
    } else if (percent >= 0.8) {
      alerts.push({
        category: cat.name,
        status: "warning",
        spent,
        budget: cat.budget,
      });
    }
  });

  return alerts;
};
