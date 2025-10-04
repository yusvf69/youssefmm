import { AddBudgetDialog } from "@/components/AddBudgetDialog";
import { WalletCard } from "@/components/WalletCard";
import { TransactionItem } from "@/components/TransactionItem";
import { BudgetAlert } from "@/components/BudgetAlert";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import {
  Plus,
  TrendingUp,
  TrendingDown,
  Wallet,
  Loader2,
  AlertTriangle,
} from "lucide-react";
import { useState, useMemo } from "react";
import { AddTransactionDialog } from "@/components/AddTransactionDialog";
import { useMutation, useQuery } from "@tanstack/react-query";
import type { Transaction, Budget } from "@shared/schema";
import { Skeleton } from "@/components/ui/skeleton";

async function fetchTransactions(): Promise<Transaction[]> {
  const res = await fetch("/api/transactions");
  if (!res.ok) throw new Error("Failed to fetch transactions");
  return res.json();
}

async function fetchBudgets(): Promise<Budget[]> {
  const res = await fetch("/api/budgets");
  if (!res.ok) throw new Error("Failed to fetch budgets");
  return res.json();
}

export default function Finance() {
  const [addTransactionOpen, setAddTransactionOpen] = useState(false);
  const [addBudgetOpen, setAddBudgetOpen] = useState(false);

  const {
    data: transactions = [],
    isLoading: isLoadingTransactions,
    isError: isErrorTransactions,
    refetch: refetchTransactions,
  } = useQuery<Transaction[]>({
    queryKey: ["transactions"],
    queryFn: fetchTransactions,
  });

  const {
    data: budgets = [],
    isLoading: isLoadingBudgets,
    isError: isErrorBudgets,
    refetch: refetchBudgets,
  } = useQuery<Budget[]>({ queryKey: ["budgets"], queryFn: fetchBudgets });

  const deleteTransactionMutation = useMutation({
    mutationFn: (transactionId: string) =>
      fetch(`/api/transactions/${transactionId}`, { method: "DELETE" }),
    onSuccess: () => {
      refetchTransactions();
    },
  });

  const handleDeleteTransaction = (transactionId: string) => {
    deleteTransactionMutation.mutate(transactionId);
  };

  const handleSuccess = () => {
    refetchTransactions();
    refetchBudgets();
  };

  const stats = useMemo(() => {
    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();

    let totalIncome = 0;
    let totalExpenses = 0;
    let monthlyIncome = 0;
    let monthlyExpenses = 0;

    transactions.forEach((t) => {
      const transactionDate = new Date(t.date);
      if (t.type === "income") {
        totalIncome += t.amount;
        if (
          transactionDate.getMonth() === currentMonth &&
          transactionDate.getFullYear() === currentYear
        ) {
          monthlyIncome += t.amount;
        }
      } else {
        totalExpenses += t.amount;
        if (
          transactionDate.getMonth() === currentMonth &&
          transactionDate.getFullYear() === currentYear
        ) {
          monthlyExpenses += t.amount;
        }
      }
    });

    return {
      totalBalance: totalIncome - totalExpenses,
      monthlyIncome,
      monthlyExpenses,
    };
  }, [transactions]);

  const walletStats = useMemo(() => {
    const wallets: { [key: string]: number } = {
      نقدي: 0,
      بطاقة: 0,
      بنك: 0,
    };

    transactions.forEach((t) => {
      if (t.type === "income") {
        wallets[t.walletType] += t.amount;
      } else {
        wallets[t.walletType] -= t.amount;
      }
    });

    return wallets;
  }, [transactions]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">الماليات</h1>
        <Button
          onClick={() => setAddTransactionOpen(true)}
          data-testid="button-add-transaction"
        >
          <Plus className="h-4 w-4 ml-2" />
          عملية جديدة
        </Button>
      </div>

      <Card className="p-6 bg-gradient-to-br from-primary/5 to-background">
        {isLoadingTransactions ? (
          <Skeleton className="h-24 w-full" />
        ) : (
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-xl bg-primary/10">
                <Wallet className="h-6 w-6 text-primary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">إجمالي الرصيد</p>
                <p
                  className="text-4xl font-bold"
                  data-testid="text-total-balance"
                >
                  {stats.totalBalance.toLocaleString("ar-EG")} ج.م
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="flex items-center gap-2">
                <TrendingUp className="h-4 w-4 text-chart-2" />
                <div>
                  <p className="text-xs text-muted-foreground">
                    الدخل هذا الشهر
                  </p>
                  <p className="text-lg font-semibold text-chart-2">
                    +{stats.monthlyIncome.toLocaleString("ar-EG")} ج.م
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <TrendingDown className="h-4 w-4 text-destructive" />
                <div>
                  <p className="text-xs text-muted-foreground">
                    المصروفات هذا الشهر
                  </p>
                  <p className="text-lg font-semibold text-destructive">
                    -{stats.monthlyExpenses.toLocaleString("ar-EG")} ج.م
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}
      </Card>

      <div>
        <h2 className="text-lg font-semibold mb-3">المحافظ</h2>
        <ScrollArea className="w-full whitespace-nowrap">
          <div className="flex gap-4">
            <WalletCard type="نقدي" balance={walletStats["نقدي"]} />
            <WalletCard type="بطاقة" balance={walletStats["بطاقة"]} />
            <WalletCard type="بنك" balance={walletStats["بنك"]} />
          </div>
          <ScrollBar orientation="horizontal" />
        </ScrollArea>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <Card className="p-4">
            <h2 className="text-lg font-semibold mb-4">آخر العمليات</h2>
            {isLoadingTransactions ? (
              <div className="space-y-2">
                {Array.from({ length: 4 }).map((_, i) => (
                  <Skeleton key={i} className="h-16 w-full" />
                ))}
              </div>
            ) : isErrorTransactions ? (
              <div className="text-center text-destructive p-8">
                <AlertTriangle className="mx-auto h-8 w-8" />
                <p className="mt-2">فشل تحميل العمليات</p>
                <Button
                  size="sm"
                  className="mt-4"
                  onClick={() => refetchTransactions()}
                >
                  حاول مرة أخرى
                </Button>
              </div>
            ) : transactions.length > 0 ? (
              <div className="space-y-2">
                {transactions.map((transaction) => (
                  <TransactionItem
                    key={transaction.id}
                    {...transaction}
                    date={new Date(transaction.date).toLocaleDateString(
                      "ar-EG",
                    )}
                    onDelete={handleDeleteTransaction}
                  />
                ))}
              </div>
            ) : (
              <div className="text-center text-muted-foreground p-8">
                لا توجد عمليات بعد.
              </div>
            )}
          </Card>
        </div>

        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold">الميزانيات</h2>
            <Button
              size="sm"
              variant="outline"
              onClick={() => setAddBudgetOpen(true)}
            >
              <Plus className="h-4 w-4 ml-2" />
              إضافة ميزانية
            </Button>
          </div>
          {isLoadingBudgets ? (
            <div className="space-y-2">
              {Array.from({ length: 2 }).map((_, i) => (
                <Skeleton key={i} className="h-20 w-full" />
              ))}
            </div>
          ) : isErrorBudgets ? (
            <div className="text-center text-destructive p-8">
              <AlertTriangle className="mx-auto h-8 w-8" />
              <p className="mt-2">فشل تحميل الميزانيات</p>
              <Button
                size="sm"
                className="mt-4"
                onClick={() => refetchBudgets()}
              >
                حاول مرة أخرى
              </Button>
            </div>
          ) : budgets.length > 0 ? (
            budgets.map((budget) => {
              const spent = transactions
                .filter(
                  (t) => t.category === budget.category && t.type === "expense",
                )
                .reduce((acc, t) => acc + t.amount, 0);
              const percentage = (spent / budget.limit) * 100;
              let severity: "success" | "warning" | "danger" = "success";
              if (percentage > budget.alertThreshold) severity = "warning";
              if (percentage >= 100) severity = "danger";

              return (
                <BudgetAlert
                  key={budget.id}
                  category={budget.category}
                  spent={spent}
                  limit={budget.limit}
                  severity={severity}
                  message={`${Math.round(percentage)}% من الميزانية`}
                />
              );
            })
          ) : (
            <div className="text-center text-muted-foreground p-8">
              لا توجد ميزانيات.
            </div>
          )}
        </div>
      </div>

      <AddTransactionDialog
        open={addTransactionOpen}
        onOpenChange={setAddTransactionOpen}
        onSuccess={handleSuccess}
      />
      <AddBudgetDialog
        open={addBudgetOpen}
        onOpenChange={setAddBudgetOpen}
        onSuccess={handleSuccess}
      />
    </div>
  );
}
