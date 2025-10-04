import { useQueries, useQuery } from "@tanstack/react-query";
import type {
  Task,
  Note,
  DailyPhoto,
  MoodRating,
  Transaction,
} from "@shared/schema";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Calendar,
  TrendingUp,
  Target,
  Award,
  Download,
  Heart,
  Camera,
} from "lucide-react";
import { useLanguage } from "@/lib/language-provider";

export default function Reports() {
  const { t } = useLanguage();

  const results = useQueries({
    queries: [
      {
        queryKey: ["tasks"],
        queryFn: () =>
          fetch("/api/tasks").then((res) => res.json()) as Promise<Task[]>,
      },
      {
        queryKey: ["notes"],
        queryFn: () =>
          fetch("/api/notes").then((res) => res.json()) as Promise<Note[]>,
      },
      {
        queryKey: ["photos"],
        queryFn: () =>
          fetch("/api/photos").then((res) => res.json()) as Promise<
            DailyPhoto[]
          >,
      },
      {
        queryKey: ["mood-ratings"],
        queryFn: () =>
          fetch("/api/mood-ratings").then((res) => res.json()) as Promise<
            MoodRating[]
          >,
      },
      {
        queryKey: ["transactions"],
        queryFn: () =>
          fetch("/api/transactions").then((res) => res.json()) as Promise<
            Transaction[]
          >,
      },
    ],
  });

  const { data: tasks = [], isError: isErrorTasks } = results[0];
  const { data: notes = [], isError: isErrorNotes } = results[1];
  const { data: photos = [], isError: isErrorPhotos } = results[2];
  const { data: moodRatings = [], isError: isErrorMoods } = results[3];
  const { data: transactions = [], isError: isErrorTransactions } = results[4];

  const isError =
    isErrorTasks ||
    isErrorNotes ||
    isErrorPhotos ||
    isErrorMoods ||
    isErrorTransactions;

  const currentMonthName = new Date().toLocaleDateString("ar-EG", {
    month: "long",
    year: "numeric",
  });

  const currentMonth = new Date().getMonth();
  const currentYear = new Date().getFullYear();

  const monthlyData = {
    tasksCompleted: tasks.filter(
      (t) =>
        t.completed &&
        new Date(t.createdAt).getMonth() === currentMonth &&
        new Date(t.createdAt).getFullYear() === currentYear,
    ).length,
    notesCreated: notes.filter(
      (n) =>
        new Date(n.createdAt).getMonth() === currentMonth &&
        new Date(n.createdAt).getFullYear() === currentYear,
    ).length,
    photosAdded: photos.filter(
      (p) =>
        new Date(p.date).getMonth() === currentMonth &&
        new Date(p.date).getFullYear() === currentYear,
    ).length,
    averageMood:
      moodRatings.length > 0
        ? (
            moodRatings.reduce((acc, r) => acc + r.rating, 0) /
            moodRatings.length
          ).toFixed(1)
        : 0,
    totalExpenses: transactions
      .filter(
        (t) =>
          t.type === "expense" &&
          new Date(t.date).getMonth() === currentMonth &&
          new Date(t.date).getFullYear() === currentYear,
      )
      .reduce((acc, t) => acc + t.amount, 0),
    totalIncome: transactions
      .filter(
        (t) =>
          t.type === "income" &&
          new Date(t.date).getMonth() === currentMonth &&
          new Date(t.date).getFullYear() === currentYear,
      )
      .reduce((acc, t) => acc + t.amount, 0),
    pointsEarned: 0, // TODO: Implement gamification
  };

  const moodTrend = moodRatings
    .filter(
      (r) =>
        new Date(r.date).getMonth() === currentMonth &&
        new Date(r.date).getFullYear() === currentYear,
    )
    .map((r) => ({
      date: new Date(r.date).getDate().toString(),
      mood: r.rating,
    }));

  const { data: suggestions = [], isLoading: isLoadingSuggestions } = useQuery<
    string[]
  >({
    queryKey: ["suggestions", monthlyData],
    queryFn: () =>
      fetch("/api/reports/suggestions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(monthlyData),
      }).then((res) => res.json()),
    enabled: !results.some((r) => r.isLoading), // Only run when all other data is loaded
  });

  const isLoading = results.some((r) => r.isLoading);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">{t("reports")}</h1>
          <p className="text-muted-foreground mt-1">
            ملخص شهر {currentMonthName}
          </p>
        </div>
        <Button data-testid="button-download-report">
          <Download className="h-4 w-4 ml-2" />
          تحميل التقرير
        </Button>
      </div>

      {isLoading ? (
        <p>Loading...</p>
      ) : isError ? (
        <p>Error loading data.</p>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card className="p-4 bg-gradient-to-br from-chart-1/10 to-background">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-chart-1/20">
                  <Target className="h-5 w-5 text-chart-1" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">
                    المهام المنجزة
                  </p>
                  <p className="text-2xl font-bold">
                    {monthlyData.tasksCompleted}
                  </p>
                </div>
              </div>
            </Card>

            <Card className="p-4 bg-gradient-to-br from-chart-2/10 to-background">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-chart-2/20">
                  <Heart className="h-5 w-5 text-chart-2" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">متوسط المزاج</p>
                  <p className="text-2xl font-bold">
                    {monthlyData.averageMood} / 5
                  </p>
                </div>
              </div>
            </Card>

            <Card className="p-4 bg-gradient-to-br from-chart-3/10 to-background">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-chart-3/20">
                  <Camera className="h-5 w-5 text-chart-3" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">الصور المضافة</p>
                  <p className="text-2xl font-bold">
                    {monthlyData.photosAdded}
                  </p>
                </div>
              </div>
            </Card>

            <Card className="p-4 bg-gradient-to-br from-chart-5/10 to-background">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-chart-5/20">
                  <Award className="h-5 w-5 text-chart-5" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">
                    النقاط المكتسبة
                  </p>
                  <p className="text-2xl font-bold">
                    {monthlyData.pointsEarned}
                  </p>
                </div>
              </div>
            </Card>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-6">
              <Card className="p-6">
                <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
                  <Heart className="h-5 w-5" />
                  تطور المزاج خلال الشهر
                </h2>
                <div className="h-48 flex items-end justify-between gap-2">
                  {moodTrend.map((item) => (
                    <div
                      key={item.date}
                      className="flex-1 flex flex-col items-center gap-2"
                    >
                      <div
                        className="w-full bg-chart-2 rounded-t-md transition-all hover-elevate"
                        style={{ height: `${item.mood * 20}%` }}
                      />
                      <span className="text-xs text-muted-foreground">
                        {item.date}
                      </span>
                    </div>
                  ))}
                </div>
              </Card>

              <Card className="p-6">
                <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
                  <TrendingUp className="h-5 w-5" />
                  الملخص المالي
                </h2>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">إجمالي الدخل</span>
                    <span className="text-lg font-bold text-chart-2">
                      +{monthlyData.totalIncome.toLocaleString("ar-EG")} ج.م
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">
                      إجمالي المصروفات
                    </span>
                    <span className="text-lg font-bold text-destructive">
                      -{monthlyData.totalExpenses.toLocaleString("ar-EG")} ج.م
                    </span>
                  </div>
                  <div className="pt-4 border-t">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold">الفرق</span>
                      <span className="text-xl font-bold text-chart-2">
                        +
                        {(
                          monthlyData.totalIncome - monthlyData.totalExpenses
                        ).toLocaleString("ar-EG")}{" "}
                        ج.م
                      </span>
                    </div>
                  </div>
                </div>
              </Card>
            </div>

            <div className="space-y-6">
              <Card className="p-6">
                <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
                  <Target className="h-5 w-5" />
                  اقتراحات للتحسين
                </h2>
                <div className="space-y-3">
                  {isLoadingSuggestions ? (
                    <p>Loading...</p>
                  ) : (
                    suggestions.map((suggestion, index) => (
                      <div
                        key={index}
                        className="flex items-start gap-2 p-3 rounded-lg bg-muted/50"
                      >
                        <Badge
                          variant="outline"
                          className="mt-0.5 flex-shrink-0"
                        >
                          {index + 1}
                        </Badge>
                        <p className="text-sm">{suggestion}</p>
                      </div>
                    ))
                  )}
                </div>
              </Card>

              <Card className="p-6">
                <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
                  <Award className="h-5 w-5" />
                  الإنجازات هذا الشهر
                </h2>
                <div className="space-y-2">
                  {/* Achievements will be implemented later */}
                </div>
              </Card>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
