"use client";

import { useState, useMemo, useEffect, useRef } from "react";
import { PiggyBank, Calendar, Sun, Moon, ChevronLeft, ChevronRight } from "lucide-react";
import { useTheme } from "next-themes";
import { format, startOfMonth, endOfMonth, isWithinInterval, subMonths, addMonths } from "date-fns";

import { TransactionForm } from "@/components/money-balance/transaction-form";
import { TransactionTable } from "@/components/money-balance/transaction-table";
import { AIBudgetTool } from "@/components/money-balance/ai-budget-tool";
import { ProfileSwitcher } from "@/components/money-balance/profile-switcher";
import { DownloadPDFButton } from "@/components/money-balance/download-pdf-button";
import type { Transaction, Profile } from "@/lib/types";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { OverviewChart } from "@/components/money-balance/overview-chart";
import { CategorySummary } from "@/components/money-balance/category-summary";

export default function Home() {
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [currentProfileId, setCurrentProfileId] = useState<string | null>(null);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [isClient, setIsClient] = useState(false);
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());

  const { setTheme, theme } = useTheme();

  useEffect(() => {
    setIsClient(true);
  }, []);

  useEffect(() => {
    if (!isClient) return;

    const storedProfiles = localStorage.getItem("profiles");
    if (storedProfiles) {
      const initialProfiles = JSON.parse(storedProfiles);
      setProfiles(initialProfiles);

      const storedProfileId = localStorage.getItem("currentProfileId");
      if (storedProfileId) {
        const parsedProfileId = JSON.parse(storedProfileId);
        if (initialProfiles.some((p: Profile) => p.id === parsedProfileId)) {
          setCurrentProfileId(parsedProfileId);
        } else if (initialProfiles.length > 0) {
          setCurrentProfileId(initialProfiles[0].id);
        }
      } else if (initialProfiles.length > 0) {
        setCurrentProfileId(initialProfiles[0].id);
      }
    }
  }, [isClient]);
  
  useEffect(() => {
    if (isClient) {
      if (profiles.length > 0) {
        localStorage.setItem("profiles", JSON.stringify(profiles));
      } else {
        localStorage.removeItem("profiles");
      }
    }
  }, [profiles, isClient]);

  useEffect(() => {
    if (isClient && currentProfileId) {
      localStorage.setItem("currentProfileId", JSON.stringify(currentProfileId));
      const storedTransactions = localStorage.getItem(
        `transactions_${currentProfileId}`
      );
      setTransactions(storedTransactions ? JSON.parse(storedTransactions) : []);
    } else if (isClient) {
      setTransactions([]);
      localStorage.removeItem("currentProfileId");
    }
  }, [currentProfileId, isClient]);

  useEffect(() => {
    if (isClient && currentProfileId) {
      localStorage.setItem(
        `transactions_${currentProfileId}`,
        JSON.stringify(transactions)
      );
    }
  }, [transactions, currentProfileId, isClient]);

  const addTransaction = (transaction: Omit<Transaction, "id" | "date">) => {
    setTransactions((prev) => [
      ...prev,
      {
        ...transaction,
        id: crypto.randomUUID(),
        date: new Date().toISOString(),
      },
    ]);
  };

  const deleteTransaction = (id: string) => {
    setTransactions((prev) => prev.filter((t) => t.id !== id));
  };

  const createProfile = (name: string) => {
    const newProfile: Profile = { id: crypto.randomUUID(), name };
    setProfiles((prev) => [...prev, newProfile]);
    setCurrentProfileId(newProfile.id);
  };

  const selectProfile = (id: string) => {
    setCurrentProfileId(id);
  };
  
  const monthlyTransactions = useMemo(() => {
    const start = startOfMonth(selectedDate);
    const end = endOfMonth(selectedDate);
    return transactions.filter(t => isWithinInterval(new Date(t.date), { start, end }));
  }, [transactions, selectedDate]);

  const { income, expense, balance } = useMemo(() => {
    const income = monthlyTransactions
      .filter((t) => t.type === "income")
      .reduce((acc, t) => acc + t.amount, 0);
    const expense = monthlyTransactions
      .filter((t) => t.type === "expense")
      .reduce((acc, t) => acc + t.amount, 0);
    const balance = income - expense;
    return { income, expense, balance };
  }, [monthlyTransactions]);

  const dailyAllowance = useMemo(() => {
    if (!selectedDate) return 0;
    
    const today = new Date();
    const isCurrentMonth = today.getFullYear() === selectedDate.getFullYear() && today.getMonth() === selectedDate.getMonth();
    
    if (!isCurrentMonth || balance <= 0) return 0;

    const lastDayOfMonth = endOfMonth(selectedDate).getDate();
    const remainingDays = lastDayOfMonth - today.getDate() + 1;
    
    return remainingDays > 0 ? balance / remainingDays : 0;
  }, [balance, selectedDate]);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("th-TH", {
      style: "currency",
      currency: "THB",
    }).format(amount);
  };
  
  const handlePreviousMonth = () => {
    setSelectedDate(prev => subMonths(prev, 1));
  };

  const handleNextMonth = () => {
    setSelectedDate(prev => addMonths(prev, 1));
  };

  if (!isClient) {
    return null; // Render nothing on the server or before client-side state is initialized
  }

  return (
    <div className="flex flex-col min-h-screen bg-background">
      <header className="py-6 px-4 md:px-8">
        <div className="container mx-auto flex items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <PiggyBank className="h-10 w-10 text-primary" />
            <h1 className="text-3xl md:text-4xl font-headline font-bold">
              MoneyBalance
            </h1>
          </div>
          <div className="flex items-center gap-2">
            <ProfileSwitcher
              profiles={profiles}
              currentProfileId={currentProfileId}
              onCreate={createProfile}
              onSelect={selectProfile}
            />
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setTheme(theme === "light" ? "dark" : "light")}
            >
              <Sun className="h-[1.2rem] w-[1.2rem] rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
              <Moon className="absolute h-[1.2rem] w-[1.2rem] rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
              <span className="sr-only">Toggle theme</span>
            </Button>
          </div>
        </div>
      </header>
      <main className="flex-grow container mx-auto px-4 md:px-8 py-8">
        {!currentProfileId ? (
          <Card className="text-center p-8">
            <CardHeader>
                <CardTitle className="font-headline text-2xl mb-4">
                Welcome to MoneyBalance
                </CardTitle>
            </CardHeader>
            <CardContent>
              <p>Create a profile to start tracking your finances.</p>
            </CardContent>
          </Card>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              <Card>
                <CardHeader>
                  <CardTitle className="font-headline text-xl">
                    Total Income
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-3xl font-bold text-positive">
                    {formatCurrency(income)}
                  </p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader>
                  <CardTitle className="font-headline text-xl">
                    Total Expenses
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-3xl font-bold text-negative">
                    {formatCurrency(expense)}
                  </p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader>
                  <CardTitle className="font-headline text-xl">
                    Balance
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p
                    className={cn(
                      "text-3xl font-bold",
                      balance >= 0 ? "text-positive" : "text-negative"
                    )}
                  >
                    {formatCurrency(balance)}
                  </p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="font-headline text-xl">
                    Daily Allowance
                  </CardTitle>
                  <Sun className="h-5 w-5 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <p className="text-3xl font-bold">
                    {formatCurrency(dailyAllowance)}
                  </p>
                    <p className="text-xs text-muted-foreground flex items-center gap-1 pt-1">
                      <Calendar className="h-3 w-3" />
                      For the rest of {format(selectedDate, "MMMM")}
                    </p>
                </CardContent>
              </Card>
            </div>
            
            <div className="grid grid-cols-1 lg:grid-cols-3 lg:items-stretch gap-8 mb-8">
              <div className="lg:col-span-1 flex flex-col">
                <Card className="h-full w-full">
                  <CardHeader>
                    <CardTitle className="font-headline text-2xl">
                      Add Transaction
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <TransactionForm onSubmit={addTransaction} />
                  </CardContent>
                </Card>
              </div>
              <div className="lg:col-span-2 flex flex-col">
                <Card className="h-full w-full">
                  <CardHeader className="flex flex-row items-center justify-between">
                    <div className="flex-1">
                      <CardTitle className="font-headline text-2xl">
                        Monthly Overview
                      </CardTitle>
                      <div className="flex items-center gap-2 mt-2">
                          <Button variant="outline" size="icon" className="h-7 w-7" onClick={handlePreviousMonth}>
                              <ChevronLeft className="h-4 w-4" />
                          </Button>
                          <span className="font-medium text-lg w-32 text-center">{format(selectedDate, "MMMM yyyy")}</span>
                          <Button variant="outline" size="icon" className="h-7 w-7" onClick={handleNextMonth}>
                              <ChevronRight className="h-4 w-4" />
                          </Button>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <AIBudgetTool transactions={monthlyTransactions} />
                      <DownloadPDFButton 
                        transactions={monthlyTransactions}
                        income={income}
                        expense={expense}
                        month={format(selectedDate, "MMMM yyyy")}
                      />
                    </div>
                  </CardHeader>
                  <CardContent>
                    <TransactionTable
                      transactions={monthlyTransactions}
                      onDelete={deleteTransaction}
                    />
                  </CardContent>
                </Card>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
                <OverviewChart transactions={monthlyTransactions} />
                <CategorySummary transactions={monthlyTransactions} />
            </div>
          </>
        )}
      </main>
    </div>
  );
}
