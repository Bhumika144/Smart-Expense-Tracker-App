
import { getExpenses } from "@/storage/expenseStorage";
import { checkBudgetAlerts } from "@/utils/budgetAlerts";
import { useEffect, useState } from "react";
import {
  Alert,
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";


import { DEFAULT_CATEGORIES } from "@/constants/budgetCategories";
import {
  CategoryBudget,
  getCategoryBudgets,
  saveCategoryBudgets,
} from "@/storage/budgetStorage";

import AddCategoryModal from "@/components/AddCategoryModal";
import BudgetModal from "@/components/BudgetModal";

export default function Budget() {
  const [categories, setCategories] = useState<CategoryBudget[]>([]);
  const [selected, setSelected] = useState<CategoryBudget | null>(null);
  const [showAdd, setShowAdd] = useState(false);


 useEffect(() => {
  loadBudgets().then(runAlertsCheck);
}, []);


  const loadBudgets = async () => {
    const stored = await getCategoryBudgets();
    if (stored.length === 0) {
      setCategories(DEFAULT_CATEGORIES);
      saveCategoryBudgets(DEFAULT_CATEGORIES);
    } else {
      setCategories(stored);
    }
  };

  const runAlertsCheck = async () => {
  const expenses = await getExpenses();
  const alerts = checkBudgetAlerts(categories, expenses);

  alerts.forEach((a) => {
    if (a.status === "exceeded") {
      Alert.alert(
        "🚨 Budget Exceeded",
        `${a.category}: ₹${a.spent} / ₹${a.budget}`
      );
    } else {
      Alert.alert(
        "⚠️ Budget Warning",
        `${a.category}: ₹${a.spent} / ₹${a.budget}`
      );
    }
  });
};


  const addCategory = async (category: CategoryBudget) => {
    const updated = [...categories, category];
    setCategories(updated);
    await saveCategoryBudgets(updated);
    setShowAdd(false);
  };


  const saveBudget = async (amount: number) => {
    const updated = categories.map((c) =>
      c.id === selected?.id ? { ...c, budget: amount } : c
    );

    setCategories(updated);
    await saveCategoryBudgets(updated);
    setSelected(null);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Set Your Budget</Text>
      <FlatList
        data={categories}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Text style={styles.icon}>{item.icon}</Text>

            <View style={{ flex: 1 }}>
              <Text style={styles.name}>{item.name}</Text>
              <Text style={styles.amount}>₹ {item.budget}</Text>
            </View>

            <TouchableOpacity
              style={styles.setBtn}
              onPress={() => setSelected(item)}
            >
              <Text style={{ color: "#fff" }}>Set</Text>
            </TouchableOpacity>
          </View>
        )}
      />

      {/* ADD CATEGORY (NEXT STEP) */}
      <TouchableOpacity
        style={styles.addBtn}
        onPress={() => setShowAdd(true)}
      >

        <Text style={{ fontSize: 30, color: "#fff" }}>+</Text>
      </TouchableOpacity>

      <BudgetModal
        visible={!!selected}
        category={selected}
        onSave={saveBudget}
        onClose={() => setSelected(null)}
      />
      <AddCategoryModal
  visible={showAdd}
  onAdd={addCategory}
  onClose={() => setShowAdd(false)}
/>

    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },
  card: {
    flexDirection: "row",
    alignItems: "center",
    padding: 14,
    backgroundColor: "#fff",
    borderRadius: 12,
    marginBottom: 10,
    elevation: 2,
  },
  title: { fontSize: 24, fontWeight: "bold", marginBottom: 20 },
  icon: { fontSize: 28, marginRight: 12 },
  name: { fontSize: 18, fontWeight: "600" },
  amount: { color: "#666" },
  setBtn: {
    backgroundColor: "#4f46e5",
    padding: 10,
    borderRadius: 8,
  },
  addBtn: {
    position: "absolute",
    right: 20,
    bottom: 30,
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: "#4f46e5",
    alignItems: "center",
    justifyContent: "center",
  },
});
