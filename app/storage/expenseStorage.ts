import AsyncStorage from "@react-native-async-storage/async-storage";

/* ---------------- TYPES ---------------- */

export type Expense = {
  id: string;
  amount: number;
  category: string;
  emoji: string;
  note?: string;
  date: string;
};

/* ------------- STORAGE KEY ------------- */

const EXPENSES_KEY = "expenses";

/* ----------- GET ALL EXPENSES ----------- */

export const getExpenses = async (): Promise<Expense[]> => {
  try {
    const data = await AsyncStorage.getItem(EXPENSES_KEY);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error("Error loading expenses", error);
    return [];
  }
};

/* ----------- SAVE ALL EXPENSES ---------- */

export const saveExpenses = async (expenses: Expense[]) => {
  try {
    await AsyncStorage.setItem(EXPENSES_KEY, JSON.stringify(expenses));
  } catch (error) {
    console.error("Error saving expenses", error);
  }
};

/* ----------- ADD NEW EXPENSE ------------ */

export const addExpense = async (expense: Expense) => {
  const existing = await getExpenses();
  const updated = [expense, ...existing];
  await saveExpenses(updated);
};

/* ----------- DELETE EXPENSE ------------- */

export const deleteExpense = async (id: string) => {
  const existing = await getExpenses();
  const updated = existing.filter((e) => e.id !== id);
  await saveExpenses(updated);
};
