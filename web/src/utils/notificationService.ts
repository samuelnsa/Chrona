import { SoundService } from './soundService';

// Service de gestion des notifications
export class NotificationService {
  private static hasPermission = false;

  // Initialiser la permission et le service audio
  static initialize() {
    if ('Notification' in window && Notification.permission === 'granted') {
      this.hasPermission = true;
    }
    SoundService.initialize();
  }

  // Demander la permission pour les notifications
  static async requestPermission(): Promise<boolean> {
    if (!('Notification' in window)) {
      console.warn('Ce navigateur ne supporte pas les notifications');
      return false;
    }

    if (Notification.permission === 'granted') {
      this.hasPermission = true;
      return true;
    }

    if (Notification.permission !== 'denied') {
      try {
        const permission = await Notification.requestPermission();
        this.hasPermission = permission === 'granted';
        return this.hasPermission;
      } catch (error) {
        console.error('Erreur lors de la demande de permission:', error);
        return false;
      }
    }

    return false;
  }

  // Envoyer une notification
  static sendNotification(
    title: string,
    options?: {
      body?: string;
      icon?: string;
      badge?: string;
      tag?: string;
      data?: any;
      requireInteraction?: boolean;
      vibrate?: number[];
    }
  ): Notification | null {
    // Vérifier à nouveau la permission au moment de l'envoi
    if ('Notification' in window && Notification.permission === 'granted') {
      this.hasPermission = true;
    }

    if (!this.hasPermission || Notification.permission !== 'granted') {
      console.warn('Permission de notification non accordée');
      return null;
    }

    const defaultOptions = {
      icon: '/logo-chrona.svg',
      badge: '/favicon.svg',
      requireInteraction: false,
      ...options,
    };

    try {
      const notification = new Notification(title, defaultOptions);
      
      notification.onclick = () => {
        window.focus();
        notification.close();
      };

      // Auto-fermer après 10 secondes si pas d'interaction requise
      if (!defaultOptions.requireInteraction) {
        setTimeout(() => notification.close(), 10000);
      }

      return notification;
    } catch (error) {
      console.error('Erreur lors de l\'envoi de la notification:', error);
      return null;
    }
  }

  // Notification pour une tâche
  static notifyTask(taskTitle: string, timeLeft: string, priority: string) {
    const priorityEmojis: Record<string, string> = {
      urgent: '🔥',
      high: '⚡',
      medium: '📌',
      low: '💡',
    };

    const emoji = priorityEmojis[priority] || '📋';

    // Jouer un son adapté à la priorité
    if (priority === 'urgent') {
      SoundService.playNotificationSound('urgent');
    } else if (priority === 'high') {
      SoundService.playNotificationSound('warning');
    } else {
      SoundService.playNotificationSound('info');
    }

    return this.sendNotification(
      `${emoji} Tâche à venir : ${taskTitle}`,
      {
        body: `Dans ${timeLeft}`,
        tag: `task-${Date.now()}`,
        requireInteraction: priority === 'urgent',
        vibrate: priority === 'urgent' ? [200, 100, 200] : [100],
      }
    );
  }

  // Notification pour un événement
  static notifyEvent(eventTitle: string, timeLeft: string, location?: string) {
    SoundService.playNotificationSound('warning');
    
    return this.sendNotification(
      `📅 Événement à venir : ${eventTitle}`,
      {
        body: location 
          ? `Dans ${timeLeft} - 📍 ${location}` 
          : `Dans ${timeLeft}`,
        tag: `event-${Date.now()}`,
        vibrate: [100, 50, 100],
      }
    );
  }

  // Notification pour un objectif
  static notifyGoalDeadline(goalTitle: string, daysLeft: number) {
    const emoji = daysLeft <= 3 ? '🚨' : daysLeft <= 7 ? '⚠️' : '🎯';
    
    if (daysLeft <= 3) {
      SoundService.playNotificationSound('urgent');
    } else {
      SoundService.playNotificationSound('warning');
    }
    
    return this.sendNotification(
      `${emoji} Échéance d'objectif approche`,
      {
        body: `"${goalTitle}" - ${daysLeft} jour(s) restant(s)`,
        tag: `goal-${Date.now()}`,
        requireInteraction: daysLeft <= 3,
        vibrate: daysLeft <= 3 ? [200, 100, 200] : [100],
      }
    );
  }

  // Notification de célébration
  static celebrateCompletion(type: 'task' | 'goal', title: string) {
    const messages = {
      task: ['🎉 Bravo !', '✨ Bien joué !', '🌟 Excellent !', '🚀 Super !'],
      goal: ['🏆 Objectif atteint !', '👑 Champion !', '💪 Incroyable !', '🎊 Félicitations !'],
    };

    const randomMessage = messages[type][Math.floor(Math.random() * messages[type].length)];

    // Jouer un son de célébration
    SoundService.playCelebrationSound();

    return this.sendNotification(randomMessage, {
      body: `"${title}" terminé avec succès !`,
      tag: `celebration-${Date.now()}`,
      vibrate: [100, 50, 100, 50, 100],
    });
  }

  // Vérifier le statut de la permission
  static getPermissionStatus(): NotificationPermission {
    return 'Notification' in window ? Notification.permission : 'denied';
  }
}

// Calculer le temps restant avant une date/heure
export function calculateTimeLeft(targetDate: string, targetTime?: string): {
  minutes: number;
  hours: number;
  days: number;
  formatted: string;
} {
  const now = new Date();
  let target = new Date(targetDate);

  if (targetTime) {
    const [hours, minutes] = targetTime.split(':').map(Number);
    target.setHours(hours, minutes, 0, 0);
  }

  const diff = target.getTime() - now.getTime();
  const minutes = Math.floor(diff / 60000);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);

  let formatted = '';
  if (days > 0) {
    formatted = `${days} jour${days > 1 ? 's' : ''}`;
  } else if (hours > 0) {
    formatted = `${hours} heure${hours > 1 ? 's' : ''}`;
  } else if (minutes > 0) {
    formatted = `${minutes} minute${minutes > 1 ? 's' : ''}`;
  } else {
    formatted = 'maintenant';
  }

  return { minutes, hours, days, formatted };
}

// Vérifier si une notification doit être envoyée
export function shouldNotify(
  targetDate: string,
  targetTime?: string,
  notifyBefore: number = 15 // minutes
): boolean {
  const { minutes } = calculateTimeLeft(targetDate, targetTime);
  
  // Notifier si dans les X minutes et pas encore passé
  return minutes > 0 && minutes <= notifyBefore;
}

// Obtenir les paliers de rappel (pour notifications progressives)
export function getReminderTimes(notifyBefore: number): number[] {
  // Par exemple, si notifyBefore = 30 min, on aura des rappels à 30min, 15min, 5min
  const reminders: number[] = [notifyBefore];
  
  if (notifyBefore >= 30) {
    reminders.push(15, 5); // 15 min et 5 min avant
  } else if (notifyBefore >= 15) {
    reminders.push(5); // 5 min avant
  }
  
  return reminders.sort((a, b) => b - a); // Tri décroissant
}

// Vérifier quel rappel doit être envoyé
export function getActiveReminder(
  targetDate: string,
  targetTime: string | undefined,
  notifyBefore: number,
  lastNotifiedAt?: number
): number | null {
  const { minutes } = calculateTimeLeft(targetDate, targetTime);
  const reminders = getReminderTimes(notifyBefore);
  
  // Trouver le rappel actif
  for (const reminder of reminders) {
    // Si on est dans la fenêtre du rappel (avec une marge de 1 minute)
    if (minutes > 0 && minutes <= reminder && minutes > (reminder - 2)) {
      // Vérifier qu'on n'a pas déjà envoyé cette alerte récemment (dans les 2 dernières minutes)
      if (!lastNotifiedAt || (Date.now() - lastNotifiedAt) > 2 * 60 * 1000) {
        return reminder;
      }
    }
  }
  
  return null;
}
