import { TaskCard } from "@/components/TaskCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Plus, Search, Filter, Loader2, AlertTriangle } from "lucide-react";
import { useState } from "react";
import { AddTaskDialog } from "@/components/AddTaskDialog";
import { useMutation, useQuery } from "@tanstack/react-query";
import type { Task } from "@shared/schema";
import { Skeleton } from "@/components/ui/skeleton";

async function fetchTasks(): Promise<Task[]> {
  const res = await fetch("/api/tasks");
  if (!res.ok) {
    throw new Error("Network response was not ok");
  }
  return res.json();
}

export default function Tasks() {
  const [addTaskOpen, setAddTaskOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  const {
    data: allTasks = [],
    isLoading,
    isError,
    refetch,
  } = useQuery<Task[]>({
    queryKey: ["tasks"],
    queryFn: fetchTasks,
  });

  const deleteTaskMutation = useMutation({
    mutationFn: (taskId: string) =>
      fetch(`/api/tasks/${taskId}`, { method: "DELETE" }),
    onSuccess: () => {
      refetch();
    },
  });

  const handleDeleteTask = (taskId: string) => {
    deleteTaskMutation.mutate(taskId);
  };

  const categories = ["الكل", "عمل", "دراسة", "رياضة", "مواعيد", "شخصي"];

  const filteredTasks = allTasks
    .filter((task) => !selectedCategory || task.category === selectedCategory)
    .filter((task) => !searchQuery || task.title.includes(searchQuery));

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">المهام</h1>
        <Button
          onClick={() => setAddTaskOpen(true)}
          data-testid="button-add-task"
        >
          <Plus className="h-4 w-4 ml-2" />
          مهمة جديدة
        </Button>
      </div>

      <Card className="p-4">
        <div className="space-y-4">
          <div className="relative">
            <Search className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="ابحث عن مهمة..."
              className="pr-10"
              data-testid="input-search-tasks"
            />
          </div>

          <div className="flex items-center gap-2 overflow-x-auto pb-2">
            <Filter className="h-4 w-4 text-muted-foreground flex-shrink-0" />
            {categories.map((cat) => (
              <Badge
                key={cat}
                variant={
                  selectedCategory === cat ||
                  (selectedCategory === null && cat === "الكل")
                    ? "default"
                    : "outline"
                }
                className="cursor-pointer hover-elevate active-elevate-2 whitespace-nowrap"
                onClick={() => setSelectedCategory(cat === "الكل" ? null : cat)}
                data-testid={`badge-filter-${cat}`}
              >
                {cat}
              </Badge>
            ))}
          </div>
        </div>
      </Card>

      <div className="space-y-3">
        {isLoading ? (
          Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-24 w-full" />
          ))
        ) : isError ? (
          <Card className="p-12 text-center">
            <AlertTriangle className="mx-auto h-12 w-12 text-destructive" />
            <p className="mt-4 text-destructive">حدث خطأ أثناء جلب المهام.</p>
            <Button className="mt-4" onClick={() => refetch()}>
              حاول مرة أخرى
            </Button>
          </Card>
        ) : filteredTasks.length > 0 ? (
          filteredTasks.map((task) => (
            <TaskCard key={task.id} {...task} onDelete={handleDeleteTask} />
          ))
        ) : (
          <Card className="p-12 text-center">
            <p className="text-muted-foreground">لا توجد مهام بعد</p>
            <Button className="mt-4" onClick={() => setAddTaskOpen(true)}>
              <Plus className="h-4 w-4 ml-2" />
              إضافة أول مهمة
            </Button>
          </Card>
        )}
      </div>

      <AddTaskDialog
        open={addTaskOpen}
        onOpenChange={setAddTaskOpen}
        onSuccess={() => refetch()}
      />
    </div>
  );
}
