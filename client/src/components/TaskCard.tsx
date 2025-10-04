import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { Trash2 } from "lucide-react";
import { Calendar, Repeat } from "lucide-react";
import { cn } from "@/lib/utils";
import { useState } from "react";

interface TaskCardProps {
  id: string;
  title: string;
  description?: string;
  category: string;
  completed: boolean;
  dueDate?: string;
  recurrence?: string;
  onToggle?: (id: string) => void;
  onDelete?: (id: string) => void;
}

const categoryColors: Record<string, string> = {
  عمل: "bg-chart-1/10 text-chart-1 border-chart-1/20",
  دراسة: "bg-chart-3/10 text-chart-3 border-chart-3/20",
  رياضة: "bg-chart-2/10 text-chart-2 border-chart-2/20",
  مواعيد: "bg-chart-4/10 text-chart-4 border-chart-4/20",
  شخصي: "bg-chart-5/10 text-chart-5 border-chart-5/20",
};

export function TaskCard({
  id,
  title,
  description,
  category,
  completed,
  dueDate,
  recurrence,
  onToggle,
  onDelete,
}: TaskCardProps) {
  const [isChecked, setIsChecked] = useState(completed);

  const handleCheck = () => {
    setIsChecked(!isChecked);
    onToggle?.(id);
    console.log(`Task ${id} toggled:`, !isChecked);
  };

  return (
    <Card
      className={cn(
        "p-4 transition-all hover-elevate",
        isChecked && "opacity-60",
      )}
      data-testid={`card-task-${id}`}
    >
      <div className="flex items-start gap-3">
        <Checkbox
          checked={isChecked}
          onCheckedChange={handleCheck}
          className="mt-1"
          data-testid={`checkbox-task-${id}`}
        />
        <div className="flex-1 space-y-2">
          <div className="flex items-start justify-between gap-2">
            <h3
              className={cn(
                "font-medium leading-tight",
                isChecked && "line-through text-muted-foreground",
              )}
            >
              {title}
            </h3>
            <div className="flex items-center gap-2">
              <Badge
                variant="outline"
                className={cn(
                  "text-xs",
                  categoryColors[category] || "bg-muted",
                )}
              >
                {category}
              </Badge>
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
          {description && (
            <p className="text-sm text-muted-foreground">{description}</p>
          )}
          <div className="flex items-center gap-3 text-xs text-muted-foreground">
            {dueDate && (
              <div className="flex items-center gap-1">
                <Calendar className="h-3 w-3" />
                <span>{dueDate}</span>
              </div>
            )}
            {recurrence && (
              <div className="flex items-center gap-1">
                <Repeat className="h-3 w-3" />
                <span>{recurrence}</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </Card>
  );
}
