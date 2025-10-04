import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import {
  Trash2,
  ShoppingBag,
  Home,
  Car,
  Utensils,
  Wallet,
  TrendingUp,
  TrendingDown,
} from "lucide-react";

interface TransactionItemProps {
  id: string;
  type: "income" | "expense";
  amount: number;
  category: string;
  description?: string;
  date: string;
  walletType: string;
  onDelete?: (id: string) => void;
}

const categoryIcons: Record<string, any> = {
  مستلزمات: ShoppingBag,
  منزلية: Home,
  مواصلات: Car,
  طعام: Utensils,
  راتب: Wallet,
  default: Wallet,
};

const categoryColors: Record<string, string> = {
  مستلزمات: "bg-chart-1/10 text-chart-1",
  منزلية: "bg-chart-3/10 text-chart-3",
  مواصلات: "bg-chart-4/10 text-chart-4",
  طعام: "bg-chart-5/10 text-chart-5",
  راتب: "bg-chart-2/10 text-chart-2",
};

export function TransactionItem({
  id,
  type,
  amount,
  category,
  description,
  date,
  walletType,
  onDelete,
}: TransactionItemProps) {
  const Icon = categoryIcons[category] || categoryIcons.default;

  return (
    <div
      className="flex items-center gap-3 p-3 rounded-lg hover-elevate transition-all"
      data-testid={`transaction-${id}`}
    >
      <div
        className={cn("p-2 rounded-lg", categoryColors[category] || "bg-muted")}
      >
        <Icon className="h-5 w-5" />
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1 min-w-0">
            <p className="font-medium text-sm truncate">
              {description || category}
            </p>
            <div className="flex items-center gap-2 mt-0.5">
              <span className="text-xs text-muted-foreground">{date}</span>
              <Badge variant="outline" className="text-xs">
                {walletType}
              </Badge>
            </div>
          </div>

          <div className="flex items-center gap-1">
            {type === "income" ? (
              <TrendingUp className="h-4 w-4 text-chart-2" />
            ) : (
              <TrendingDown className="h-4 w-4 text-destructive" />
            )}
            <span
              className={cn(
                "font-semibold text-sm",
                type === "income" ? "text-chart-2" : "text-destructive",
              )}
            >
              {type === "income" ? "+" : "-"}
              {amount.toLocaleString("ar-EG")} ج.م
            </span>
            <Button
              variant="ghost"
              size="icon"
              className="h-6 w-6"
              onClick={() => onDelete?.(id)}
            >
              <Trash2 className="h-4 w-4 text-muted-foreground" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
