import React, { useEffect, useMemo, useState } from 'react';
import confetti from 'canvas-confetti';
import { Sparkles, Wifi, WifiOff } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { AboutWakeModal } from './components/AboutWakeModal';
import { AchievementsView } from './components/AchievementsView';
import { AiCoachChatModal } from './components/AiCoachChatModal';
import { AuthModal } from './components/AuthModal';
import { CatalogView } from './components/CatalogView';
import { DashboardView } from './components/DashboardView';
import { Navbar } from './components/Navbar';
import { ProfileModal } from './components/ProfileModal';
import { SplashScreen } from './components/SplashScreen';
import { TrainingLogView } from './components/TrainingLogView';
import { TrickModal } from './components/TrickModal';
import { ALL_336_TRICKS } from './data/tricksDataset';
import { TrainingSession, Trick, TrickCategory, TrickStatus, UserProfile } from './types';
import { UserAccount, getCurrentAuthUser, updateCurrentAuthUserProfile } from './utils/auth';
import { calculateWakeLevelScore } from './utils/grading';
import { initTrainingReminderCheck, recordTrainingLogVisit } from './utils/notificationService';
import { useNetworkStatus } from './utils/offlineManager';
import { loadUserProfile, resetUserProfileToDefault, saveUserProfile } from './utils/storage';

export default function App() {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'catalog' | 'journal' | 'achievements'>('dashboard');
  const [authUser, setAuthUser] = useState<UserAccount | null>(getCurrentAuthUser);
  const [userProfile, setUserProfile] = useState<UserProfile>(() => loadUserProfile(authUser?.id));
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState<TrickCategory | 'all'>('all');
  const [activeTrickModal, setActiveTrickModal] = useState<Trick | null>(null);
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [showAiCoachModal, setShowAiCoachModal] = useState(false);
  const [showAboutModal, setShowAboutModal] = useState(false);
  const [showSplash, setShowSplash] = useState(true);
  const [aiCoachTrick, setAiCoachTrick] = useState<Trick | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const { isOnline, wasOffline } = useNetworkStatus();
  
  // Liquid Glass (iOS 26) mode state (default to true per user request)
  const [isLiquidGlass, setIsLiquidGlass] = useState<boolean>(() => {
    const saved = localStorage.getItem('wakelevel_liquid_glass_mode');
    return saved !== null ? saved === 'true' : true;
  });

  const handleToggleLiquidGlass = () => {
    const next = !isLiquidGlass;
    setIsLiquidGlass(next);
    localStorage.setItem('wakelevel_liquid_glass_mode', String(next));
    showToast(next ? '💎 Liquid Glass (iOS 26) стиль активирован!' : 'Классический стиль кнопок включен.');
  };

  // Sync profile fields if authUser updates or is logged in
  useEffect(() => {
    if (authUser) {
      setUserProfile((prev) => {
        if (prev.email !== authUser.email || prev.name !== authUser.name || (authUser.avatar && prev.avatar !== authUser.avatar)) {
          return {
            ...prev,
            name: authUser.name || prev.name,
            email: authUser.email,
            avatar: authUser.avatar || prev.avatar,
          };
        }
        return prev;
      });
    }
  }, [authUser]);

  // Auto-save user profile to localStorage whenever profile or auth state changes
  useEffect(() => {
    saveUserProfile(userProfile, authUser?.id);
  }, [userProfile, authUser?.id]);

  // Periodic push notification reminder check (reminds if > 3 days without opening journal)
  useEffect(() => {
    const cleanup = initTrainingReminderCheck((phrase) => {
      showToast(`🤙 ${phrase.title}`);
    });
    return cleanup;
  }, []);

  // When active tab is journal, record visit
  useEffect(() => {
    if (activeTab === 'journal') {
      recordTrainingLogVisit();
    }
  }, [activeTab]);

  // Calculate live WakeLevel score & grade
  const gradingResult = useMemo(() => {
    return calculateWakeLevelScore(ALL_336_TRICKS, userProfile.trickStatuses);
  }, [userProfile.trickStatuses]);

  // Toast notification helper
  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 3500);
  };

  // Update trick status callback
  const handleUpdateTrickStatus = (trickId: string, newStatus: TrickStatus) => {
    const prevStatus = userProfile.trickStatuses[trickId] || 'not_started';
    if (prevStatus === newStatus) return;

    const targetTrick = ALL_336_TRICKS.find((t) => t.id === trickId);

    setUserProfile((prev) => ({
      ...prev,
      trickStatuses: {
        ...prev.trickStatuses,
        [trickId]: newStatus,
      },
    }));

    if (newStatus === 'landed') {
      confetti({ particleCount: 50, spread: 60, origin: { y: 0.7 } });
      showToast(`🎉 Отлично! Трюк "${targetTrick?.titleRu || trickId}" зачтен как LANDED (+${targetTrick?.points || 10} pts)`);
    } else if (newStatus === 'mastered') {
      confetti({ particleCount: 80, spread: 90, origin: { y: 0.6 } });
      showToast(`🌟 Поздравляем! Трюк "${targetTrick?.titleRu || trickId}" освоен уверенно (+${Math.round((targetTrick?.points || 10) * 1.5)} pts)`);
    }
  };

  // Save personal trick note
  const handleSaveTrickNote = (trickId: string, note: string) => {
    setUserProfile((prev) => ({
      ...prev,
      customNotes: {
        ...prev.customNotes,
        [trickId]: note,
      },
    }));
    showToast('💾 Заметка к трюку сохранена!');
  };

  // Add new training session
  const handleAddSession = (session: TrainingSession) => {
    setUserProfile((prev) => ({
      ...prev,
      sessionLogs: [session, ...prev.sessionLogs],
    }));

    // Auto-land tricks from session if not already landed
    session.landedTrickIds.forEach((tid) => {
      if (!userProfile.trickStatuses[tid] || userProfile.trickStatuses[tid] === 'not_started') {
        handleUpdateTrickStatus(tid, 'landed');
      }
    });

    showToast('📍 Новая тренировочная сессия записана в дневник!');
  };

  // Delete session
  const handleDeleteSession = (sessionId: string) => {
    setUserProfile((prev) => ({
      ...prev,
      sessionLogs: prev.sessionLogs.filter((s) => s.id !== sessionId),
    }));
    showToast('Запись сессии удалена.');
  };

  // Reset
  const handleResetData = () => {
    const def = resetUserProfileToDefault();
    setUserProfile(def);
    showToast('Данные профиля сброшены до начальных.');
  };

  return (
    <div className={`min-h-screen bg-[#0B0E14] text-gray-100 font-sans selection:bg-[#00F0FF] selection:text-[#0B0E14] ${isLiquidGlass ? 'liquid-mode-active' : ''}`}>
      {/* SPLASH SCREEN ON APP OPEN - Auto launches About Manifesto after finish */}
      {showSplash && (
        <SplashScreen 
          minDurationMs={1800} 
          onFinish={() => {
            setShowSplash(false);
            setShowAboutModal(true);
          }}
        />
      )}
      
      {/* NAVBAR HEADER */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        profile={userProfile}
        grading={gradingResult}
        authUser={authUser}
        onOpenProfile={() => setShowProfileModal(true)}
        onOpenAuth={() => setShowAuthModal(true)}
        onOpenAbout={() => setShowAboutModal(true)}
        onOpenAiCoach={() => {
          setAiCoachTrick(null);
          setShowAiCoachModal(true);
        }}
        isLiquidGlass={isLiquidGlass}
        onToggleLiquidGlass={handleToggleLiquidGlass}
        isOnline={isOnline}
      />

      {/* OFFLINE STATUS NOTIFICATION BANNER */}
      <AnimatePresence>
        {!isOnline && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            className="bg-amber-500/15 border-b border-amber-500/30 text-amber-200 px-4 py-2 text-xs font-semibold text-center flex items-center justify-center gap-2 overflow-hidden"
          >
            <WifiOff className="w-4 h-4 text-amber-400 shrink-0 animate-pulse" />
            <span>
              <strong>Режим оффлайн:</strong> Все 336 трюков, расчет грейда и ваш журнал полностью доступны без интернета!
            </span>
          </motion.div>
        )}
        {isOnline && wasOffline && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            className="bg-emerald-500/15 border-b border-emerald-500/30 text-emerald-200 px-4 py-2 text-xs font-semibold text-center flex items-center justify-center gap-2 overflow-hidden"
          >
            <Wifi className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>Соединение с сетью восстановлено. Данные синхронизированы!</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* TOAST NOTIFICATION BANNER WITH SPRING ANIMATION */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 15, scale: 0.92 }}
            transition={{ type: 'spring', stiffness: 400, damping: 28 }}
            className="fixed bottom-20 md:bottom-6 right-4 md:right-6 z-50 bg-[#151921]/95 backdrop-blur-xl border border-[#00F0FF]/40 text-[#00F0FF] px-4 py-2.5 sm:px-5 sm:py-3 rounded-2xl shadow-[0_0_25px_rgba(0,240,255,0.3)] flex items-center gap-2.5 text-xs font-bold"
          >
            <span className="w-2 h-2 rounded-full bg-[#00F0FF] animate-pulse" />
            <span>{toastMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* MAIN CONTENT AREA WITH FLUID PAGE TRANSITIONS */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-20">
        <AnimatePresence mode="wait">
          {activeTab === 'dashboard' && (
            <motion.div
              key="dashboard"
              initial={{ opacity: 0, y: 12, scale: 0.99 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.99 }}
              transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            >
              <DashboardView
                profile={userProfile}
                grading={gradingResult}
                tricks={ALL_336_TRICKS}
                onSelectTrick={(t) => setActiveTrickModal(t)}
                onNavigateToCatalog={(cat) => {
                  if (cat) setSelectedCategoryFilter(cat);
                  else setSelectedCategoryFilter('all');
                  setActiveTab('catalog');
                }}
                onNavigateToAchievements={() => setActiveTab('achievements')}
                onOpenJournal={() => setActiveTab('journal')}
                onUpdateTrickStatus={handleUpdateTrickStatus}
              />
            </motion.div>
          )}

          {activeTab === 'catalog' && (
            <motion.div
              key="catalog"
              initial={{ opacity: 0, y: 12, scale: 0.99 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.99 }}
              transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            >
              <CatalogView
                tricks={ALL_336_TRICKS}
                profile={userProfile}
                initialCategoryFilter={selectedCategoryFilter}
                onSelectTrick={(t) => setActiveTrickModal(t)}
                onUpdateTrickStatus={handleUpdateTrickStatus}
              />
            </motion.div>
          )}

          {activeTab === 'journal' && (
            <motion.div
              key="journal"
              initial={{ opacity: 0, y: 12, scale: 0.99 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.99 }}
              transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            >
              <TrainingLogView
                profile={userProfile}
                tricks={ALL_336_TRICKS}
                onAddSession={handleAddSession}
                onDeleteSession={handleDeleteSession}
                onToast={showToast}
              />
            </motion.div>
          )}

          {activeTab === 'achievements' && (
            <motion.div
              key="achievements"
              initial={{ opacity: 0, y: 12, scale: 0.99 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.99 }}
              transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            >
              <AchievementsView
                profile={userProfile}
                grading={gradingResult}
                tricks={ALL_336_TRICKS}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* ABOUT WAKEBOARDING & WAKELEVEL RIDER MANIFESTO MODAL */}
      <AboutWakeModal
        isOpen={showAboutModal}
        onClose={() => setShowAboutModal(false)}
        onNavigateToCatalog={() => setActiveTab('catalog')}
        onOpenAiCoach={() => {
          setAiCoachTrick(null);
          setShowAiCoachModal(true);
        }}
        isLiquidGlass={isLiquidGlass}
      />

      {/* TRICK DETAIL MODAL */}
      <TrickModal
        trick={activeTrickModal}
        profile={userProfile}
        allTricks={ALL_336_TRICKS}
        onClose={() => setActiveTrickModal(null)}
        onUpdateStatus={handleUpdateTrickStatus}
        onSaveNote={handleSaveTrickNote}
        onSelectPrerequisite={(prereqTrick) => setActiveTrickModal(prereqTrick)}
        onAskAi={(trick) => {
          setAiCoachTrick(trick);
          setShowAiCoachModal(true);
        }}
      />

      {/* AI COACH CHAT MODAL */}
      {showAiCoachModal && (
        <AiCoachChatModal
          initialTrick={aiCoachTrick}
          allTricks={ALL_336_TRICKS}
          onClose={() => setShowAiCoachModal(false)}
          onSelectTrickModal={(t) => {
            setActiveTrickModal(t);
          }}
        />
      )}

      {/* FLOATING AI COACH LAUNCHER FAB */}
      <motion.button
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        whileHover={{ scale: 1.07, y: -2 }}
        whileTap={{ scale: 0.93 }}
        transition={{ type: 'spring', stiffness: 400, damping: 25 }}
        onClick={() => {
          setAiCoachTrick(null);
          setShowAiCoachModal(true);
        }}
        className="fixed bottom-20 md:bottom-6 left-4 md:left-6 z-40 bg-gradient-to-r from-[#00F0FF]/20 via-purple-600/20 to-blue-600/20 hover:from-[#00F0FF]/30 hover:to-blue-600/30 border border-[#00F0FF]/40 text-[#00F0FF] backdrop-blur-md px-3.5 py-2.5 sm:px-4 sm:py-3 rounded-2xl shadow-[0_0_20px_rgba(0,240,255,0.3)] flex items-center gap-2 text-xs font-extrabold group cursor-pointer"
        title="Задать вопрос AI Тренеру"
      >
        <Sparkles className="w-4 h-4 text-[#00F0FF] shrink-0 animate-pulse" />
        <span className="bg-gradient-to-r from-[#00F0FF] via-cyan-200 to-white bg-clip-text text-transparent font-black text-sm">AI</span>
        <span className="hidden sm:inline text-white/90 font-bold">Тренер</span>
      </motion.button>

      {/* RIDER PROFILE MODAL */}
      {showProfileModal && (
        <ProfileModal
          profile={userProfile}
          grading={gradingResult}
          tricks={ALL_336_TRICKS}
          onClose={() => setShowProfileModal(false)}
          onUpdateProfile={(updated) => {
            setUserProfile(updated);
            saveUserProfile(updated, authUser?.id);
            if (authUser) {
              const updatedAuth = updateCurrentAuthUserProfile({
                name: updated.name,
                avatar: updated.avatar,
                email: updated.email,
              });
              if (updatedAuth) {
                setAuthUser(updatedAuth);
              }
            }
            showToast('✅ Профиль и фото успешно сохранены!');
          }}
          onResetData={handleResetData}
          onNavigateToAchievements={() => setActiveTab('achievements')}
          onOpenAuth={() => setShowAuthModal(true)}
        />
      )}

      {/* AUTHENTICATION MODAL */}
      {showAuthModal && (
        <AuthModal
          onClose={() => setShowAuthModal(false)}
          onAuthSuccess={(u) => {
            setAuthUser(u);
            const loadedForUser = loadUserProfile(u.id);
            const merged: UserProfile = {
              ...loadedForUser,
              id: u.id,
              name: u.name,
              email: u.email,
              avatar: u.avatar || loadedForUser.avatar,
            };
            setUserProfile(merged);
            saveUserProfile(merged, u.id);
            showToast(`Успешный вход: ${u.email}`);
          }}
          onLogoutSuccess={() => {
            setAuthUser(null);
            const fallback = loadUserProfile(null);
            setUserProfile(fallback);
            showToast('Вы вышли из системы');
          }}
        />
      )}

      {/* FOOTER */}
      <footer className="border-t border-white/10 bg-[#151921] py-8 text-center text-xs text-gray-500 mt-12">
        <div className="max-w-7xl mx-auto px-4 space-y-2">
          <p className="font-bold text-gray-300 uppercase tracking-wider text-[11px]">
            WakeLevel © 2026 — Вейкборд-трекер & Каталог трюков
          </p>
          <p className="text-[10px] text-gray-500">
            Полная база из 336 вейкборд-трюков (Surface, Kicker/Air, Obstacles/Rails, Cable/Flat) на русском языке.
          </p>
        </div>
      </footer>

    </div>
  );
}
