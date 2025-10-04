export class NotificationService {
  private static checkInterval: NodeJS.Timeout | null = null;
  private static notificationPermission: NotificationPermission = 'default';
  private static audioContext: AudioContext | null = null;

  static async init() {
    if ('Notification' in window) {
      this.notificationPermission = Notification.permission;
      if (this.notificationPermission === 'default') {
        const permission = await Notification.requestPermission();
        this.notificationPermission = permission;
      }
    }
    
    this.audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
    
    this.startAlarmChecker();
  }

  static async requestPermission(): Promise<boolean> {
    if (!('Notification' in window)) {
      console.warn('This browser does not support notifications');
      return false;
    }

    if (this.notificationPermission === 'granted') {
      return true;
    }

    const permission = await Notification.requestPermission();
    this.notificationPermission = permission;
    return permission === 'granted';
  }

  static async showNotification(title: string, options?: NotificationOptions) {
    if (this.notificationPermission !== 'granted') {
      const granted = await this.requestPermission();
      if (!granted) return;
    }

    const notification = new Notification(title, {
      icon: '/icon-192.png',
      badge: '/icon-192.png',
      ...options,
    });

    notification.onclick = () => {
      window.focus();
      notification.close();
    };

    return notification;
  }

  static playAlarmSound() {
    if (!this.audioContext) {
      this.audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
    }

    const oscillator = this.audioContext.createOscillator();
    const gainNode = this.audioContext.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(this.audioContext.destination);

    oscillator.frequency.value = 800;
    oscillator.type = 'sine';

    gainNode.gain.setValueAtTime(0.3, this.audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.5);

    oscillator.start(this.audioContext.currentTime);
    oscillator.stop(this.audioContext.currentTime + 0.5);

    setTimeout(() => {
      const oscillator2 = this.audioContext!.createOscillator();
      const gainNode2 = this.audioContext!.createGain();

      oscillator2.connect(gainNode2);
      gainNode2.connect(this.audioContext!.destination);

      oscillator2.frequency.value = 1000;
      oscillator2.type = 'sine';

      gainNode2.gain.setValueAtTime(0.3, this.audioContext!.currentTime);
      gainNode2.gain.exponentialRampToValueAtTime(0.01, this.audioContext!.currentTime + 0.5);

      oscillator2.start(this.audioContext!.currentTime);
      oscillator2.stop(this.audioContext!.currentTime + 0.5);
    }, 200);
  }

  static speak(text: string, lang: string = 'ar-SA') {
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = lang;
      utterance.rate = 0.9;
      utterance.pitch = 1;
      window.speechSynthesis.speak(utterance);
    }
  }

  static async checkAlarms() {
    try {
      const response = await fetch('/api/alarms/check');
      if (!response.ok) return;
      
      const alarms = await response.json();
      if (!Array.isArray(alarms) || alarms.length === 0) return;

      for (const alarm of alarms) {
        try {
          const taskResponse = await fetch(`/api/tasks`);
          if (!taskResponse.ok) continue;
          
          const tasks = await taskResponse.json();
          const task = tasks.find((t: any) => t.id === alarm.taskId);
          if (!task) continue;

          if (alarm.isFiveMinuteWarning) {
            this.showNotification('تنبيه: قبل 5 دقائق', {
              body: `المهمة: ${task.title} ستبدأ خلال 5 دقائق`,
              tag: `alarm-warning-${alarm.id}`,
            });
            this.playAlarmSound();
            this.speak(`تنبيه: المهمة ${task.title} ستبدأ خلال 5 دقائق`, 'ar-SA');
            
            await fetch(`/api/alarms/${alarm.id}/warning-shown`, { method: 'POST' });
          } else {
            this.showNotification('تنبيه: حان الوقت!', {
              body: `المهمة: ${task.title}`,
              tag: `alarm-${alarm.id}`,
              requireInteraction: true,
            });
            this.playAlarmSound();
            this.speak(`حان وقت المهمة: ${task.title}`, 'ar-SA');

            await fetch(`/api/alarms/${alarm.id}/acknowledge`, { method: 'POST' });
          }
        } catch (taskError) {
          console.error('Error processing alarm:', taskError);
        }
      }
    } catch (error) {
      console.error('Error checking alarms:', error);
    }
  }

  static startAlarmChecker() {
    if (this.checkInterval) {
      clearInterval(this.checkInterval);
    }

    this.checkAlarms();
    
    this.checkInterval = setInterval(() => {
      this.checkAlarms();
    }, 60000);
  }

  static stopAlarmChecker() {
    if (this.checkInterval) {
      clearInterval(this.checkInterval);
      this.checkInterval = null;
    }
  }
}
