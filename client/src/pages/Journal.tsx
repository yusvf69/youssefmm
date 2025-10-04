import { AddMemoryDialog } from "@/components/AddMemoryDialog";
import { useMutation, useQueries } from "@tanstack/react-query";
import type { DailyPhoto, MoodRating } from "@shared/schema";
import { PhotoUpload } from "@/components/PhotoUpload";
import { MoodSelector } from "@/components/MoodSelector";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Calendar, Camera, Heart } from "lucide-react";
import { useState } from "react";
import { useLanguage } from "@/lib/language-provider";

export default function Journal() {
  const [addMemoryOpen, setAddMemoryOpen] = useState(false);
  const { t } = useLanguage();

  const results = useQueries({
    queries: [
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
    ],
  });

  const {
    data: recentPhotos = [],
    isLoading: isLoadingPhotos,
    isError: isErrorPhotos,
    refetch: refetchPhotos,
  } = results[0];
  const {
    data: moodRatings = [],
    isLoading: isLoadingMoods,
    isError: isErrorMoods,
    refetch: refetchMoods,
  } = results[1];

  const createMoodMutation = useMutation({
    mutationFn: (rating: number) =>
      fetch("/api/mood-ratings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rating }),
      }),
    onSuccess: () => {
      refetchMoods();
    },
  });

  const handleMoodChange = (rating: number) => {
    createMoodMutation.mutate(rating);
  };

  const todayMood = moodRatings.find(
    (r) => new Date(r.date).toDateString() === new Date().toDateString(),
  );
  const hasPhotoToday = recentPhotos.some(
    (p) => new Date(p.date).toDateString() === new Date().toDateString(),
  );

  const weeklySummary = {
    photoCount: recentPhotos.filter(
      (p) => new Date(p.date) > new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
    ).length,
    avgMood:
      moodRatings.length > 0
        ? (
            moodRatings.reduce((acc, r) => acc + r.rating, 0) /
            moodRatings.length
          ).toFixed(1)
        : 0,
    streak: 0, // Needs more complex logic
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">{t("dailyJournal")}</h1>
        <p className="text-muted-foreground mt-1">
          {new Date().toLocaleDateString("ar-EG", {
            weekday: "long",
            year: "numeric",
            month: "long",
            day: "numeric",
          })}
        </p>
      </div>

      {!hasPhotoToday && (
        <Card className="p-4 bg-chart-4/10 border-chart-4/30">
          <div className="flex items-center gap-3">
            <Camera className="h-5 w-5 text-chart-4" />
            <p className="text-sm font-medium text-chart-4">
              {t("photoReminder")}
            </p>
          </div>
        </Card>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="space-y-6">
          <div>
            <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <Camera className="h-5 w-5" />
              {t("uploadPhoto")}
            </h2>
            <Button onClick={() => setAddMemoryOpen(true)} className="w-full">
              <Camera className="h-5 w-5 ml-2" />
              {t("addMemory")}
            </Button>
          </div>
        </div>

        <div className="space-y-6">
          <div>
            <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <Heart className="h-5 w-5" />
              {t("todayMood")}
            </h2>
            <Card className="p-4">
              {isLoadingMoods ? (
                <p>Loading...</p>
              ) : isErrorMoods ? (
                <p>Error loading mood data.</p>
              ) : (
                <MoodSelector
                  value={todayMood?.rating}
                  onChange={handleMoodChange}
                />
              )}
            </Card>
          </div>

          <Card className="p-4">
            <h3 className="font-semibold mb-3 flex items-center gap-2">
              <Calendar className="h-4 w-4" />
              ملخص هذا الأسبوع
            </h3>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">
                  الصور المضافة
                </span>
                <Badge variant="outline">{weeklySummary.photoCount} صور</Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">
                  متوسط المزاج
                </span>
                <Badge variant="outline">{weeklySummary.avgMood} / 5</Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">
                  الأيام المتتالية
                </span>
                <Badge variant="outline" className="bg-chart-2/10 text-chart-2">
                  {weeklySummary.streak} أيام 🔥
                </Badge>
              </div>
            </div>
          </Card>
        </div>
      </div>

      <div>
        <h2 className="text-lg font-semibold mb-4">الذكريات الأخيرة</h2>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {isLoadingPhotos ? (
            <p>Loading...</p>
          ) : isErrorPhotos ? (
            <p>Error loading photos.</p>
          ) : (
            recentPhotos.map((photo) => (
              <Card
                key={photo.id}
                className="overflow-hidden hover-elevate transition-all cursor-pointer"
                data-testid={`card-photo-${photo.id}`}
              >
                <div className="aspect-square relative">
                  <img
                    src={photo.photoUrl}
                    alt={photo.caption || ""}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-3">
                  <p className="text-sm font-medium line-clamp-1">
                    {photo.caption}
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    {new Date(photo.date).toLocaleDateString("ar-EG")}
                  </p>
                </div>
              </Card>
            ))
          )}
        </div>
      </div>

      <AddMemoryDialog
        open={addMemoryOpen}
        onOpenChange={setAddMemoryOpen}
        onSuccess={() => refetchPhotos()}
      />
    </div>
  );
}
