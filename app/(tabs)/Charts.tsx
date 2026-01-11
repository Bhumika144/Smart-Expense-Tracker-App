import { Expense, getExpenses } from "@/storage/expenseStorage";
import { useFocusEffect } from "expo-router";
import React, { useCallback, useState } from "react";
import {
  Dimensions,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { BarChart, PieChart } from "react-native-chart-kit";

const screenWidth = Dimensions.get("window").width;

type RangeType = "TODAY" | "WEEK" | "MONTH" | "ALL";

export default function ChartsScreen() {
  const [range, setRange] = useState<RangeType>("MONTH");
  const [categoryTotals, setCategoryTotals] = useState<
    { name: string; amount: number }[]
  >([]);

  useFocusEffect(
    useCallback(() => {
      loadExpenses();
    }, [range])
  );

  const loadExpenses = async () => {
    const expenses = await getExpenses();
    const filtered = filterByRange(expenses);
    calculateCategoryTotals(filtered);
  };

  const filterByRange = (expenses: Expense[]) => {
    const now = new Date();

    return expenses.filter((expense) => {
      const expenseDate = new Date(expense.date);

      if (range === "TODAY") {
        return expenseDate.toDateString() === now.toDateString();
      }

      if (range === "WEEK") {
        const diff =
          (now.getTime() - expenseDate.getTime()) /
          (1000 * 60 * 60 * 24);
        return diff <= 7;
      }

      if (range === "MONTH") {
        return (
          expenseDate.getMonth() === now.getMonth() &&
          expenseDate.getFullYear() === now.getFullYear()
        );
      }

      return true; // ALL
    });
  };

  const calculateCategoryTotals = (expenses: Expense[]) => {
    const totals: Record<string, number> = {};

    expenses.forEach((expense) => {
      totals[expense.category] =
        (totals[expense.category] || 0) + expense.amount;
    });

    const result = Object.keys(totals).map((key) => ({
      name: key,
      amount: totals[key],
    }));

    setCategoryTotals(result);
  };

  const pieData = categoryTotals.map((item, index) => ({
    name: item.name,
    population: item.amount,
    color: chartColors[index % chartColors.length],
    legendFontColor: "#555",
    legendFontSize: 14,
  }));

  const barData = {
    labels: categoryTotals.map((item) => item.name),
    datasets: [
      {
        data: categoryTotals.map((item) => item.amount),
      },
    ],
  };

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>Expense Summary</Text>

      {/* RANGE SELECTOR */}
      <View style={styles.rangeRow}>
        {["TODAY", "WEEK", "MONTH", "ALL"].map((r) => (
          <Text
            key={r}
            style={[
              styles.rangeBtn,
              range === r && styles.activeRange,
            ]}
            onPress={() => setRange(r as RangeType)}
          >
            {r}
          </Text>
        ))}
      </View>

      {/* PIE CHART */}
      <Text style={styles.chartTitle}>Category-wise Pie Chart</Text>
      {pieData.length > 0 ? (
        <PieChart
          data={pieData}
          width={screenWidth - 32}
          height={220}
          chartConfig={chartConfig}
          accessor="population"
          backgroundColor="transparent"
          paddingLeft="15"
          absolute
        />
      ) : (
        <Text style={styles.empty}>No expenses to display</Text>
      )}

      {/* BAR CHART */}
      <Text style={styles.chartTitle}>Category-wise Bar Chart</Text>
      {barData.labels.length > 0 ? (
        <BarChart
          data={barData}
          width={screenWidth - 32}
          height={220}
          chartConfig={chartConfig}
          verticalLabelRotation={30}
          fromZero
          yAxisLabel=""
          yAxisSuffix=""
        />
      ) : (
        <Text style={styles.empty}>No expenses to display</Text>
      )}
    </ScrollView>
  );
}

const chartColors = [
  "#FF6384",
  "#36A2EB",
  "#FFCE56",
  "#8AFF33",
  "#FF33F6",
  "#33FFF0",
  "#FF8633",
];

const chartConfig = {
  backgroundGradientFrom: "#fff",
  backgroundGradientTo: "#fff",
  color: (opacity: number = 1) => `rgba(0,0,0,${opacity})`,
  strokeWidth: 2,
  barPercentage: 0.6,
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: "#fff",
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 12,
    textAlign: "center",
  },
  rangeRow: {
    flexDirection: "row",
    justifyContent: "space-around",
    marginBottom: 16,
  },
  rangeBtn: {
    paddingVertical: 6,
    paddingHorizontal: 14,
    borderRadius: 20,
    backgroundColor: "#eee",
    fontSize: 14,
  },
  activeRange: {
    backgroundColor: "#0284c7",
    color: "#fff",
  },
  chartTitle: {
    fontSize: 18,
    fontWeight: "600",
    marginTop: 16,
    marginBottom: 8,
    textAlign: "center",
  },
  empty: {
    textAlign: "center",
    color: "gray",
    marginVertical: 16,
  },
});
