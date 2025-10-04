import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useState } from "react";

interface MoodSelectorProps {
  value?: number;
  onChange?: (value: number) => void;
}

const moods = [
  { value: 1, emoji: "😢", label: "سيء جداً", color: "text-destructive" },
  { value: 2, emoji: "😕", label: "سيء", color: "text-orange-500" },
  { value: 3, emoji: "😐", label: "عادي", color: "text-yellow-500" },
  { value: 4, emoji: "🙂", label: "جيد", color: "text-chart-4" },
  { value: 5, emoji: "😄", label: "ممتاز", color: "text-chart-2" },
];

export function MoodSelector({ value, onChange }: MoodSelectorProps) {
  const [selected, setSelected] = useState(value);

  const handleSelect = (moodValue: number) => {
    setSelected(moodValue);
    onChange?.(moodValue);
    console.log('Mood selected:', moodValue);
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        {moods.map((mood) => (
          <Button
            key={mood.value}
            variant={selected === mood.value ? "default" : "outline"}
            className={cn(
              "flex-1 flex-col h-auto py-3 gap-1 transition-all",
              selected === mood.value && "ring-2 ring-primary ring-offset-2"
            )}
            onClick={() => handleSelect(mood.value)}
            data-testid={`button-mood-${mood.value}`}
          >
            <span className="text-3xl">{mood.emoji}</span>
            <span className="text-xs">{mood.label}</span>
          </Button>
        ))}
      </div>
      {selected && (
        <p className="text-sm text-center text-muted-foreground">
          اخترت: {moods[selected - 1].label}
        </p>
      )}
    </div>
  );
}
