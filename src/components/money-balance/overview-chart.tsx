"use client"

import { useMemo } from "react"
import { Bar, BarChart, XAxis, YAxis } from "recharts"
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
    ChartContainer,
    ChartTooltip,
    ChartTooltipContent,
    ChartConfig,
  } from "@/components/ui/chart"
import { Transaction } from "@/lib/types"

interface OverviewChartProps {
  transactions: Transaction[];
}

const chartConfig = {
    income: {
      label: "Income",
      color: "hsl(var(--chart-2))",
    },
    expense: {
      label: "Expense",
      color: "hsl(var(--chart-1))",
    },
  } satisfies ChartConfig

export function OverviewChart({ transactions }: OverviewChartProps) {
    const chartData = useMemo(() => {
        const dailyData: { [date: string]: { income: number; expense: number } } = {};
    
        transactions.forEach((t) => {
          const date = new Date(t.date).toLocaleDateString('en-CA'); // YYYY-MM-DD
          if (!dailyData[date]) {
            dailyData[date] = { income: 0, expense: 0 };
          }
          if (t.type === "income") {
            dailyData[date].income += t.amount;
          } else {
            dailyData[date].expense += t.amount;
          }
        });
    
        return Object.entries(dailyData)
            .map(([date, { income, expense }]) => ({
                date: new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
                income,
                expense,
            }))
            .sort((a,b) => new Date(a.date).getTime() - new Date(b.date).getTime());
      }, [transactions]);


  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("th-TH", {
      style: "currency",
      currency: "THB",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-headline text-2xl">Income vs Expense</CardTitle>
      </CardHeader>
      <CardContent>
        {transactions.length > 0 ? (
            <ChartContainer config={chartConfig} className="min-h-[200px] w-full">
                <BarChart accessibilityLayer data={chartData} margin={{ top: 20 }}>
                    <XAxis
                        dataKey="date"
                        tickLine={false}
                        tickMargin={10}
                        axisLine={false}
                    />
                    <YAxis tickFormatter={(tick) => formatCurrency(tick as number)} />
                    <ChartTooltip
                        cursor={false}
                        content={<ChartTooltipContent 
                            formatter={(value) => formatCurrency(value as number)} 
                            indicator="dot"
                        />}
                    />
                    <Bar dataKey="income" fill="var(--color-income)" radius={4} />
                    <Bar dataKey="expense" fill="var(--color-expense)" radius={4} />
                </BarChart>
            </ChartContainer>
        ) : (
            <div className="text-center text-muted-foreground py-16">
                <p>No data available for the chart.</p>
            </div>
        )}
      </CardContent>
    </Card>
  )
}
