"use server";

import {
  suggestBudgetAdjustments,
  type SuggestBudgetAdjustmentsInput,
} from "@/ai/flows/suggest-budget-adjustments";
import type { Transaction } from "@/lib/types";

export async function getAISuggestions(
  transactions: Transaction[]
): Promise<string> {
  if (transactions.length === 0) {
    return "Not enough data to provide suggestions. Please add some transactions first.";
  }

  const income = transactions
    .filter((t) => t.type === "income")
    .reduce((sum, t) => sum + t.amount, 0);

  const expensesByCategory = transactions
    .filter((t) => t.type === "expense")
    .reduce((acc, t) => {
      const category = t.category.toLowerCase();
      acc[category] = (acc[category] || 0) + t.amount;
      return acc;
    }, {} as Record<string, number>);

  const expenses = Object.entries(expensesByCategory).map(
    ([category, amount]) => ({ category, amount })
  );

  if (income === 0) {
    return "Please add your income to get personalized budget suggestions.";
  }

  if (expenses.length === 0) {
    return "No expenses recorded. Add some expenses to get suggestions on how to manage your budget.";
  }
  
  const input: SuggestBudgetAdjustmentsInput = { income, expenses };

  try {
    const result = await suggestBudgetAdjustments(input);
    return result.suggestions;
  } catch (error) {
    console.error("AI suggestion error:", error);
    return "Sorry, I was unable to generate suggestions at this time. Please try again later.";
  }
}
