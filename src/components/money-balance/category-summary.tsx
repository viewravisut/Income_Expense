"use client";

import { useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import type { Transaction } from "@/lib/types";

interface CategorySummaryProps {
  transactions: Transaction[];
}

const categoryEmojis: Record<string, string> = {
    "food": "🍔",
    "transport": "🚌",
    "transfer": "💸",
    "shopping": "🛍️",
    "entertainment": "🎭",
    "bills": "🧾",
    "income": "💰",
    "other": "✍️",
};

export function CategorySummary({ transactions }: CategorySummaryProps) {
  const { categorySummary, totalExpense } = useMemo(() => {
    const expenseTransactions = transactions.filter((t) => t.type === "expense");
    const totalExpense = expenseTransactions.reduce(
      (acc, t) => acc + t.amount,
      0
    );

    const expensesByCategory = expenseTransactions.reduce((acc, t) => {
      const category = t.category;
      if (!acc[category]) {
        acc[category] = 0;
      }
      acc[category] += t.amount;
      return acc;
    }, {} as Record<string, number>);

    const summary = Object.entries(expensesByCategory)
      .map(([category, amount]) => ({
        category,
        amount,
        percentage: totalExpense > 0 ? (amount / totalExpense) * 100 : 0,
      }))
      .sort((a, b) => b.amount - a.amount);

    return { categorySummary: summary, totalExpense };
  }, [transactions]);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("th-TH", {
      style: "currency",
      currency: "THB",
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    }).format(amount);
  };
  
  const getCategoryDisplay = (category: string) => {
    const lowerCaseCategory = category.toLowerCase();
    const emoji = categoryEmojis[lowerCaseCategory] || categoryEmojis['other'];
    return `${emoji} ${category}`;
}

  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-headline text-2xl">
          Expense Breakdown
        </CardTitle>
      </CardHeader>
      <CardContent>
        {totalExpense > 0 ? (
          <div className="space-y-4">
            {categorySummary.map((item) => (
              <div key={item.category}>
                <div className="flex justify-between items-center mb-1">
                  <span className="font-medium capitalize">{getCategoryDisplay(item.category)}</span>
                  <span className="text-sm text-muted-foreground">
                    {formatCurrency(item.amount)} ({item.percentage.toFixed(1)}%)
                  </span>
                </div>
                <Progress value={item.percentage} />
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center text-muted-foreground py-16">
            <p>No expense data to display.</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
