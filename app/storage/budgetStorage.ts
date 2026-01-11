import AsyncStorage from "@react-native-async-storage/async-storage";

/* ================= TYPES ================= */

export type CategoryBudget = {
  id: string;
  name: string;
  icon: string;
  budget: number;
};

/* ================= STORAGE KEY ================= */

const BUDGET_KEY = "CATEGORY_BUDGETS";

/* ================= FUNCTIONS ================= */

// Get all category budgets
export const getCategoryBudgets = async (): Promise<CategoryBudget[]> => {
  try {
    const data = await AsyncStorage.getItem(BUDGET_KEY);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error("Error getting category budgets:", error);
    return [];
  }
};

// Save all category budgets
export const saveCategoryBudgets = async (
  budgets: CategoryBudget[]
) => {
  try {
    await AsyncStorage.setItem(BUDGET_KEY, JSON.stringify(budgets));
  } catch (error) {
    console.error("Error saving category budgets:", error);
  }
};
