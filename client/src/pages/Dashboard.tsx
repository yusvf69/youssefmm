import { Link } from "wouter";
import { StatCard } from "@/components/StatCard";
import { TaskCard } from "@/components/TaskCard";
import { NoteCard } from "@/components/NoteCard";
import { BudgetAlert } from "@/components/BudgetAlert";
import { PointsDisplay } from "@/components/PointsDisplay";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  CheckCircle2,
  FileText,
  Wallet,
  Trophy,
  Plus,
  MessageSquare,
  Loader2,
  AlertTriangle,
} from "lucide-react";
import { useState, useMemo } from "react";
import { AddTaskDialog } from "@/components/AddTaskDialog";
import { useQueries } from "@tanstack/react-query";
import type { Task, Note, Transaction, Budget } from "@shared/schema";
import { Skeleton } from "@/components/ui/skeleton";

const fetcher = async (url: string) => {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Failed to fetch ${url}`);
  return res.json();
};

export default function Dashboard() {
  const [addTaskOpen, setAddTaskOpen] = useState(false);

  const results = useQueries({
    queries: [
      {
        queryKey: ["tasks"],
        queryFn: () => fetcher("/api/tasks") as Promise<Task[]>,
      },
      {
        queryKey: ["notes"],
        queryFn: () => fetcher("/api/notes") as Promise<Note[]>,
      },
      {
        queryKey: ["transactions"],
        queryFn: () => fetcher("/api/transactions") as Promise<Transaction[]>,
      },
      {
        queryKey: ["budgets"],
        queryFn: () => fetcher("/api/budgets") as Promise<Budget[]>,
      },
    ],
  });

  const {
    data: tasks = [],
    isLoading: isLoadingTasks,
    isError: isErrorTasks,
    refetch: refetchTasks,
  } = results[0];
  const {
    data: notes = [],
    isLoading: isLoadingNotes,
    isError: isErrorNotes,
  } = results[1];
  const {
    data: transactions = [],
    isLoading: isLoadingTransactions,
    isError: isErrorTransactions,
  } = results[2];
  const {
    data: budgets = [],
    isLoading: isLoadingBudgets,
    isError: isErrorBudgets,
  } = results[3];

  const upcomingTasks = useMemo(
    () => tasks.filter((t) => !t.completed).slice(0, 3),
    [tasks],
  );

  const recentNotes = useMemo(() => notes.slice(0, 2), [notes]);

  const financeStats = useMemo(() => {
    let totalIncome = 0;
    let totalExpenses = 0;
    transactions.forEach((t) => {
      if (t.type === "income") totalIncome += t.amount;
      else totalExpenses += t.amount;
    });
    return { totalBalance: totalIncome - totalExpenses };
  }, [transactions]);

  const isLoading =
    isLoadingTasks ||
    isLoadingNotes ||
    isLoadingTransactions ||
    isLoadingBudgets;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">مرحباً بك!</h1>
          <p className="text-muted-foreground mt-1">
            {new Date().toLocaleDateString("ar-EG", {
              weekday: "long",
              year: "numeric",
              month: "long",
              day: "numeric",
            })}
          </p>
        </div>
        <Link href="/chat">
          <Button
            asChild
            size="icon"
            variant="outline"
            data-testid="button-chat"
          >
            <MessageSquare className="h-5 w-5" />
          </Button>
        </Link>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {isLoading ? (
          <>
            <Skeleton className="h-24" />
            <Skeleton className="h-24" />
            <Skeleton className="h-24" />
            <Skeleton className="h-24" />
          </>
        ) : (
          <>
            <StatCard
              title="المهام اليوم"
              value={tasks.filter((t) => !t.completed).length}
              icon={CheckCircle2}
            />
            <StatCard title="الملاحظات" value={notes.length} icon={FileText} />
            <StatCard
              title="الرصيد الحالي"
              value={`${financeStats.totalBalance.toLocaleString("ar-EG")} ج.م`}
              icon={Wallet}
            />
            <StatCard title="النقاط" value={1850} icon={Trophy} />
          </>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-4">
          <Card className="p-4">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold">المهام القادمة</h2>
              <Button
                size="sm"
                onClick={() => setAddTaskOpen(true)}
                data-testid="button-add-task"
              >
                <Plus className="h-4 w-4 ml-2" />
                إضافة
              </Button>
            </div>
            {isLoadingTasks ? (
              <div className="space-y-3">
                <Skeleton className="h-20" />
                <Skeleton className="h-20" />
              </div>
            ) : isErrorTasks ? (
              <p className="text-destructive">فشل تحميل المهام</p>
            ) : upcomingTasks.length > 0 ? (
              <div className="space-y-3">
                {upcomingTasks.map((task) => (
                  <TaskCard key={task.id} {...task} />
                ))}
              </div>
            ) : (
              <p className="text-muted-foreground text-center p-4">
                لا توجد مهام قادمة.
              </p>
            )}
          </Card>

          <Card className="p-4">
            <h2 className="text-lg font-semibold mb-4">الملاحظات الأخيرة</h2>
            {isLoadingNotes ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <Skeleton className="h-28" />
                <Skeleton className="h-28" />
              </div>
            ) : isErrorNotes ? (
              <p className="text-destructive">فشل تحميل الملاحظات</p>
            ) : recentNotes.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {recentNotes.map((note) => (
                  <NoteCard key={note.id} {...note} />
                ))}
              </div>
            ) : (
              <p className="text-muted-foreground text-center p-4">
                لا توجد ملاحظات.
              </p>
            )}
          </Card>
        </div>

        <div className="space-y-4">
          <PointsDisplay
            totalPoints={1850}
            level={5}
            nextLevelPoints={2000}
            badges={["محترف المهام", "مدير مالي"]}
          />

          <div className="space-y-3">
            <h2 className="text-lg font-semibold">تنبيهات الميزانية</h2>
            {isLoadingBudgets ? (
              <Skeleton className="h-20" />
            ) : isErrorBudgets ? (
              <p className="text-destructive">فشل تحميل الميزانيات</p>
            ) : budgets.length > 0 ? (
              budgets.map((budget) => {
                const spent = transactions
                  .filter(
                    (t) =>
                      t.category === budget.category && t.type === "expense",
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
              <p className="text-muted-foreground text-center p-4">
                لا توجد ميزانيات.
              </p>
            )}
          </div>
        </div>
      </div>

      <AddTaskDialog
        open={addTaskOpen}
        onOpenChange={setAddTaskOpen}
        onSuccess={refetchTasks}
      />
    </div>
  );
}
