import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import type { InsertBudget } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";
import { Loader2, AlertCircle } from "lucide-react";

interface AddBudgetDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess: () => void;
}

const expenseCategories = ['مستلزمات', 'منزلية', 'مواصلات', 'طعام', 'ترفيه', 'أخرى'];
const budgetPeriods = ['شهري', 'أسبوعي', 'يومي'];

async function createBudget(newBudget: InsertBudget): Promise<any> {
  const res = await fetch("/api/budgets", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(newBudget),
  });
  if (!res.ok) {
    const errorData = await res.json();
    throw new Error(errorData.error || "Failed to create budget");
  }
  return res.json();
}

export function AddBudgetDialog({ open, onOpenChange, onSuccess }: AddBudgetDialogProps) {
  const { toast } = useToast();
  const [category, setCategory] = useState('');
  const [limit, setLimit] = useState('');
  const [period, setPeriod] = useState('شهري');

  const mutation = useMutation({
    mutationFn: createBudget,
    onSuccess: () => {
      toast({ title: "نجاح", description: "تمت إضافة الميزانية بنجاح." });
      onSuccess();
      onOpenChange(false);
      // Reset form
      setCategory('');
      setLimit('');
      setPeriod('شهري');
    },
    onError: (error: Error) => {
      toast({
        title: "خطأ",
        description: error.message || "فشلت عملية إضافة الميزانية.",
        variant: "destructive"
      });
    },
  });

  const handleSubmit = () => {
    if (!category || !limit) {
      toast({
        title: "بيانات ناقصة",
        description: "الرجاء إدخال التصنيف والحد.",
        variant: "destructive"
      });
      return;
    }
    mutation.mutate({
      category,
      limit: parseInt(limit),
      period,
      alertThreshold: 80
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md" data-testid="dialog-add-budget">
        <DialogHeader>
          <DialogTitle>إضافة ميزانية جديدة</DialogTitle>
        </DialogHeader>

        <div className="space-y-4 mt-4">
          <div className="space-y-2">
            <Label htmlFor="category">التصنيف</Label>
            <Select onValueChange={setCategory} value={category} disabled={mutation.isPending}>
              <SelectTrigger data-testid="select-category">
                <SelectValue placeholder="اختر التصنيف" />
              </SelectTrigger>
              <SelectContent>
                {expenseCategories.map((cat) => (
                  <SelectItem key={cat} value={cat}>
                    {cat}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="limit">الحد (ج.م)</Label>
            <Input
              id="limit"
              type="number"
              value={limit}
              onChange={(e) => setLimit(e.target.value)}
              placeholder="1000"
              data-testid="input-limit"
              disabled={mutation.isPending}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="period">الفترة</Label>
            <Select onValueChange={setPeriod} value={period} disabled={mutation.isPending}>
              <SelectTrigger data-testid="select-period">
                <SelectValue placeholder="اختر الفترة" />
              </SelectTrigger>
              <SelectContent>
                {budgetPeriods.map((p) => (
                  <SelectItem key={p} value={p}>
                    {p}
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
              data-testid="button-save-budget"
              disabled={mutation.isPending}
            >
              {mutation.isPending ? (
                <><Loader2 className="h-4 w-4 ml-2 animate-spin" /> جاري الحفظ...</>
              ) : (
                'حفظ الميزانية'
              )}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
