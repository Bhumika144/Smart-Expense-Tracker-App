import * as Print from "expo-print";
import * as Sharing from "expo-sharing";

export const generateAndSharePDF = async (report: any) => {
  const html = `
    <html>
      <body style="font-family: Arial; padding: 20px;">
        <h1>Monthly Expense Report</h1>

        <p><b>Total Spent:</b> ₹${report.totalSpent}</p>
        <p><b>Budget Used:</b> ${report.budgetUsedPercent.toFixed(1)}%</p>

        <h3>Top Categories</h3>
        <ul>
          ${report.topCategories
            .map(
              ([cat, amt]: any) =>
                `<li>${cat}: ₹${amt}</li>`
            )
            .join("")}
        </ul>

        <h3>Saving Tip</h3>
        <p>${report.savingTip}</p>
      </body>
    </html>
  `;

  const pdf = await Print.printToFileAsync({
    html,
  });

  await Sharing.shareAsync(pdf.uri);
};
