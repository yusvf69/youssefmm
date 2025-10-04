import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Calendar, Clock, Loader2, AlertCircle } from "lucide-react";
import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import type { InsertTask } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";

interface AddTaskDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess: () => void;
}

const categories = ["عمل", "دراسة", "رياضة", "مواعيد", "شخصي"];
const recurrenceOptions = ["يومي", "أسبوعي", "شهري", "سنوي"];

async function createTask(newTask: InsertTask): Promise<any> {
  const res = await fetch("/api/tasks", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(newTask),
  });
  if (!res.ok) {
    const errorData = await res.json();
    throw new Error(errorData.error || "Failed to create task");
  }
  return res.json();
}

async function awardPoints(action: string): Promise<any> {
  await fetch("/api/gamification/award", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ action }),
  });
}

export function AddTaskDialog({
  open,
  onOpenChange,
  onSuccess,
}: AddTaskDialogProps) {
  const { toast } = useToast();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [recurrence, setRecurrence] = useState<string | undefined>();

  const mutation = useMutation({
    mutationFn: createTask,
    onSuccess: () => {
      toast({ title: "نجاح", description: "تمت إضافة المهمة بنجاح." });
      awardPoints("create_task");
      onSuccess();
      onOpenChange(false);
      // Reset form
      setTitle("");
      setDescription("");
      setSelectedCategory("");
      setRecurrence(undefined);
    },
    onError: (error: Error) => {
      toast({
        title: "خطأ",
        description: error.message || "فشلت عملية إضافة المهمة.",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = () => {
    if (!title || !selectedCategory) {
      toast({
        title: "بيانات ناقصة",
        description: "الرجاء إدخال العنوان والتصنيف.",
        variant: "destructive",
      });
      return;
    }
    mutation.mutate({
      title,
      description,
      category: selectedCategory,
      recurrence: recurrence === "none" ? undefined : recurrence,
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md" data-testid="dialog-add-task">
        <DialogHeader>
          <DialogTitle>إضافة مهمة جديدة</DialogTitle>
        </DialogHeader>

        <div className="space-y-4 mt-4">
          <div className="space-y-2">
            <Label htmlFor="title">العنوان</Label>
            <Input
              id="title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="مثال: مراجعة التقرير"
              data-testid="input-task-title"
              disabled={mutation.isPending}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">الوصف (اختياري)</Label>
            <Textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="تفاصيل المهمة..."
              rows={3}
              data-testid="input-task-description"
              disabled={mutation.isPending}
            />
          </div>

          <div className="space-y-2">
            <Label>التصنيف</Label>
            <div className="flex flex-wrap gap-2">
              {categories.map((cat) => (
                <Badge
                  key={cat}
                  variant={selectedCategory === cat ? "default" : "outline"}
                  className="cursor-pointer hover-elevate active-elevate-2"
                  onClick={() =>
                    !mutation.isPending && setSelectedCategory(cat)
                  }
                  data-testid={`badge-category-${cat}`}
                >
                  {cat}
                </Badge>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label>التاريخ</Label>
              <Button
                variant="outline"
                className="w-full justify-start"
                data-testid="button-select-date"
                disabled
              >
                <Calendar className="h-4 w-4 ml-2" />
                اختر التاريخ
              </Button>
            </div>

            <div className="space-y-2">
              <Label>الوقت</Label>
              <Button
                variant="outline"
                className="w-full justify-start"
                data-testid="button-select-time"
                disabled
              >
                <Clock className="h-4 w-4 ml-2" />
                اختر الوقت
              </Button>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="recurrence">التكرار</Label>
            <Select
              onValueChange={setRecurrence}
              value={recurrence}
              disabled={mutation.isPending}
            >
              <SelectTrigger data-testid="select-recurrence">
                <SelectValue placeholder="اختر نمط التكرار" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">بدون تكرار</SelectItem>
                {recurrenceOptions.map((option) => (
                  <SelectItem key={option} value={option}>
                    {option}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {mutation.isError && (
            <div className="flex items-center gap-2 text-red-600 bg-red-100 p-3 rounded-md">
              <AlertCircle className="h-4 w-4" />
              <span>{mutation.error.message}</span>
            </div>
          )}

          <div className="flex gap-2 pt-4">
            <Button
              variant="outline"
              className="flex-1"
              onClick={() => onOpenChange(false)}
              data-testid="button-cancel"
              disabled={mutation.isPending}
            >
              إلغاء
            </Button>
            <Button
              className="flex-1"
              onClick={handleSubmit}
              data-testid="button-save-task"
              disabled={mutation.isPending}
            >
              {mutation.isPending ? (
                <>
                  <Loader2 className="h-4 w-4 ml-2 animate-spin" /> جاري
                  الحفظ...
                </>
              ) : (
                "حفظ المهمة"
              )}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
