import React, { useRef, useState } from 'react';
import {
  AlertCircle,
  Award,
  Bell,
  BellRing,
  Camera,
  Check,
  ChevronRight,
  Image as ImageIcon,
  Info,
  LogIn,
  RefreshCw,
  RotateCcw,
  Send,
  Shield,
  ShieldCheck,
  Sparkles,
  Star,
  Trophy,
  Upload,
  User,
  X,
} from 'lucide-react';
import { getCurrentAuthUser } from '../utils/auth';
import { getAchievementsStatus } from '../data/achievements';
import { GRADE_THRESHOLDS } from '../utils/grading';
import { GradingResult, Trick, UserProfile } from '../types';
import {
  getNotificationPermission,
  isNotificationEnabledInApp,
  requestNotificationPermission,
  sendWakeTrainingPushNotification,
  setNotificationEnabledInApp,
} from '../utils/notificationService';

interface ProfileModalProps {
  profile: UserProfile;
  grading: GradingResult;
  tricks: Trick[];
  onClose: () => void;
  onUpdateProfile: (updated: UserProfile) => void;
  onResetData: () => void;
  onNavigateToAchievements: () => void;
  onOpenAuth: () => void;
}

const AVATARS = [
  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=250',
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=250',
  'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=250',
  'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=250',
];

export const ProfileModal: React.FC<ProfileModalProps> = ({
  profile,
  grading,
  tricks,
  onClose,
  onUpdateProfile,
  onResetData,
  onNavigateToAchievements,
  onOpenAuth,
}) => {
  const [name, setName] = useState(profile.name);
  const [cablePark, setCablePark] = useState(profile.cablePark);
  const [stance, setStance] = useState<'regular' | 'goofy'>(profile.stance);
  const [avatar, setAvatar] = useState(profile.avatar);
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [notificationPerm, setNotificationPerm] = useState<NotificationPermission | 'unsupported'>(getNotificationPermission);
  const [notificationsEnabled, setNotificationsEnabled] = useState<boolean>(isNotificationEnabledInApp);
  const [testSent, setTestSent] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const authUser = getCurrentAuthUser();
  const { unlockedCount, totalCount, totalPercent } = getAchievementsStatus(profile, grading, tricks);

  const handleRequestPush = async () => {
    const res = await requestNotificationPermission();
    setNotificationPerm(res);
    if (res === 'granted') {
      setNotificationsEnabled(true);
    }
  };

  const handleToggleNotifications = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.checked;
    setNotificationsEnabled(val);
    setNotificationEnabledInApp(val);
    if (val && notificationPerm !== 'granted') {
      handleRequestPush();
    }
  };

  const handleSendTestPush = async () => {
    if (notificationPerm !== 'granted') {
      const res = await requestNotificationPermission();
      setNotificationPerm(res);
      if (res !== 'granted') return;
    }
    const sent = await sendWakeTrainingPushNotification(true);
    if (sent) {
      setTestSent(true);
      setTimeout(() => setTestSent(false), 3000);
    }
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        // Resize and crop to 250x250 for optimal performance & localStorage size (~15-20 KB)
        const canvas = document.createElement('canvas');
        const size = 250;
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          const minDim = Math.min(img.width, img.height);
          const sx = (img.width - minDim) / 2;
          const sy = (img.height - minDim) / 2;
          ctx.drawImage(img, sx, sy, minDim, minDim, 0, 0, size, size);
          const dataUrl = canvas.toDataURL('image/jpeg', 0.82);
          setAvatar(dataUrl);
        }
      };
      img.src = event.target?.result as string;
    };
    reader.readAsDataURL(file);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateProfile({
      ...profile,
      name,
      cablePark,
      stance,
      avatar,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black/80 backdrop-blur-md animate-fadeIn font-sans">
      <div className="relative w-full max-w-xl bg-[#151921] border border-white/10 rounded-3xl shadow-2xl text-white flex flex-col max-h-[92vh] overflow-hidden">
        
        {/* HEADER */}
        <div className="p-4 sm:p-5 border-b border-white/10 flex items-center justify-between shrink-0 bg-[#0B0E14]">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-[#00F0FF]/10 text-[#00F0FF] border border-[#00F0FF]/20">
              <User className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white tracking-wide">Мой Аккаунт & Настройки</h2>
              <p className="text-[11px] text-gray-400">Профиль райдера, статистика и фото</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white transition-all"
            title="Закрыть"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* SCROLLABLE BODY */}
        <div className="p-4 sm:p-6 overflow-y-auto space-y-5 flex-1 scrollbar-thin">

          {/* EDIT FORM */}
          <form onSubmit={handleSave} className="space-y-4">
            
            {/* GROUPED AVATAR & PHOTO UPLOAD CARD */}
            <div className="bg-[#0B0E14] border border-[#00F0FF]/30 p-4 rounded-2xl space-y-3.5 shadow-[0_0_15px_rgba(0,240,255,0.08)]">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold uppercase tracking-wider text-[#00F0FF] flex items-center gap-1.5">
                  <Camera className="w-4 h-4" />
                  <span>Фото профиля</span>
                </label>
                <span className="text-[10px] text-gray-400">JPG, PNG, WebP</span>
              </div>

              <div className="flex flex-col sm:flex-row items-center gap-4">
                {/* Current Avatar with Camera Badge */}
                <div
                  onClick={() => fileInputRef.current?.click()}
                  className="relative group cursor-pointer shrink-0"
                  title="Нажмите, чтобы загрузить фото"
                >
                  <img
                    src={avatar}
                    alt="Rider Avatar"
                    className="w-20 h-20 rounded-2xl object-cover border-2 border-[#00F0FF] shadow-[0_0_15px_rgba(0,240,255,0.3)] transition-transform group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-black/40 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <Camera className="w-6 h-6 text-white" />
                  </div>
                  <div className="absolute -bottom-1 -right-1 p-1.5 bg-[#00F0FF] text-[#0B0E14] rounded-lg shadow-md">
                    <Camera className="w-3.5 h-3.5" />
                  </div>
                </div>

                {/* Upload Action Group */}
                <div className="flex-1 w-full space-y-2 text-center sm:text-left">
                  <input
                    type="file"
                    ref={fileInputRef}
                    accept="image/*"
                    onChange={handlePhotoUpload}
                    className="hidden"
                  />

                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="w-full py-2.5 px-4 rounded-xl bg-[#00F0FF] hover:bg-[#00F0FF]/90 text-[#0B0E14] font-bold text-xs flex items-center justify-center gap-2 transition-all shadow-[0_0_12px_rgba(0,240,255,0.3)] hover:scale-[1.01] active:scale-95 cursor-pointer"
                  >
                    <Upload className="w-4 h-4" />
                    <span>Загрузить фото из галереи</span>
                  </button>

                  <p className="text-[10px] text-gray-400">
                    Нажмите кнопку выше или на аватар, чтобы выбрать файл с вашего устройства
                  </p>
                </div>
              </div>

              {/* Ready Preset Avatars */}
              <div className="pt-2 border-t border-white/5">
                <span className="block text-[11px] font-semibold text-gray-400 mb-2">Или выберите стандартный аватар:</span>
                <div className="flex items-center gap-2.5 overflow-x-auto pb-1 scrollbar-none">
                  {AVATARS.map((url, i) => (
                    <img
                      key={i}
                      src={url}
                      alt={`Preset Avatar ${i + 1}`}
                      onClick={() => setAvatar(url)}
                      className={`w-11 h-11 rounded-xl object-cover cursor-pointer transition-all border-2 shrink-0 ${
                        avatar === url
                          ? 'border-[#00F0FF] scale-105 shadow-[0_0_12px_rgba(0,240,255,0.4)]'
                          : 'border-transparent opacity-60 hover:opacity-100'
                      }`}
                    />
                  ))}
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-1">Имя / Никнейм:</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                className="w-full px-3.5 py-2.5 bg-[#0B0E14] border border-white/10 rounded-xl text-xs text-white outline-none focus:border-[#00F0FF] transition-all"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-1">Домашний вейк-парк:</label>
              <input
                type="text"
                value={cablePark}
                onChange={(e) => setCablePark(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-[#0B0E14] border border-white/10 rounded-xl text-xs text-white outline-none focus:border-[#00F0FF] transition-all"
              />
            </div>

            {/* Stance Selector */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-1">Основная стойка (Stance):</label>
              <div className="grid grid-cols-2 gap-2 text-xs font-bold">
                <button
                  type="button"
                  onClick={() => setStance('regular')}
                  className={`py-2.5 rounded-xl transition-all border ${
                    stance === 'regular'
                      ? 'bg-[#00F0FF]/10 text-[#00F0FF] border-[#00F0FF] font-bold'
                      : 'bg-[#0B0E14] text-gray-400 border-white/10'
                  }`}
                >
                  REGULAR (левая впереди)
                </button>
                <button
                  type="button"
                  onClick={() => setStance('goofy')}
                  className={`py-2.5 rounded-xl transition-all border ${
                    stance === 'goofy'
                      ? 'bg-[#00F0FF]/10 text-[#00F0FF] border-[#00F0FF] font-bold'
                      : 'bg-[#0B0E14] text-gray-400 border-white/10'
                  }`}
                >
                  GOOFY (правая впереди)
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-[#00F0FF] hover:bg-[#00F0FF]/80 text-[#0B0E14] font-bold text-xs shadow-[0_0_15px_rgba(0,240,255,0.4)] transition-all cursor-pointer hover:scale-[1.01]"
            >
              Сохранить изменения
            </button>
          </form>

          {/* ACHIEVEMENTS BANNER CARD */}
          <div className="bg-[#0B0E14] p-4 rounded-2xl border border-white/10 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-xl bg-[#00F0FF]/10 text-[#00F0FF] border border-[#00F0FF]/20 shrink-0">
                <Trophy className="w-5 h-5" />
              </div>
              <div>
                <div className="text-xs font-bold uppercase tracking-wider text-white">Достижения и Награды</div>
                <div className="text-[11px] text-gray-400 font-mono">
                  Разблокировано: <strong className="text-[#00F0FF]">{unlockedCount}</strong> / {totalCount} ({totalPercent}%)
                </div>
              </div>
            </div>

            <button
              onClick={() => {
                onNavigateToAchievements();
                onClose();
              }}
              className="px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs text-[#00F0FF] font-bold flex items-center gap-1 transition-all whitespace-nowrap shrink-0"
            >
              <span>Все ачивки</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          {/* ACCOUNT AUTH BANNER CARD */}
          <div className="bg-[#0B0E14] p-4 rounded-2xl border border-white/10 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 overflow-hidden">
              <div className="p-3 rounded-xl bg-blue-500/10 text-blue-400 border border-blue-500/20 shrink-0">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div className="overflow-hidden">
                <div className="text-xs font-bold uppercase tracking-wider text-white flex items-center gap-1.5">
                  <span>Учетная запись</span>
                  {authUser?.provider === 'google' && (
                    <span className="text-[9px] px-1.5 py-0.2 rounded bg-blue-500/20 text-blue-300 font-mono">Google</span>
                  )}
                </div>
                <div className="text-[11px] text-gray-400 font-mono truncate">
                  {authUser ? authUser.email : 'Не авторизован'}
                </div>
              </div>
            </div>

            <button
              onClick={() => {
                onOpenAuth();
                onClose();
              }}
              className="px-3.5 py-2 rounded-xl bg-[#00F0FF] text-[#0B0E14] font-bold text-xs flex items-center gap-1.5 hover:bg-[#00F0FF]/80 transition-all whitespace-nowrap shadow-[0_0_10px_rgba(0,240,255,0.3)] shrink-0 cursor-pointer"
            >
              <LogIn className="w-3.5 h-3.5" />
              <span>{authUser ? 'Управление' : 'Войти'}</span>
            </button>
          </div>

          {/* PUSH NOTIFICATIONS SETTINGS CARD */}
          <div className="bg-[#0B0E14] p-4 rounded-2xl border border-white/10 space-y-3">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className={`p-3 rounded-xl border shrink-0 ${
                  notificationPerm === 'granted' && notificationsEnabled
                    ? 'bg-[#00F0FF]/15 text-[#00F0FF] border-[#00F0FF]/30'
                    : 'bg-amber-400/10 text-amber-300 border-amber-400/20'
                }`}>
                  <Bell className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-xs font-bold uppercase tracking-wider text-white flex items-center gap-2 flex-wrap">
                    <span>Push-напоминания о тренировках</span>
                    {notificationPerm === 'granted' && notificationsEnabled ? (
                      <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-[#BFFF00]/15 text-[#BFFF00] border border-[#BFFF00]/30 flex items-center gap-1">
                        <Check className="w-2.5 h-2.5" /> Включено
                      </span>
                    ) : notificationPerm === 'denied' ? (
                      <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-rose-500/15 text-rose-300 border border-rose-500/30 flex items-center gap-1">
                        <AlertCircle className="w-2.5 h-2.5" /> Заблокировано
                      </span>
                    ) : (
                      <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-white/10 text-gray-400">
                        Выключено
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-gray-400 mt-0.5 leading-relaxed">
                    Мотивирующие фразы в стиле вейкбординга при перерыве более 3 дней.
                  </p>
                </div>
              </div>

              {notificationPerm === 'granted' ? (
                <label className="flex items-center gap-2 cursor-pointer bg-white/5 hover:bg-white/10 px-3 py-1.5 rounded-xl border border-white/10 shrink-0">
                  <input
                    type="checkbox"
                    checked={notificationsEnabled}
                    onChange={handleToggleNotifications}
                    className="w-4 h-4 accent-[#00F0FF] rounded cursor-pointer"
                  />
                </label>
              ) : (
                <button
                  type="button"
                  onClick={handleRequestPush}
                  className="px-3 py-1.5 rounded-xl bg-[#00F0FF] text-[#0B0E14] font-bold text-xs flex items-center gap-1 hover:bg-[#00F0FF]/80 transition-all shrink-0 cursor-pointer shadow-[0_0_8px_rgba(0,240,255,0.25)]"
                >
                  <BellRing className="w-3.5 h-3.5" />
                  <span>Включить</span>
                </button>
              )}
            </div>

            <div className="pt-2 border-t border-white/5 flex items-center justify-between">
              <span className="text-[10px] text-gray-500 italic">
                Проверка активности раз в 3 дня
              </span>
              <button
                type="button"
                onClick={handleSendTestPush}
                className={`px-3 py-1 rounded-xl text-[11px] font-bold flex items-center gap-1.5 transition-all border cursor-pointer ${
                  testSent
                    ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
                    : 'bg-white/5 hover:bg-white/10 text-gray-300 border-white/10 hover:text-white'
                }`}
              >
                <Send className="w-3 h-3 text-[#00F0FF]" />
                <span>{testSent ? 'Отправлено! 🤙' : 'Тестовый Push 🤙'}</span>
              </button>
            </div>
          </div>

          {/* LEVEL PROGRESSION & GRADING SYSTEM */}
          <div className="pt-4 border-t border-white/10 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Shield className="w-4 h-4 text-[#00F0FF]" />
                <span className="text-xs font-bold uppercase tracking-wider text-white">
                  Спортивная система рангов
                </span>
              </div>
              <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase tracking-wider border ${grading.badgeColor}`}>
                {grading.gradeNameRu}
              </span>
            </div>

            <div className="bg-[#0B0E14] p-3.5 rounded-2xl border border-white/10 space-y-2.5">
              <div className="flex items-start gap-2.5 text-xs text-gray-300">
                <Info className="w-4 h-4 text-[#00F0FF] shrink-0 mt-0.5" />
                <p className="leading-relaxed text-[11px] text-gray-300">
                  Уровни достигаются <strong className="text-white">только за реальное выполнение трюков</strong>. Каждый трюк приносит очки в зависимости от его сложности (1–10★) и статуса:
                </p>
              </div>

              <div className="grid grid-cols-2 gap-2 text-[11px] pt-1">
                <div className="p-2 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-300">
                  <div className="font-bold flex items-center gap-1 text-emerald-400">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
                    Приземлён (Landed)
                  </div>
                  <div className="text-[10px] text-gray-400 mt-0.5 font-mono">100% базовых очков</div>
                </div>
                <div className="p-2 rounded-xl bg-purple-500/10 border border-purple-500/20 text-purple-300">
                  <div className="font-bold flex items-center gap-1 text-purple-400">
                    <Sparkles className="w-3 h-3 text-purple-400" />
                    В стабиле (Mastered)
                  </div>
                  <div className="text-[10px] text-gray-400 mt-0.5 font-mono">150% очков (бонус)</div>
                </div>
              </div>

              {/* THRESHOLDS MINI LIST */}
              <div className="pt-2 border-t border-white/5 space-y-1.5">
                <div className="text-[10px] font-bold uppercase tracking-wider text-gray-400 flex items-center justify-between">
                  <span>Пороги уровней:</span>
                  <span className="text-[#00F0FF] font-mono font-normal">
                    Ваш счёт: <strong>{grading.totalScore}</strong> очков
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-[10px] font-mono">
                  {GRADE_THRESHOLDS.map((thresh) => {
                    const isCurrent = grading.grade === thresh.grade;
                    return (
                      <div
                        key={thresh.grade}
                        className={`px-2.5 py-1.5 rounded-lg border flex items-center justify-between transition-all ${
                          isCurrent
                            ? 'bg-[#00F0FF]/15 border-[#00F0FF]/40 text-white font-bold shadow-[0_0_8px_rgba(0,240,255,0.2)]'
                            : 'bg-white/[0.02] border-white/5 text-gray-400'
                        }`}
                      >
                        <span className="flex items-center gap-1.5">
                          {isCurrent && <span className="w-1.5 h-1.5 rounded-full bg-[#00F0FF] animate-pulse"></span>}
                          {thresh.nameRu.split(' (')[0]}
                        </span>
                        <span className="text-gray-400">
                          {thresh.minPoints}{thresh.maxPoints < 10000 ? `–${thresh.maxPoints}` : '+'} pts
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          {/* RESET DATA BUTTON / INLINE CONFIRMATION */}
          <div className="pt-2">
            {!showResetConfirm ? (
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => setShowResetConfirm(true)}
                  className="text-xs text-rose-400 hover:text-rose-300 font-bold flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/20 transition-all cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Сбросить данные прогресса</span>
                </button>
              </div>
            ) : (
              <div className="bg-rose-950/40 border border-rose-500/40 p-3.5 rounded-2xl space-y-3 animate-fadeIn">
                <div className="text-xs text-rose-200 font-bold flex items-center gap-2">
                  <RotateCcw className="w-4 h-4 text-rose-400 shrink-0" />
                  <span>Сбросить весь освоенный прогресс и дневник сессий до начальных?</span>
                </div>
                <div className="flex items-center justify-end gap-2 text-xs font-bold">
                  <button
                    type="button"
                    onClick={() => setShowResetConfirm(false)}
                    className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-gray-300 transition-all cursor-pointer"
                  >
                    Отмена
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onResetData();
                      onClose();
                    }}
                    className="px-3.5 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white shadow-[0_0_10px_rgba(244,63,94,0.4)] transition-all cursor-pointer"
                  >
                    Да, сбросить всё
                  </button>
                </div>
              </div>
            )}
          </div>

        </div>
      </div>
    </div>
  );
};
