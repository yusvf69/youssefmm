import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useLanguage } from "@/lib/language-provider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/hooks/use-toast";
import { BookOpenCheck, Plus, Clock, CheckCircle2, Calendar, Sunrise, Sunset, Moon, Sun } from "lucide-react";
import { motion } from "framer-motion";
import { format, addDays } from "date-fns";
import { ar } from "date-fns/locale";

export default function QuranAzkar() {
  const { t, isRTL } = useLanguage();
  const { toast } = useToast();
  const [isQuranDialogOpen, setIsQuranDialogOpen] = useState(false);
  const [isAzkarDialogOpen, setIsAzkarDialogOpen] = useState(false);
  const [surahNumber, setSurahNumber] = useState("");
  const [ayahFrom, setAyahFrom] = useState("");
  const [ayahTo, setAyahTo] = useState("");
  const [targetDays, setTargetDays] = useState("");
  const [azkarTitle, setAzkarTitle] = useState("");
  const [azkarArabic, setAzkarArabic] = useState("");
  const [azkarTranslation, setAzkarTranslation] = useState("");
  const [azkarCategory, setAzkarCategory] = useState("morning");
  const [azkarRepetitions, setAzkarRepetitions] = useState("1");

  const { data: quranProgress = [] } = useQuery({
    queryKey: ["/api/quran/progress"],
    queryFn: () => fetch("/api/quran/progress").then(r => r.json()),
  });

  const { data: azkarList = [] } = useQuery({
    queryKey: ["/api/azkar"],
    queryFn: () => fetch("/api/azkar").then(r => r.json()),
  });

  const { data: prayerTimes } = useQuery({
    queryKey: ["/api/prayer-times"],
    queryFn: () => fetch("/api/prayer-times").then(r => r.json()),
  });

  const createQuranProgressMutation = useMutation({
    mutationFn: async (data: any) => apiRequest("POST", "/api/quran/progress", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/quran/progress"] });
      setIsQuranDialogOpen(false);
      setSurahNumber("");
      setAyahFrom("");
      setAyahTo("");
      setTargetDays("");
      toast({ title: isRTL ? "تم إضافة خطة الحفظ" : "Memorization plan added" });
    },
  });

  const updateQuranProgressMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) =>
      apiRequest("PATCH", `/api/quran/progress/${id}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/quran/progress"] });
      toast({ title: isRTL ? "تم تحديث التقدم" : "Progress updated" });
    },
  });

  const createAzkarMutation = useMutation({
    mutationFn: async (data: any) => apiRequest("POST", "/api/azkar", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/azkar"] });
      setIsAzkarDialogOpen(false);
      setAzkarTitle("");
      setAzkarArabic("");
      setAzkarTranslation("");
      toast({ title: isRTL ? "تم إضافة الذكر" : "Azkar added" });
    },
  });

  const updateAzkarMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) =>
      apiRequest("PATCH", `/api/azkar/${id}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/azkar"] });
    },
  });

  const calculateSchedule = (targetDays: number, totalAyahs: number) => {
    const ayahsPerDay = Math.ceil(totalAyahs / targetDays);
    return {
      ayahsPerDay,
      reviewSchedule: [1, 3, 7, 14, 30],
    };
  };

  const handleAddQuranProgress = () => {
    const surah = parseInt(surahNumber);
    const from = parseInt(ayahFrom);
    const to = parseInt(ayahTo);
    const days = parseInt(targetDays);
    
    if (!surah || !from || !to || !days) {
      toast({ title: isRTL ? "الرجاء ملء جميع الحقول" : "Please fill all fields", variant: "destructive" });
      return;
    }

    const totalAyahs = to - from + 1;
    const schedule = calculateSchedule(days, totalAyahs);
    const targetDate = addDays(new Date(), days);

    createQuranProgressMutation.mutate({
      surahNumber: surah,
      ayahFrom: from,
      ayahTo: to,
      targetDate: targetDate.toISOString(),
      status: "pending",
      reviewSchedule: JSON.stringify(schedule),
      notes: `${schedule.ayahsPerDay} ${isRTL ? "آيات في اليوم" : "ayahs per day"}`,
    });
  };

  const statusColor = {
    pending: "bg-gray-500",
    in_progress: "bg-blue-500",
    memorized: "bg-green-500",
    reviewing: "bg-yellow-500",
  };

  const categoryIcon = {
    morning: Sunrise,
    evening: Sunset,
    after_prayer: Moon,
    custom: Sun,
  };

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <BookOpenCheck className="w-8 h-8 text-primary" />
            <h1 className="text-3xl font-bold">{isRTL ? "القرآن والأذكار" : "Quran & Azkar"}</h1>
          </div>
        </div>

        <Tabs defaultValue="quran" className="w-full">
          <TabsList className="grid w-full grid-cols-3" data-testid="tabs-quran-azkar">
            <TabsTrigger value="quran" data-testid="tab-quran">{isRTL ? "حفظ القرآن" : "Quran Memorization"}</TabsTrigger>
            <TabsTrigger value="azkar" data-testid="tab-azkar">{isRTL ? "الأذكار" : "Azkar"}</TabsTrigger>
            <TabsTrigger value="prayer" data-testid="tab-prayer">{isRTL ? "مواقيت الصلاة" : "Prayer Times"}</TabsTrigger>
          </TabsList>

          <TabsContent value="quran" className="space-y-4">
            <div className="flex justify-between items-center">
              <h2 className="text-xl font-semibold">{isRTL ? "خطط الحفظ" : "Memorization Plans"}</h2>
              <Dialog open={isQuranDialogOpen} onOpenChange={setIsQuranDialogOpen}>
                <DialogTrigger asChild>
                  <Button data-testid="button-add-quran-plan">
                    <Plus className="w-4 h-4 mr-2" />
                    {isRTL ? "إضافة خطة حفظ" : "Add Plan"}
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>{isRTL ? "إضافة خطة حفظ جديدة" : "Add New Memorization Plan"}</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-4">
                    <div>
                      <Label>{isRTL ? "رقم السورة" : "Surah Number"}</Label>
                      <Input
                        type="number"
                        min="1"
                        max="114"
                        value={surahNumber}
                        onChange={(e) => setSurahNumber(e.target.value)}
                        placeholder={isRTL ? "1-114" : "1-114"}
                        data-testid="input-surah-number"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label>{isRTL ? "من آية" : "From Ayah"}</Label>
                        <Input
                          type="number"
                          min="1"
                          value={ayahFrom}
                          onChange={(e) => setAyahFrom(e.target.value)}
                          data-testid="input-ayah-from"
                        />
                      </div>
                      <div>
                        <Label>{isRTL ? "إلى آية" : "To Ayah"}</Label>
                        <Input
                          type="number"
                          min="1"
                          value={ayahTo}
                          onChange={(e) => setAyahTo(e.target.value)}
                          data-testid="input-ayah-to"
                        />
                      </div>
                    </div>
                    <div>
                      <Label>{isRTL ? "المدة (بالأيام)" : "Duration (days)"}</Label>
                      <Input
                        type="number"
                        min="1"
                        value={targetDays}
                        onChange={(e) => setTargetDays(e.target.value)}
                        placeholder={isRTL ? "عدد الأيام للحفظ" : "Number of days"}
                        data-testid="input-target-days"
                      />
                    </div>
                    {ayahFrom && ayahTo && targetDays && (
                      <div className="p-4 bg-primary/10 rounded">
                        <p className="text-sm font-medium">
                          {isRTL ? "الخطة المقترحة:" : "Suggested Plan:"}
                        </p>
                        <p className="text-sm">
                          {Math.ceil((parseInt(ayahTo) - parseInt(ayahFrom) + 1) / parseInt(targetDays))}{" "}
                          {isRTL ? "آيات في اليوم" : "ayahs per day"}
                        </p>
                      </div>
                    )}
                    <Button
                      onClick={handleAddQuranProgress}
                      disabled={createQuranProgressMutation.isPending}
                      className="w-full"
                      data-testid="button-save-quran-plan"
                    >
                      {createQuranProgressMutation.isPending ? (isRTL ? "جاري الحفظ..." : "Saving...") : (isRTL ? "حفظ" : "Save")}
                    </Button>
                  </div>
                </DialogContent>
              </Dialog>
            </div>

            <div className="grid gap-4">
              {quranProgress.length === 0 ? (
                <Card>
                  <CardContent className="p-12 text-center">
                    <BookOpenCheck className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
                    <p className="text-muted-foreground">
                      {isRTL ? "لا توجد خطط حفظ حتى الآن" : "No memorization plans yet"}
                    </p>
                  </CardContent>
                </Card>
              ) : (
                quranProgress.map((progress: any) => (
                  <motion.div
                    key={progress.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.3 }}
                  >
                    <Card data-testid={`quran-progress-${progress.id}`}>
                      <CardContent className="p-6">
                        <div className="flex items-start justify-between mb-4">
                          <div>
                            <h3 className="text-lg font-semibold">
                              {isRTL ? `سورة ${progress.surahNumber}` : `Surah ${progress.surahNumber}`}
                            </h3>
                            <p className="text-sm text-muted-foreground">
                              {isRTL ? `الآيات ${progress.ayahFrom} - ${progress.ayahTo}` : `Ayahs ${progress.ayahFrom} - ${progress.ayahTo}`}
                            </p>
                          </div>
                          <Badge className={statusColor[progress.status as keyof typeof statusColor]}>
                            {isRTL ? 
                              (progress.status === "pending" ? "قيد الانتظار" :
                               progress.status === "in_progress" ? "قيد التنفيذ" :
                               progress.status === "memorized" ? "محفوظ" : "مراجعة") :
                              progress.status}
                          </Badge>
                        </div>
                        <div className="space-y-2">
                          {progress.notes && (
                            <p className="text-sm">{progress.notes}</p>
                          )}
                          {progress.targetDate && (
                            <p className="text-sm text-muted-foreground flex items-center gap-2">
                              <Calendar className="w-4 h-4" />
                              {isRTL ? "التاريخ المستهدف: " : "Target: "}
                              {format(new Date(progress.targetDate), "PPP", { locale: isRTL ? ar : undefined })}
                            </p>
                          )}
                        </div>
                        <div className="mt-4 flex gap-2">
                          <Select
                            value={progress.status}
                            onValueChange={(value) =>
                              updateQuranProgressMutation.mutate({ id: progress.id, data: { status: value } })
                            }
                          >
                            <SelectTrigger data-testid={`select-status-${progress.id}`}>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="pending">{isRTL ? "قيد الانتظار" : "Pending"}</SelectItem>
                              <SelectItem value="in_progress">{isRTL ? "قيد التنفيذ" : "In Progress"}</SelectItem>
                              <SelectItem value="memorized">{isRTL ? "محفوظ" : "Memorized"}</SelectItem>
                              <SelectItem value="reviewing">{isRTL ? "مراجعة" : "Reviewing"}</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                ))
              )}
            </div>
          </TabsContent>

          <TabsContent value="azkar" className="space-y-4">
            <div className="flex justify-between items-center">
              <h2 className="text-xl font-semibold">{isRTL ? "الأذكار اليومية" : "Daily Azkar"}</h2>
              <Dialog open={isAzkarDialogOpen} onOpenChange={setIsAzkarDialogOpen}>
                <DialogTrigger asChild>
                  <Button data-testid="button-add-azkar">
                    <Plus className="w-4 h-4 mr-2" />
                    {isRTL ? "إضافة ذكر" : "Add Azkar"}
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>{isRTL ? "إضافة ذكر جديد" : "Add New Azkar"}</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-4">
                    <div>
                      <Label>{isRTL ? "العنوان" : "Title"}</Label>
                      <Input
                        value={azkarTitle}
                        onChange={(e) => setAzkarTitle(e.target.value)}
                        placeholder={isRTL ? "عنوان الذكر" : "Azkar title"}
                        data-testid="input-azkar-title"
                      />
                    </div>
                    <div>
                      <Label>{isRTL ? "النص العربي" : "Arabic Text"}</Label>
                      <Textarea
                        value={azkarArabic}
                        onChange={(e) => setAzkarArabic(e.target.value)}
                        placeholder={isRTL ? "النص بالعربية" : "Arabic text"}
                        className="text-right"
                        data-testid="input-azkar-arabic"
                      />
                    </div>
                    <div>
                      <Label>{isRTL ? "الترجمة" : "Translation"}</Label>
                      <Textarea
                        value={azkarTranslation}
                        onChange={(e) => setAzkarTranslation(e.target.value)}
                        placeholder={isRTL ? "الترجمة" : "Translation"}
                        data-testid="input-azkar-translation"
                      />
                    </div>
                    <div>
                      <Label>{isRTL ? "الفئة" : "Category"}</Label>
                      <Select value={azkarCategory} onValueChange={setAzkarCategory}>
                        <SelectTrigger data-testid="select-azkar-category">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="morning">{isRTL ? "أذكار الصباح" : "Morning"}</SelectItem>
                          <SelectItem value="evening">{isRTL ? "أذكار المساء" : "Evening"}</SelectItem>
                          <SelectItem value="after_prayer">{isRTL ? "بعد الصلاة" : "After Prayer"}</SelectItem>
                          <SelectItem value="custom">{isRTL ? "مخصص" : "Custom"}</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label>{isRTL ? "عدد التكرارات" : "Repetitions"}</Label>
                      <Input
                        type="number"
                        min="1"
                        value={azkarRepetitions}
                        onChange={(e) => setAzkarRepetitions(e.target.value)}
                        data-testid="input-azkar-repetitions"
                      />
                    </div>
                    <Button
                      onClick={() => createAzkarMutation.mutate({
                        title: azkarTitle,
                        arabicText: azkarArabic,
                        translation: azkarTranslation,
                        category: azkarCategory,
                        repetitions: parseInt(azkarRepetitions),
                      })}
                      disabled={!azkarTitle || !azkarArabic || createAzkarMutation.isPending}
                      className="w-full"
                      data-testid="button-save-azkar"
                    >
                      {createAzkarMutation.isPending ? (isRTL ? "جاري الحفظ..." : "Saving...") : (isRTL ? "حفظ" : "Save")}
                    </Button>
                  </div>
                </DialogContent>
              </Dialog>
            </div>

            <div className="grid gap-4">
              {["morning", "evening", "after_prayer", "custom"].map((category) => {
                const categoryAzkar = azkarList.filter((a: any) => a.category === category);
                if (categoryAzkar.length === 0) return null;

                const Icon = categoryIcon[category as keyof typeof categoryIcon];
                const categoryName = isRTL
                  ? (category === "morning" ? "أذكار الصباح" :
                     category === "evening" ? "أذكار المساء" :
                     category === "after_prayer" ? "بعد الصلاة" : "مخصص")
                  : category.replace("_", " ");

                return (
                  <div key={category}>
                    <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
                      <Icon className="w-5 h-5" />
                      {categoryName}
                    </h3>
                    <div className="space-y-3">
                      {categoryAzkar.map((azkar: any) => (
                        <motion.div
                          key={azkar.id}
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          transition={{ duration: 0.3 }}
                        >
                          <Card data-testid={`azkar-${azkar.id}`}>
                            <CardContent className="p-4">
                              <div className="flex items-start justify-between mb-2">
                                <h4 className="font-semibold">{azkar.title}</h4>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() =>
                                    updateAzkarMutation.mutate({
                                      id: azkar.id,
                                      data: { completed: !azkar.completed, lastCompleted: new Date().toISOString() },
                                    })
                                  }
                                  data-testid={`button-complete-azkar-${azkar.id}`}
                                >
                                  <CheckCircle2 className={`w-5 h-5 ${azkar.completed ? "text-green-500" : "text-muted-foreground"}`} />
                                </Button>
                              </div>
                              <p className="text-right text-lg mb-2 leading-loose">{azkar.arabicText}</p>
                              {azkar.translation && (
                                <p className="text-sm text-muted-foreground mb-2">{azkar.translation}</p>
                              )}
                              <div className="flex items-center justify-between">
                                <Badge variant="outline">{azkar.repetitions}x</Badge>
                                {azkar.lastCompleted && (
                                  <p className="text-xs text-muted-foreground">
                                    {isRTL ? "آخر مرة: " : "Last: "}
                                    {format(new Date(azkar.lastCompleted), "PPp", { locale: isRTL ? ar : undefined })}
                                  </p>
                                )}
                              </div>
                            </CardContent>
                          </Card>
                        </motion.div>
                      ))}
                    </div>
                  </div>
                );
              })}
              {azkarList.length === 0 && (
                <Card>
                  <CardContent className="p-12 text-center">
                    <Moon className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
                    <p className="text-muted-foreground">
                      {isRTL ? "لا توجد أذكار حتى الآن" : "No azkar yet"}
                    </p>
                  </CardContent>
                </Card>
              )}
            </div>
          </TabsContent>

          <TabsContent value="prayer" className="space-y-4">
            <h2 className="text-xl font-semibold">{isRTL ? "مواقيت الصلاة اليوم" : "Today's Prayer Times"}</h2>
            <Card>
              <CardContent className="p-6">
                {prayerTimes ? (
                  <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                    {["fajr", "dhuhr", "asr", "maghrib", "isha"].map((prayer) => (
                      <motion.div
                        key={prayer}
                        whileHover={{ scale: 1.05 }}
                        className="text-center p-4 rounded-lg bg-primary/5"
                        data-testid={`prayer-time-${prayer}`}
                      >
                        <Clock className="w-8 h-8 mx-auto mb-2 text-primary" />
                        <p className="font-semibold capitalize">{isRTL ?
                          (prayer === "fajr" ? "الفجر" :
                           prayer === "dhuhr" ? "الظهر" :
                           prayer === "asr" ? "العصر" :
                           prayer === "maghrib" ? "المغرب" : "العشاء") : prayer}
                        </p>
                        <p className="text-2xl font-bold">{prayerTimes[prayer]}</p>
                      </motion.div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <Clock className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
                    <p className="text-muted-foreground">
                      {isRTL ? "سيتم إضافة مواقيت الصلاة قريباً" : "Prayer times will be added soon"}
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </motion.div>
    </div>
  );
}
