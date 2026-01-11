import { router } from "expo-router";
import { useEffect, useState } from "react";
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

import {
  CategoryBudget,
  getCategoryBudgets,
} from "@/storage/budgetStorage";
import { addExpense, Expense, getExpenses } from "@/storage/expenseStorage";
import { checkBudgetAlerts } from "@/utils/budgetAlerts";

export default function AddExpenseScreen() {
  const [amount, setAmount] = useState("");
  const [note, setNote] = useState("");
  const [categories, setCategories] = useState<CategoryBudget[]>([]);
  const [selected, setSelected] = useState<CategoryBudget | null>(null);

  useEffect(() => {
    loadCategories();
  }, []);

  const loadCategories = async () => {
    const cats = await getCategoryBudgets();
    setCategories(cats);
    setSelected(cats[0] ?? null);
  };

  const saveHandler = async () => {
    if (!amount || !selected) return;

    const expense: Expense = {
      id: Date.now().toString(),
      amount: Number(amount),
      category: selected.name,
      emoji: selected.icon,
      note,
      date: new Date().toISOString().split("T")[0],
    };

    await addExpense(expense);

    // 🔔 CHECK ALERTS AFTER ADD
    const expenses = await getExpenses();
    const alerts = checkBudgetAlerts(categories, expenses);

    alerts.forEach((a) => {
      Alert.alert(
        a.status === "exceeded" ? "🚨 Budget Exceeded" : "⚠️ Budget Warning",
        `${a.category}: ₹${a.spent} / ₹${a.budget}`
      );
    });

    router.back();
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Add Expense</Text>

      {/* Amount */}
      <View style={styles.card}>
        <Text style={styles.label}>Amount</Text>
        <TextInput
          placeholder="₹ 0.00"
          keyboardType="numeric"
          value={amount}
          onChangeText={setAmount}
          style={styles.input}
        />
      </View>

      {/* Note */}
      <View style={styles.card}>
        <Text style={styles.label}>Note</Text>
        <TextInput
          placeholder="Optional note"
          value={note}
          onChangeText={setNote}
          style={styles.input}
        />
      </View>

      {/* Categories */}
      <Text style={styles.sectionTitle}>Category</Text>
      <View style={styles.categoryRow}>
        {categories.map((c) => (
          <TouchableOpacity
            key={c.id}
            style={[
              styles.categoryPill,
              selected?.id === c.id && styles.activeCategory,
            ]}
            onPress={() => setSelected(c)}
          >
            <Text style={styles.emoji}>{c.icon}</Text>
            <Text>{c.name}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Save */}
      <TouchableOpacity
        style={[
          styles.saveBtn,
          !amount && { opacity: 0.5 },
        ]}
        onPress={saveHandler}
        disabled={!amount}
      >
        <Text style={styles.saveText}>Save Expense</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
    paddingBottom: 40,
  },
  title: {
    fontSize: 26,
    fontWeight: "700",
    marginBottom: 20,
  },
  card: {
    backgroundColor: "#fff",
    padding: 14,
    borderRadius: 12,
    marginBottom: 12,
    elevation: 2,
  },
  label: {
    fontSize: 14,
    color: "#555",
    marginBottom: 6,
  },
  input: {
    fontSize: 18,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "600",
    marginVertical: 12,
  },
  categoryRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  categoryPill: {
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#ddd",
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  activeCategory: {
    backgroundColor: "#e0f2fe",
    borderColor: "#0284c7",
  },
  emoji: {
    fontSize: 18,
  },
  saveBtn: {
    marginTop: 30,
    backgroundColor: "#0284c7",
    padding: 16,
    borderRadius: 14,
  },
  saveText: {
    color: "#fff",
    textAlign: "center",
    fontSize: 16,
    fontWeight: "600",
  },
});
