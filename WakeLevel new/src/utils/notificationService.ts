/**
 * Push Notification & Wakeboard Training Reminder Service
 * Reminds the user to train and log sessions if they haven't opened the journal in > 3 days.
 */

export const WAKE_MOTIVATION_PHRASES = [
  {
    title: 'Эй, райдер, доска заскучала по воде! 🤙',
    body: 'Прошло уже больше 3 дней с последней записи в журнале WakeLevel. Вода зовёт — время взорвать кикер и прогрессировать!',
  },
  {
    title: 'Вода — идеальное стекло (glass water)! 🏄‍♂️',
    body: 'Не упускай каталку! Загляни в журнал тренировок WakeLevel, запланируй сет и запиши новые успехи.',
  },
  {
    title: 'Твой Tantrum и 360 сами себя не приземлят! 🔥',
    body: 'Уже 3 дня без тренировок на воде. Пора на лебёдку или за катер — закрепи свои трюки в стабил!',
  },
  {
    title: 'Погода шепчет: пора зарезать пятку! 🤙',
    body: 'Свежий ветер и идеальный флэт ждут тебя. Открой дневник тренировок WakeLevel и поставь новую цель!',
  },
  {
    title: 'Рукоятку фала к переднему бедру и вперёд! 🌊',
    body: 'Регулярность — главный секрет амплитудных вылетов. Прошло более 3 дней с последней тренировки, не теряй накат!',
  },
  {
    title: 'Время крутить градусы и брать сочные грэбы! ⚡️',
    body: 'Открой журнал WakeLevel: проверь подводящие упражнения и зафиксируй прогресс в любимом вейк-парке!',
  },
  {
    title: 'Катер прогрет, лебёдка на ходу! 🚀',
    body: 'Уже более 72 часов без катки. Собирай борд, бери спасжилет и шлем — встречаемся на споте!',
  },
  {
    title: 'Прогресс любит смелых и постоянных! 🏆',
    body: '3 дня без отметок в журнале. Вспомни чувство идеального приводнения и отправляйся на воду!',
  },
];

const LAST_JOURNAL_OPEN_KEY = 'wakelevel_last_journal_open';
const NOTIFICATION_ENABLED_KEY = 'wakelevel_notifications_enabled';
const LAST_NOTIFICATION_SENT_KEY = 'wakelevel_last_notification_sent';

/**
 * Check if Web Notifications are supported in current browser / device
 */
export function isNotificationSupported(): boolean {
  return typeof window !== 'undefined' && 'Notification' in window;
}

/**
 * Get current notification permission
 */
export function getNotificationPermission(): NotificationPermission | 'unsupported' {
  if (!isNotificationSupported()) return 'unsupported';
  return Notification.permission;
}

/**
 * Check if notifications are enabled by the user in app settings
 */
export function isNotificationEnabledInApp(): boolean {
  const saved = localStorage.getItem(NOTIFICATION_ENABLED_KEY);
  return saved !== null ? saved === 'true' : true;
}

/**
 * Set notification preference in app settings
 */
export function setNotificationEnabledInApp(enabled: boolean): void {
  localStorage.setItem(NOTIFICATION_ENABLED_KEY, String(enabled));
}

/**
 * Register Service Worker if supported
 */
export async function registerWakeServiceWorker(): Promise<ServiceWorkerRegistration | null> {
  if (typeof window === 'undefined' || !('serviceWorker' in navigator)) {
    return null;
  }

  try {
    const reg = await navigator.serviceWorker.register('/sw.js');
    return reg;
  } catch (err) {
    console.warn('Service worker registration failed:', err);
    return null;
  }
}

/**
 * Request notification permission from user
 */
export async function requestNotificationPermission(): Promise<NotificationPermission | 'unsupported'> {
  if (!isNotificationSupported()) return 'unsupported';

  try {
    const permission = await Notification.requestPermission();
    if (permission === 'granted') {
      setNotificationEnabledInApp(true);
      await registerWakeServiceWorker();
    }
    return permission;
  } catch (err) {
    console.warn('Failed to request notification permission:', err);
    return Notification.permission;
  }
}

/**
 * Record timestamp when user opened or interacted with training journal
 */
export function recordTrainingLogVisit(): void {
  try {
    localStorage.setItem(LAST_JOURNAL_OPEN_KEY, Date.now().toString());
  } catch (_) {}
}

/**
 * Get last training log visit timestamp (ms)
 */
export function getLastTrainingLogVisit(): number {
  try {
    const val = localStorage.getItem(LAST_JOURNAL_OPEN_KEY);
    if (val) {
      const parsed = parseInt(val, 10);
      if (!isNaN(parsed) && parsed > 0) return parsed;
    }
  } catch (_) {}
  return Date.now();
}

/**
 * Get number of days elapsed since last training log open
 */
export function getDaysSinceLastTrainingLog(): number {
  const last = getLastTrainingLogVisit();
  const diffMs = Date.now() - last;
  return Math.max(0, Math.floor(diffMs / (24 * 60 * 60 * 1000)));
}

/**
 * Pick a random motivation phrase
 */
export function getRandomMotivationPhrase() {
  const index = Math.floor(Math.random() * WAKE_MOTIVATION_PHRASES.length);
  return WAKE_MOTIVATION_PHRASES[index];
}

/**
 * Send browser push notification with wakeboarding motivation
 */
export async function sendWakeTrainingPushNotification(force: boolean = false): Promise<boolean> {
  if (!isNotificationSupported()) return false;
  if (Notification.permission !== 'granted') return false;
  if (!force && !isNotificationEnabledInApp()) return false;

  const daysSince = getDaysSinceLastTrainingLog();

  // If not forced, check if at least 3 days (or 72 hours) have elapsed
  if (!force && daysSince < 3) {
    return false;
  }

  // Throttle notifications so user is not alerted more than once per 12 hours
  if (!force) {
    const lastSent = parseInt(localStorage.getItem(LAST_NOTIFICATION_SENT_KEY) || '0', 10);
    const twelveHoursMs = 12 * 60 * 60 * 1000;
    if (Date.now() - lastSent < twelveHoursMs) {
      return false;
    }
  }

  const phrase = getRandomMotivationPhrase();
  const notificationOptions = {
    body: phrase.body,
    icon: '/vite.svg',
    badge: '/vite.svg',
    tag: 'wakelevel-training-reminder',
    renotify: true,
    data: {
      url: '/',
      timestamp: Date.now(),
    },
  } as NotificationOptions;

  try {
    // Try service worker notification first (better background & mobile support)
    if ('serviceWorker' in navigator) {
      const reg = await navigator.serviceWorker.ready.catch(() => null);
      if (reg && reg.showNotification) {
        await reg.showNotification(phrase.title, notificationOptions);
        localStorage.setItem(LAST_NOTIFICATION_SENT_KEY, Date.now().toString());
        return true;
      }
    }

    // Fallback to standard window Notification
    const notif = new Notification(phrase.title, notificationOptions);
    notif.onclick = () => {
      window.focus();
      notif.close();
    };

    localStorage.setItem(LAST_NOTIFICATION_SENT_KEY, Date.now().toString());
    return true;
  } catch (err) {
    console.warn('Could not display notification:', err);
    return false;
  }
}

/**
 * Initialize periodic check for training reminder (e.g. on app load / focus)
 */
export function initTrainingReminderCheck(onTrigger?: (phrase: { title: string; body: string }) => void): () => void {
  // Try registering service worker
  registerWakeServiceWorker().catch(() => {});

  const check = async () => {
    const daysSince = getDaysSinceLastTrainingLog();
    if (daysSince >= 3 && isNotificationEnabledInApp() && Notification.permission === 'granted') {
      const sent = await sendWakeTrainingPushNotification(false);
      if (sent && onTrigger) {
        onTrigger(getRandomMotivationPhrase());
      }
    }
  };

  // Run on start with a short delay to not block rendering
  const timeoutId = setTimeout(check, 3500);

  // Check when user returns to the tab
  const handleVisibilityChange = () => {
    if (document.visibilityState === 'visible') {
      check();
    }
  };

  document.addEventListener('visibilitychange', handleVisibilityChange);

  // Periodic interval every 4 hours
  const intervalId = setInterval(check, 4 * 60 * 60 * 1000);

  return () => {
    clearTimeout(timeoutId);
    clearInterval(intervalId);
    document.removeEventListener('visibilitychange', handleVisibilityChange);
  };
}
