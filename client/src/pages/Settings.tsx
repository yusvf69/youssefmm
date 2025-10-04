import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import { ThemeToggle } from "@/components/ThemeToggle";
import { LanguageToggle } from "@/components/LanguageToggle";
import { Bell, Shield, Award, Download, Trash2, User, Heart, AlarmClock } from "lucide-react";
import { useState, useEffect } from "react";
import { useLanguage } from "@/lib/language-provider";
import { useMutation, useQuery } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { NotificationService } from "@/lib/notification-service";
import type { UserPreference } from "@shared/schema";

export default function Settings() {
  const { t, language } = useLanguage();
  const { toast } = useToast();
  const [notifications, setNotifications] = useState(true);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [taskPoints, setTaskPoints] = useState('10');
  const [goalPoints, setGoalPoints] = useState('50');
  
  const [userName, setUserName] = useState('');
  const [userInterests, setUserInterests] = useState('');
  const [userGoals, setUserGoals] = useState('');

  const { data: preferences = [] } = useQuery<UserPreference[]>({
    queryKey: ['/api/preferences'],
  });

  useEffect(() => {
    const namePref = preferences.find(p => p.key === 'user_name');
    const interestsPref = preferences.find(p => p.key === 'user_interests');
    const goalsPref = preferences.find(p => p.key === 'user_goals');
    
    if (namePref) setUserName(namePref.value);
    if (interestsPref) setUserInterests(interestsPref.value);
    if (goalsPref) setUserGoals(goalsPref.value);
  }, [preferences]);

  const savePreferenceMutation = useMutation({
    mutationFn: async (data: { key: string; value: string; category?: string }) => {
      return await apiRequest('POST', '/api/preferences', data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/preferences'] });
      toast({
        title: t('saveChanges'),
        description: language === 'ar' ? 'تم حفظ التغييرات بنجاح' : 'Changes saved successfully',
      });
    },
  });

  const handleSavePersonalInfo = () => {
    if (userName) {
      savePreferenceMutation.mutate({ key: 'user_name', value: userName, category: 'personal' });
    }
    if (userInterests) {
      savePreferenceMutation.mutate({ key: 'user_interests', value: userInterests, category: 'personal' });
    }
    if (userGoals) {
      savePreferenceMutation.mutate({ key: 'user_goals', value: userGoals, category: 'personal' });
    }
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <h1 className="text-3xl font-bold">{t('settings')}</h1>

      <Card className="p-6">
        <div className="space-y-6">
          <div>
            <h2 className="text-lg font-semibold flex items-center gap-2 mb-4">
              <Heart className="h-5 w-5 text-primary" />
              {language === 'ar' ? 'معلوماتك الشخصية - دعي مريم تعرفك أكثر' : 'Your Personal Info - Let Mariam Know You Better'}
            </h2>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="user-name">
                  {language === 'ar' ? 'اسمك' : 'Your Name'}
                </Label>
                <Input
                  id="user-name"
                  value={userName}
                  onChange={(e) => setUserName(e.target.value)}
                  placeholder={language === 'ar' ? 'مثال: أحمد' : 'Example: Ahmed'}
                  data-testid="input-user-name"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="user-interests">
                  {language === 'ar' ? 'اهتماماتك وهواياتك' : 'Your Interests & Hobbies'}
                </Label>
                <Textarea
                  id="user-interests"
                  value={userInterests}
                  onChange={(e) => setUserInterests(e.target.value)}
                  placeholder={language === 'ar' ? 'مثال: القراءة، البرمجة، الرياضة، السفر...' : 'Example: Reading, Programming, Sports, Travel...'}
                  data-testid="textarea-user-interests"
                  className="min-h-[80px]"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="user-goals">
                  {language === 'ar' ? 'أهدافك وطموحاتك' : 'Your Goals & Aspirations'}
                </Label>
                <Textarea
                  id="user-goals"
                  value={userGoals}
                  onChange={(e) => setUserGoals(e.target.value)}
                  placeholder={language === 'ar' ? 'مثال: تعلم لغة جديدة، تحسين لياقتي، توفير المال...' : 'Example: Learn a new language, improve fitness, save money...'}
                  data-testid="textarea-user-goals"
                  className="min-h-[80px]"
                />
              </div>

              <Button 
                onClick={handleSavePersonalInfo} 
                className="w-full"
                disabled={savePreferenceMutation.isPending}
                data-testid="button-save-personal-info"
              >
                {language === 'ar' ? '💙 حفظ معلوماتي' : '💙 Save My Info'}
              </Button>

              <p className="text-xs text-muted-foreground text-center">
                {language === 'ar' 
                  ? 'ستستخدم مريم هذه المعلومات لتفهمك بشكل أفضل وتقدم لك تجربة شخصية'
                  : 'Mariam will use this information to understand you better and provide a personalized experience'}
              </p>
            </div>
          </div>

          <Separator />

          <div>
            <h2 className="text-lg font-semibold flex items-center gap-2 mb-4">
              <Bell className="h-5 w-5" />
              {t('notifications')}
            </h2>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label htmlFor="notifications">{t('enableNotifications')}</Label>
                  <p className="text-sm text-muted-foreground">
                    {t('receiveNotifications')}
                  </p>
                </div>
                <Switch
                  id="notifications"
                  checked={notifications}
                  onCheckedChange={setNotifications}
                  data-testid="switch-notifications"
                />
              </div>

              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label htmlFor="sound">{t('sound')}</Label>
                  <p className="text-sm text-muted-foreground">
                    {t('playSounds')}
                  </p>
                </div>
                <Switch
                  id="sound"
                  checked={soundEnabled}
                  onCheckedChange={setSoundEnabled}
                  data-testid="switch-sound"
                />
              </div>

              <Separator className="my-4" />

              <Button 
                variant="outline" 
                className="w-full justify-start"
                data-testid="button-enable-alarms"
                onClick={async () => {
                  const granted = await NotificationService.requestPermission();
                  toast({
                    title: granted 
                      ? (language === 'ar' ? 'تم تفعيل التنبيهات!' : 'Alarms Enabled!') 
                      : (language === 'ar' ? 'لم يتم منح الإذن' : 'Permission Denied'),
                    description: granted
                      ? (language === 'ar' ? 'سيتم إرسال تنبيهات صوتية قبل 5 دقائق من كل مهمة' : 'Sound alerts will be sent 5 minutes before each task')
                      : (language === 'ar' ? 'يرجى السماح بالإشعارات من إعدادات المتصفح' : 'Please allow notifications from browser settings'),
                  });
                }}
              >
                <AlarmClock className="h-4 w-4 ml-2" />
                {language === 'ar' ? 'تفعيل نظام التنبيهات والألارم' : 'Enable Alarms & Notifications'}
              </Button>
            </div>
          </div>

          <Separator />

          <div>
            <h2 className="text-lg font-semibold flex items-center gap-2 mb-4">
              {t('appearance')}
            </h2>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>{t('darkMode')}</Label>
                  <p className="text-sm text-muted-foreground">
                    {t('switchTheme')}
                  </p>
                </div>
                <ThemeToggle />
              </div>

              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>{t('language')}</Label>
                  <p className="text-sm text-muted-foreground">
                    {language === 'ar' ? 'اللغة العربية / English' : 'Arabic / English'}
                  </p>
                </div>
                <LanguageToggle />
              </div>
            </div>
          </div>

          <Separator />

          <div>
            <h2 className="text-lg font-semibold flex items-center gap-2 mb-4">
              <Award className="h-5 w-5" />
              {t('pointsSystem')}
            </h2>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="task-points">{t('taskPoints')}</Label>
                <Input
                  id="task-points"
                  type="number"
                  value={taskPoints}
                  onChange={(e) => setTaskPoints(e.target.value)}
                  data-testid="input-task-points"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="goal-points">{t('goalPoints')}</Label>
                <Input
                  id="goal-points"
                  type="number"
                  value={goalPoints}
                  onChange={(e) => setGoalPoints(e.target.value)}
                  data-testid="input-goal-points"
                />
              </div>

              <Button variant="outline" className="w-full" data-testid="button-save-points">
                {t('saveChanges')}
              </Button>
            </div>
          </div>

          <Separator />

          <div>
            <h2 className="text-lg font-semibold flex items-center gap-2 mb-4">
              <Shield className="h-5 w-5" />
              {t('dataPrivacy')}
            </h2>
            <div className="space-y-3">
              <Button variant="outline" className="w-full justify-start" data-testid="button-export">
                <Download className="h-4 w-4 ml-2" />
                {t('exportData')}
              </Button>

              <Button
                variant="outline"
                className="w-full justify-start text-destructive hover:text-destructive"
                data-testid="button-delete-data"
              >
                <Trash2 className="h-4 w-4 ml-2" />
                {t('deleteData')}
              </Button>
            </div>
          </div>
        </div>
      </Card>

      <Card className="p-4 bg-muted/50">
        <p className="text-sm text-muted-foreground text-center">
          {language === 'ar' ? 'إدارتي - الإصدار 1.0.0' : 'Idaraty - Version 1.0.0'}
        </p>
      </Card>
    </div>
  );
}
