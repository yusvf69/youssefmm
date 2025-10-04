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
import { TrendingUp, TrendingDown, Loader2, AlertCircle } from "lucide-react";
import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import type { InsertTransaction } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";

interface AddTransactionDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess: () => void;
}

const expenseCategories = [
  "مستلزمات",
  "منزلية",
  "مواصلات",
  "طعام",
  "ترفيه",
  "أخرى",
];
const incomeCategories = ["راتب", "مشروع جانبي", "استثمار", "أخرى"];
const walletTypes = ["نقدي", "بطاقة", "بنك"];

async function createTransaction(
  newTransaction: InsertTransaction,
): Promise<any> {
  const res = await fetch("/api/transactions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(newTransaction),
  });
  if (!res.ok) {
    const errorData = await res.json();
    throw new Error(errorData.error || "Failed to create transaction");
  }
  return res.json();
}

export function AddTransactionDialog({
  open,
  onOpenChange,
  onSuccess,
}: AddTransactionDialogProps) {
  const { toast } = useToast();
  const [type, setType] = useState<"income" | "expense">("expense");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("");
  const [walletType, setWalletType] = useState("");
  const [description, setDescription] = useState("");

  const mutation = useMutation({
    mutationFn: createTransaction,
    onSuccess: () => {
      toast({ title: "نجاح", description: "تمت إضافة العملية بنجاح." });
      onSuccess();
      onOpenChange(false);
      // Reset form
      setAmount("");
      setCategory("");
      setWalletType("");
      setDescription("");
    },
    onError: (error: Error) => {
      toast({
        title: "خطأ",
        description: error.message || "فشلت عملية إضافة العملية.",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = () => {
    if (!amount || !category || !walletType) {
      toast({
        title: "بيانات ناقصة",
        description: "الرجاء إدخال المبلغ والتصنيف والمحفظة.",
        variant: "destructive",
      });
      return;
    }
    mutation.mutate({
      type,
      amount: parseInt(amount),
      category,
      walletType,
      description,
    });
  };

  const categories = type === "income" ? incomeCategories : expenseCategories;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md" data-testid="dialog-add-transaction">
        <DialogHeader>
          <DialogTitle>إضافة عملية جديدة</DialogTitle>
        </DialogHeader>

        <div className="space-y-4 mt-4">
          <div className="space-y-2">
            <Label>نوع العملية</Label>
            <div className="grid grid-cols-2 gap-2">
              <Button
                variant={type === "expense" ? "default" : "outline"}
                className="justify-start"
                onClick={() => setType("expense")}
                data-testid="button-type-expense"
                disabled={mutation.isPending}
              >
                <TrendingDown className="h-4 w-4 ml-2" />
                مصروف
              </Button>
              <Button
                variant={type === "income" ? "default" : "outline"}
                className="justify-start"
                onClick={() => setType("income")}
                data-testid="button-type-income"
                disabled={mutation.isPending}
              >
                <TrendingUp className="h-4 w-4 ml-2" />
                دخل
              </Button>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="amount">المبلغ (ج.م)</Label>
            <Input
              id="amount"
              type="number"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="0.00"
              data-testid="input-amount"
              disabled={mutation.isPending}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="category">التصنيف</Label>
            <Select
              onValueChange={setCategory}
              value={category}
              disabled={mutation.isPending}
            >
              <SelectTrigger data-testid="select-category">
                <SelectValue placeholder="اختر التصنيف" />
              </SelectTrigger>
              <SelectContent>
                {categories.map((cat) => (
                  <SelectItem key={cat} value={cat}>
                    {cat}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="wallet">المحفظة</Label>
            <Select
              onValueChange={setWalletType}
              value={walletType}
              disabled={mutation.isPending}
            >
              <SelectTrigger data-testid="select-wallet">
                <SelectValue placeholder="اختر المحفظة" />
              </SelectTrigger>
              <SelectContent>
                {walletTypes.map((wallet) => (
                  <SelectItem key={wallet} value={wallet}>
                    {wallet}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">الوصف (اختياري)</Label>
            <Textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="تفاصيل العملية..."
              rows={2}
              data-testid="input-transaction-description"
              disabled={mutation.isPending}
            />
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
              data-testid="button-save-transaction"
              disabled={mutation.isPending}
            >
              {mutation.isPending ? (
                <>
                  <Loader2 className="h-4 w-4 ml-2 animate-spin" /> جاري
                  الحفظ...
                </>
              ) : (
                "حفظ العملية"
              )}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
