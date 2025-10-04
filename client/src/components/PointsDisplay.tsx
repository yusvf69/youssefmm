import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Trophy, Star, Target, Award } from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface PointsDisplayProps {
  totalPoints: number;
  level: number;
  nextLevelPoints: number;
  badges: string[];
}

export function PointsDisplay({
  totalPoints,
  level,
  nextLevelPoints,
  badges
}: PointsDisplayProps) {
  const progress = (totalPoints % nextLevelPoints / nextLevelPoints) * 100;

  return (
    <Card className="p-6 bg-gradient-to-br from-chart-3/10 via-background to-background border-chart-3/20">
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-xl bg-chart-3/20">
              <Trophy className="h-6 w-6 text-chart-3" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">إجمالي النقاط</p>
              <p className="text-3xl font-bold" data-testid="text-total-points">
                {totalPoints.toLocaleString('ar-EG')}
              </p>
            </div>
          </div>
          
          <div className="text-center">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-chart-3/20 border-4 border-chart-3/30">
              <span className="text-2xl font-bold text-chart-3">{level}</span>
            </div>
            <p className="text-xs text-muted-foreground mt-1">المستوى</p>
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">التقدم للمستوى التالي</span>
            <span className="font-medium">{progress.toFixed(0)}%</span>
          </div>
          <Progress value={progress} className="h-2" />
          <p className="text-xs text-muted-foreground text-center">
            {nextLevelPoints - (totalPoints % nextLevelPoints)} نقطة متبقية للمستوى {level + 1}
          </p>
        </div>

        {badges.length > 0 && (
          <div className="space-y-2">
            <p className="text-sm font-medium flex items-center gap-2">
              <Award className="h-4 w-4" />
              الإنجازات الأخيرة
            </p>
            <div className="flex flex-wrap gap-2">
              {badges.map((badge, index) => (
                <Badge
                  key={index}
                  variant="outline"
                  className="bg-chart-3/10 text-chart-3 border-chart-3/20"
                >
                  <Star className="h-3 w-3 mr-1" />
                  {badge}
                </Badge>
              ))}
            </div>
          </div>
        )}
      </div>
    </Card>
  );
}
