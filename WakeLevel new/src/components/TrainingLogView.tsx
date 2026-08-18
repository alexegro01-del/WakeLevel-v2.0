import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  Bell,
  BellRing,
  Calendar,
  Check,
  Clock,
  Flame,
  Plus,
  Send,
  Sparkles,
  Trash2,
  Trophy,
  Waves,
  Zap,
} from 'lucide-react';
import { TrainingSession, Trick, UserProfile } from '../types';
import {
  getDaysSinceLastTrainingLog,
  getNotificationPermission,
  isNotificationEnabledInApp,
  isNotificationSupported,
  recordTrainingLogVisit,
  requestNotificationPermission,
  sendWakeTrainingPushNotification,
  setNotificationEnabledInApp,
} from '../utils/notificationService';

interface TrainingLogViewProps {
  profile: UserProfile;
  tricks: Trick[];
  onAddSession: (session: TrainingSession) => void;
  onDeleteSession: (sessionId: string) => void;
  onToast?: (msg: string) => void;
}

export const TrainingLogView: React.FC<TrainingLogViewProps> = ({
  profile,
  tricks,
  onAddSession,
  onDeleteSession,
  onToast,
}) => {
  const [showAddForm, setShowAddForm] = useState(false);
  const [parkName, setParkName] = useState(profile.cablePark || 'Строгино Wake Park');
  const [durationMinutes, setDurationMinutes] = useState(60);
  const [selectedTrickIds, setSelectedTrickIds] = useState<string[]>([]);
  const [notes, setNotes] = useState('');
  const [notificationPerm, setNotificationPerm] = useState<NotificationPermission | 'unsupported'>(getNotificationPermission);
  const [notificationsEnabled, setNotificationsEnabled] = useState<boolean>(isNotificationEnabledInApp);
  const [testSent, setTestSent] = useState(false);

  // Record that the user opened the training journal right now
  useEffect(() => {
    recordTrainingLogVisit();
    setNotificationPerm(getNotificationPermission());
  }, []);

  const handleRequestPush = async () => {
    const res = await requestNotificationPermission();
    setNotificationPerm(res);
    if (res === 'granted') {
      setNotificationsEnabled(true);
      if (onToast) onToast('🔔 Push-уведомления успешно подключены! Напомним о тренировке через 3 дня без катки.');
    } else if (res === 'denied') {
      if (onToast) onToast('⚠️ Push-уведомления заблокированы в браузере. Разрешите их в настройках сайта.');
    }
  };

  const handleToggleNotifications = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.checked;
    setNotificationsEnabled(val);
    setNotificationEnabledInApp(val);
    if (val && notificationPerm !== 'granted') {
      handleRequestPush();
    } else if (onToast) {
      onToast(val ? '🔔 Напоминания включены' : '🔕 Напоминания отключены');
    }
  };

  const handleSendTestPush = async () => {
    if (notificationPerm !== 'granted') {
      const res = await requestNotificationPermission();
      setNotificationPerm(res);
      if (res !== 'granted') {
        if (onToast) onToast('⚠️ Для отправки теста необходимо разрешить уведомления в браузере');
        return;
      }
    }

    const sent = await sendWakeTrainingPushNotification(true);
    if (sent) {
      setTestSent(true);
      if (onToast) onToast('🤙 Тестовое мотивационное push-уведомление отправлено на устройство!');
      setTimeout(() => setTestSent(false), 3000);
    } else {
      if (onToast) onToast('ℹ️ Проверьте системные настройки уведомлений в вашей ОС/браузере');
    }
  };

  const toggleTrick = (id: string) => {
    if (selectedTrickIds.includes(id)) {
      setSelectedTrickIds(selectedTrickIds.filter((t) => t !== id));
    } else {
      setSelectedTrickIds([...selectedTrickIds, id]);
    }
  };

  const handleCreateSession = (e: React.FormEvent) => {
    e.preventDefault();
    if (!parkName) return;

    const newSession: TrainingSession = {
      id: `session-${Date.now()}`,
      date: new Date().toISOString().split('T')[0],
      parkName,
      durationMinutes,
      landedTrickIds: selectedTrickIds,
      notes: notes || 'Отличная тренировка!',
    };

    onAddSession(newSession);
    recordTrainingLogVisit();
    setShowAddForm(false);
    setSelectedTrickIds([]);
    setNotes('');
  };

  const daysSinceLastSession = getDaysSinceLastTrainingLog();

  return (
    <div className="space-y-6 text-gray-100 animate-fadeIn pb-20 font-sans">
      
      {/* HEADER */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold uppercase italic tracking-tighter text-white flex items-center gap-2">
            <Calendar className="w-6 h-6 text-[#00F0FF]" />
            Дневник тренировок и сессий
          </h1>
          <p className="text-xs sm:text-sm text-gray-400 mt-1">
            Фиксируйте каждую сессию на воде, прогресс по трюкам и получайте напоминания о тренировках.
          </p>
        </div>

        <button
          onClick={() => setShowAddForm(!showAddForm)}
          className="px-4 py-2.5 rounded-2xl bg-[#00F0FF] text-[#0B0E14] font-bold text-xs shadow-[0_0_15px_rgba(0,240,255,0.4)] flex items-center gap-2 transition-all hover:scale-105 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>{showAddForm ? 'Отмена' : 'Записать каталку'}</span>
        </button>
      </div>

      {/* PUSH NOTIFICATION & ACTIVITY STATUS BANNER */}
      <div className="bg-[#151921] border border-white/10 p-4 sm:p-5 rounded-3xl space-y-3 shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-[#00F0FF]/5 rounded-full blur-3xl pointer-events-none" />

        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 relative z-10">
          <div className="flex items-start sm:items-center gap-3">
            <div className={`p-2.5 rounded-2xl border ${
              notificationPerm === 'granted' && notificationsEnabled
                ? 'bg-[#00F0FF]/15 border-[#00F0FF]/40 text-[#00F0FF] shadow-[0_0_12px_rgba(0,240,255,0.25)]'
                : 'bg-amber-400/10 border-amber-400/30 text-amber-300'
            }`}>
              {notificationPerm === 'granted' && notificationsEnabled ? (
                <BellRing className="w-5 h-5 animate-pulse" />
              ) : (
                <Bell className="w-5 h-5" />
              )}
            </div>

            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-xs font-bold uppercase tracking-wider text-white">
                  Push-напоминания о тренировках (раз в 3 дня)
                </span>
                {notificationPerm === 'granted' && notificationsEnabled ? (
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#BFFF00]/15 text-[#BFFF00] border border-[#BFFF00]/30 flex items-center gap-1">
                    <Check className="w-3 h-3" /> Активны
                  </span>
                ) : notificationPerm === 'denied' ? (
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-500/15 text-rose-300 border border-rose-500/30 flex items-center gap-1">
                    <AlertCircle className="w-3 h-3" /> Заблокированы в браузере
                  </span>
                ) : (
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-white/10 text-gray-400 border border-white/10">
                    Не включены
                  </span>
                )}
              </div>
              <p className="text-[11px] text-gray-400 mt-0.5 leading-relaxed">
                Если вы не открывали журнал более 3 дней, мы пришлем бодрящий push с мотивацией в стиле вейкбординга.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 self-stretch sm:self-auto justify-end shrink-0 pt-2 sm:pt-0">
            {notificationPerm !== 'granted' ? (
              <button
                onClick={handleRequestPush}
                className="px-3.5 py-2 rounded-xl bg-[#00F0FF] text-[#0B0E14] font-bold text-xs flex items-center gap-1.5 hover:bg-[#00F0FF]/80 transition-all shadow-[0_0_10px_rgba(0,240,255,0.3)] cursor-pointer"
              >
                <BellRing className="w-3.5 h-3.5" />
                <span>Подключить Push</span>
              </button>
            ) : (
              <label className="flex items-center gap-2 cursor-pointer bg-[#0B0E14] px-3 py-1.5 rounded-xl border border-white/10">
                <input
                  type="checkbox"
                  checked={notificationsEnabled}
                  onChange={handleToggleNotifications}
                  className="w-4 h-4 accent-[#00F0FF] rounded cursor-pointer"
                />
                <span className="text-xs text-gray-300 font-bold">Включено</span>
              </label>
            )}

            <button
              onClick={handleSendTestPush}
              className={`px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all border cursor-pointer ${
                testSent
                  ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                  : 'bg-white/5 hover:bg-white/10 text-gray-300 border-white/10 hover:text-white'
              }`}
              title="Отправить тестовое push-уведомление с мотивационной фразой"
            >
              <Send className="w-3.5 h-3.5 text-[#00F0FF]" />
              <span>{testSent ? 'Отправлено! 🤙' : 'Тестовый Push'}</span>
            </button>
          </div>
        </div>

        {/* RECENT ACTIVITY TICKER */}
        <div className="pt-3 border-t border-white/5 flex items-center justify-between text-[11px] text-gray-400">
          <div className="flex items-center gap-2">
            <Clock className="w-3.5 h-3.5 text-[#00F0FF]" />
            <span>
              Последняя активность в журнале: {daysSinceLastSession === 0 ? (
                <strong className="text-[#BFFF00]">сегодня</strong>
              ) : (
                <strong className="text-white">{daysSinceLastSession} дн. назад</strong>
              )}
            </span>
          </div>

          <div className="flex items-center gap-1 text-[#00F0FF] font-mono text-[11px]">
            <Zap className="w-3 h-3" />
            <span>Всего сессий: {profile.sessionLogs.length}</span>
          </div>
        </div>
      </div>

      {/* ADD SESSION FORM */}
      {showAddForm && (
        <form
          onSubmit={handleCreateSession}
          className="bg-[#151921] border border-white/10 p-6 rounded-3xl space-y-4 shadow-2xl animate-fadeIn"
        >
          <h3 className="text-base font-bold uppercase tracking-wider text-white">Новая запись о тренировке</h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-1">
                Вейк-парк / Спот:
              </label>
              <input
                type="text"
                value={parkName}
                onChange={(e) => setParkName(e.target.value)}
                required
                placeholder="например, Строгино Wake Park"
                className="w-full px-3 py-2 bg-[#0B0E14] border border-white/10 rounded-xl text-xs text-white outline-none focus:border-[#00F0FF]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-1">
                Продолжительность (минут):
              </label>
              <input
                type="number"
                value={durationMinutes}
                onChange={(e) => setDurationMinutes(Number(e.target.value))}
                min={15}
                max={300}
                required
                className="w-full px-3 py-2 bg-[#0B0E14] border border-white/10 rounded-xl text-xs text-white outline-none focus:border-[#00F0FF]"
              />
            </div>
          </div>

          {/* Select Landed Tricks */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-1">
              Трюки, которые сделаны за сессию:
            </label>
            <div className="flex items-center gap-2 overflow-x-auto p-2 bg-[#0B0E14] border border-white/10 rounded-2xl max-h-36 overflow-y-auto flex-wrap">
              {tricks.slice(0, 30).map((t) => {
                const isSelected = selectedTrickIds.includes(t.id);
                return (
                  <button
                    type="button"
                    key={t.id}
                    onClick={() => toggleTrick(t.id)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all border ${
                      isSelected
                        ? 'bg-[#BFFF00] text-[#0B0E14] border-[#BFFF00]'
                        : 'bg-white/5 text-gray-400 border-white/5 hover:text-white'
                    }`}
                  >
                    {isSelected ? '✓ ' : '+ '} {t.titleRu}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-1">
              Заметки и ощущения:
            </label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Как заходили трюки? Какая была скорость кабеля? Советы оператора..."
              className="w-full p-3 bg-[#0B0E14] border border-white/10 rounded-xl text-xs text-white outline-none focus:border-[#00F0FF] h-20 resize-none"
            />
          </div>

          <button
            type="submit"
            className="w-full py-3 rounded-2xl bg-[#00F0FF] hover:bg-[#00F0FF]/80 text-[#0B0E14] font-bold text-xs shadow-[0_0_15px_rgba(0,240,255,0.4)] transition-all"
          >
            Сохранить тренировочную сессию
          </button>
        </form>
      )}

      {/* SESSIONS LIST */}
      <div className="space-y-4">
        {profile.sessionLogs.length === 0 ? (
          <div className="text-center py-12 bg-[#151921] rounded-3xl border border-white/10 text-gray-500 text-xs">
            Записей в дневнике пока нет. Создайте вашу первую запись!
          </div>
        ) : (
          profile.sessionLogs.map((session) => (
            <div
              key={session.id}
              className="bg-[#151921] p-5 rounded-3xl border border-white/10 space-y-3 relative group shadow-xl"
            >
              <div className="flex items-start justify-between">
                <div>
                  <div className="flex items-center gap-2 text-xs font-bold text-[#00F0FF] uppercase tracking-wider">
                    <Waves className="w-4 h-4" />
                    <span>{session.parkName}</span>
                    <span className="text-gray-600">•</span>
                    <span className="text-gray-300">{session.date}</span>
                    <span className="text-gray-600">•</span>
                    <span className="text-[#BFFF00] font-mono">{session.durationMinutes} мин</span>
                  </div>

                  <p className="text-xs text-gray-200 mt-2 italic bg-[#0B0E14] p-3 rounded-xl border border-white/5">
                    "{session.notes}"
                  </p>
                </div>

                <button
                  onClick={() => onDeleteSession(session.id)}
                  className="p-2 rounded-xl text-gray-500 hover:text-rose-400 hover:bg-rose-500/10 transition-all opacity-0 group-hover:opacity-100"
                  title="Удалить запись"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>

              {session.landedTrickIds.length > 0 && (
                <div className="pt-2 border-t border-white/5 flex items-center gap-2 flex-wrap">
                  <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider">Приводненные трюки:</span>
                  {session.landedTrickIds.map((tid) => {
                    const t = tricks.find((x) => x.id === tid);
                    return (
                      <span
                        key={tid}
                        className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-[#BFFF00]/10 text-[#BFFF00] border border-[#BFFF00]/30 flex items-center gap-1"
                      >
                        <Trophy className="w-3 h-3 text-[#BFFF00]" />
                        {t ? t.titleRu : tid}
                      </span>
                    );
                  })}
                </div>
              )}
            </div>
          ))
        )}
      </div>

    </div>
  );
};
