import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { AlertTriangle, AlertCircle, TrendingUp } from "lucide-react";
import { cn } from "@/lib/utils";

interface BudgetAlertProps {
  category: string;
  spent: number;
  limit: number;
  severity: "warning" | "danger" | "success";
  message: string;
}

export function BudgetAlert({ category, spent, limit, severity, message }: BudgetAlertProps) {
  const percentage = (spent / limit) * 100;
  
  const severityStyles = {
    warning: {
      bg: "bg-chart-4/10 border-chart-4/30",
      text: "text-chart-4",
      icon: AlertCircle,
      progressBg: "bg-chart-4"
    },
    danger: {
      bg: "bg-destructive/10 border-destructive/30",
      text: "text-destructive",
      icon: AlertTriangle,
      progressBg: "bg-destructive"
    },
    success: {
      bg: "bg-chart-2/10 border-chart-2/30",
      text: "text-chart-2",
      icon: TrendingUp,
      progressBg: "bg-chart-2"
    }
  };

  const style = severityStyles[severity];
  const Icon = style.icon;

  return (
    <Card
      className={cn("p-4 border-2", style.bg)}
      data-testid={`alert-budget-${category}`}
    >
      <div className="space-y-3">
        <div className="flex items-start gap-3">
          <div className={cn("p-2 rounded-lg", style.bg)}>
            <Icon className={cn("h-5 w-5", style.text)} />
          </div>
          <div className="flex-1 space-y-1">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold">{category}</h3>
              <span className={cn("text-sm font-medium", style.text)}>
                {percentage.toFixed(0)}%
              </span>
            </div>
            <p className="text-sm text-muted-foreground">{message}</p>
          </div>
        </div>

        <div className="space-y-2">
          <div className="h-2 bg-muted rounded-full overflow-hidden">
            <div
              className={cn("h-full transition-all", style.progressBg)}
              style={{ width: `${Math.min(percentage, 100)}%` }}
            />
          </div>
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>تم الإنفاق: {spent.toLocaleString('ar-EG')} ج.م</span>
            <span>الحد: {limit.toLocaleString('ar-EG')} ج.م</span>
          </div>
        </div>

        <Button
          size="sm"
          variant="outline"
          className="w-full"
          data-testid={`button-view-details-${category}`}
        >
          عرض التفاصيل
        </Button>
      </div>
    </Card>
  );
}
