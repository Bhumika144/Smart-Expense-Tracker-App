import { deleteExpense, Expense, getExpenses } from "@/storage/expenseStorage";
import { useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import {
  Alert,
  SectionList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

export default function HomeScreen() {
  const [expenses, setExpenses] = useState<Expense[]>([]);

  const loadExpenses = async () => {
    const data = await getExpenses();
    setExpenses(data);
  };

  // Reload when screen is focused
  useFocusEffect(
    useCallback(() => {
      loadExpenses();
    }, [])
  );

  // 🔥 DELETE HANDLER
  const handleDelete = (id: string) => {
    Alert.alert(
      "Delete Expense",
      "Are you sure you want to delete this expense?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            await deleteExpense(id);
            loadExpenses();
          },
        },
      ]
    );
  };

  // RENDER EACH EXPENSE
  const renderItem = ({ item }: { item: Expense }) => (
    <TouchableOpacity
      onLongPress={() => handleDelete(item.id)}
      activeOpacity={0.8}
    >
      <View style={styles.item}>
        <Text style={styles.emoji}>{item.emoji}</Text>

        <View style={{ flex: 1 }}>
          <Text style={styles.category}>{item.category}</Text>
          {item.note ? <Text style={styles.note}>{item.note}</Text> : null}
        </View>

        <Text style={styles.amount}>₹{item.amount}</Text>
      </View>
    </TouchableOpacity>
  );

  // GET LABEL FOR DATE
  const getDateLabel = (dateString: string) => {
    const expenseDate = new Date(dateString);
    const today = new Date();
    const yesterday = new Date();
    yesterday.setDate(today.getDate() - 1);

    if (
      expenseDate.getFullYear() === today.getFullYear() &&
      expenseDate.getMonth() === today.getMonth() &&
      expenseDate.getDate() === today.getDate()
    ) {
      return "Today";
    } else if (
      expenseDate.getFullYear() === yesterday.getFullYear() &&
      expenseDate.getMonth() === yesterday.getMonth() &&
      expenseDate.getDate() === yesterday.getDate()
    ) {
      return "Yesterday";
    } else {
      return "Older";
    }
  };

  // GROUP EXPENSES INTO SECTIONS WITH TOTALS
  const getSections = (expenses: Expense[]) => {
    const sections: { title: string; data: Expense[]; total: number }[] = [
      { title: "Today", data: [], total: 0 },
      { title: "Yesterday", data: [], total: 0 },
      { title: "Older", data: [], total: 0 },
    ];

    expenses.forEach((expense) => {
      const label = getDateLabel(expense.date);
      const section = sections.find((s) => s.title === label);
      if (section) {
        section.data.push(expense);
        section.total += Number(expense.amount);
      }
    });

    // Sort each section by date descending (latest first)
    sections.forEach((section) => {
      section.data.sort(
        (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
      );
    });

    return sections.filter((s) => s.data.length > 0);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>My Expenses</Text>

      {expenses.length === 0 ? (
        <Text style={styles.empty}>No expenses yet 👀</Text>
      ) : (
        <SectionList
          sections={getSections(expenses)}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          renderSectionHeader={({ section: { title, total } }) => (
            <View style={styles.sectionHeaderContainer}>
              <Text style={styles.sectionHeader}>{title}</Text>
              <Text style={styles.sectionTotal}>₹{total}</Text>
            </View>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 16,
  },
  empty: {
    textAlign: "center",
    marginTop: 40,
    color: "gray",
  },
  sectionHeaderContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 16,
    marginBottom: 8,
  },
  sectionHeader: {
    fontSize: 18,
    fontWeight: "bold",
  },
  sectionTotal: {
    fontSize: 16,
    fontWeight: "600",
    color: "green",
  },
  item: {
    flexDirection: "row",
    alignItems: "center",
    padding: 12,
    backgroundColor: "#f5f5f5",
    borderRadius: 10,
    marginBottom: 10,
  },
  emoji: {
    fontSize: 24,
    marginRight: 10,
  },
  category: {
    fontSize: 16,
    fontWeight: "600",
  },
  note: {
    fontSize: 12,
    color: "gray",
  },
  amount: {
    fontSize: 16,
    fontWeight: "bold",
  },
});
