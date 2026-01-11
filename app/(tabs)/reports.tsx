import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Button,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { getMonthlyBudget } from "@/storage/budgetStorage";
import { getExpenses } from "@/storage/expenseStorage";

import { generateAndSharePDF } from "@/reports/generatePDF";
import { generateMonthlyReport } from "@/utils/reportUtils";

type Report = {
  totalSpent: number;
  topCategories: [string, number][];
  budgetUsedPercent: number;
  savingTip: string;
};

export default function ReportsScreen() {
  const [report, setReport] = useState<Report | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadReport();
  }, []);

  const loadReport = async () => {
    setLoading(true);

    try {
      const expenses = await getExpenses();
      const budget = await getMonthlyBudget();

      // SAFETY FALLBACKS
      const safeExpenses = Array.isArray(expenses) ? expenses : [];
      const safeBudget =
        typeof budget === "number" && budget > 0 ? budget : 1;

      const now = new Date();

      const data = generateMonthlyReport(
        safeExpenses,
        now.getMonth(),
        now.getFullYear(),
        safeBudget
      );

      setReport(data);
    } catch (err) {
      console.log("Report Error:", err);

      // FINAL FALLBACK (never blank screen)
      setReport({
        totalSpent: 0,
        topCategories: [],
        budgetUsedPercent: 0,
        savingTip: "Start tracking your expenses to see reports.",
      });
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" />
        <Text>Generating report...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>📊 Monthly Report</Text>

      <View style={styles.card}>
        <Text style={styles.label}>Total Spent</Text>
        <Text style={styles.value}>₹{report?.totalSpent}</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.label}>Budget Used</Text>
        <Text style={styles.value}>
          {report?.budgetUsedPercent.toFixed(1)}%
        </Text>
      </View>

      <Text style={styles.sub}>Top Categories</Text>

      {report?.topCategories.length === 0 ? (
        <Text style={styles.muted}>No category data</Text>
      ) : (
        report?.topCategories.map(([cat, amt]) => (
          <Text key={cat} style={styles.row}>
            • {cat}: ₹{amt}
          </Text>
        ))
      )}

      <Text style={styles.sub}>Saving Tip</Text>
      <Text style={styles.tip}>{report?.savingTip}</Text>

      <View style={{ marginTop: 20 }}>
        <Button
          title="Download / Share PDF"
          onPress={() => generateAndSharePDF(report)}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
    backgroundColor: "#f8fafc",
    flex: 1,
  },

  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },

  title: {
    fontSize: 22,
    fontWeight: "bold",
    marginBottom: 16,
  },

  sub: {
    marginTop: 16,
    fontSize: 16,
    fontWeight: "600",
  },

  card: {
    backgroundColor: "#ffffff",
    padding: 14,
    borderRadius: 10,
    marginBottom: 10,
    elevation: 2,
  },

  label: {
    color: "#6b7280",
    fontSize: 13,
  },

  value: {
    fontSize: 18,
    fontWeight: "bold",
    marginTop: 4,
  },

  row: {
    marginTop: 6,
    fontSize: 15,
  },

  tip: {
    marginTop: 6,
    fontStyle: "italic",
  },

  muted: {
    color: "#6b7280",
    marginTop: 6,
  },
});
