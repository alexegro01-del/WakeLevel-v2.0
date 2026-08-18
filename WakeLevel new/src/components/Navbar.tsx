import React from 'react';
import { Award, BookOpen, Calendar, Droplets, HelpCircle, LogIn, ShieldCheck, Sparkles, Trophy, User, WifiOff } from 'lucide-react';
import { motion } from 'motion/react';
import { UserAccount } from '../utils/auth';
import { GradingResult, UserProfile } from '../types';
import { WakeLogo } from './WakeLogo';

interface NavbarProps {
  activeTab: 'dashboard' | 'catalog' | 'journal' | 'achievements';
  setActiveTab: (tab: 'dashboard' | 'catalog' | 'journal' | 'achievements') => void;
  profile: UserProfile;
  grading: GradingResult;
  authUser: UserAccount | null;
  onOpenProfile: () => void;
  onOpenAuth: () => void;
  onOpenAiCoach?: () => void;
  onOpenAbout?: () => void;
  isLiquidGlass?: boolean;
  onToggleLiquidGlass?: () => void;
  isOnline?: boolean;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  profile,
  authUser,
  onOpenProfile,
  onOpenAuth,
  onOpenAiCoach,
  onOpenAbout,
  isLiquidGlass = true,
  onToggleLiquidGlass,
  isOnline = true,
}) => {
  const tabs = [
    { id: 'dashboard' as const, label: 'Дашборд', icon: Award, color: 'text-[#00F0FF]' },
    { id: 'catalog' as const, label: '336 Трюков', icon: BookOpen, color: 'text-[#00F0FF]' },
    { id: 'journal' as const, label: 'Журнал', icon: Calendar, color: 'text-[#00F0FF]' },
    { id: 'achievements' as const, label: 'Ачивки', icon: Trophy, color: 'text-[#BFFF00]' },
  ];

  return (
    <header className={`sticky top-0 z-40 w-full max-w-full overflow-x-clip text-white transition-colors duration-300 font-montserrat ${
      isLiquidGlass
        ? 'bg-[#151921]/80 backdrop-blur-2xl border-b border-white/15 shadow-[0_4px_30px_rgba(0,0,0,0.4)]'
        : 'bg-[#151921]/95 backdrop-blur-md border-b border-white/10'
    }`}>
      <div className="w-full max-w-7xl mx-auto px-3 sm:px-4 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-2 sm:gap-4">
          
          {/* Logo & Brand - Clickable with spring interaction */}
          <motion.div 
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="flex items-center gap-2.5 sm:gap-3 cursor-pointer group shrink-0 min-w-0" 
            onClick={() => {
              if (onOpenAbout) {
                onOpenAbout();
              } else {
                setActiveTab('dashboard');
              }
            }}
            title="Нажмите, чтобы узнать что такое вейкбординг и преимущества WakeLevel"
          >
            <div className={`w-9 h-9 sm:w-10 sm:h-10 rounded-2xl flex items-center justify-center transition-transform p-1.5 shrink-0 ${
              isLiquidGlass
                ? 'liquid-glass-cyan shadow-[0_0_15px_rgba(0,240,255,0.3)] group-hover:scale-105'
                : 'bg-gradient-to-br from-[#00F0FF] to-cyan-500 text-[#0B0E14] shadow-[0_0_12px_rgba(0,240,255,0.3)] group-hover:scale-105'
            }`}>
              <WakeLogo className="w-full h-full text-white drop-shadow-[0_2px_4px_rgba(0,0,0,0.6)]" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 sm:gap-2">
                <span className="font-black text-lg sm:text-xl tracking-tighter uppercase italic text-white group-hover:text-[#00F0FF] transition-colors flex items-center gap-1">
                  <span>WakeLevel</span>
                  <span className="inline-flex items-center justify-center w-3.5 h-3.5 sm:w-4 sm:h-4 rounded-full bg-cyan-500/20 text-cyan-300 text-[9px] sm:text-[10px] font-bold border border-cyan-400/30 group-hover:bg-cyan-400 group-hover:text-black transition-all">
                    ?
                  </span>
                </span>
                {!isOnline && (
                  <span className="hidden sm:inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[9px] font-mono font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30 animate-pulse">
                    <WifiOff className="w-2.5 h-2.5" /> Оффлайн
                  </span>
                )}
              </div>
            </div>
          </motion.div>

          {/* Desktop Navigation Tabs with Fluid Spring Active Pill (layoutId) */}
          <nav className={`hidden lg:flex items-center gap-1 p-1 rounded-2xl border transition-all shrink-0 relative ${
            isLiquidGlass
              ? 'bg-[#0B0E14]/60 backdrop-blur-2xl border-white/15 shadow-inner'
              : 'bg-[#0B0E14]/80 border-white/10'
          }`}>
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`relative flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold tracking-wide whitespace-nowrap transition-colors z-10 cursor-pointer ${
                    isActive
                      ? 'text-white font-extrabold'
                      : 'text-gray-400 hover:text-white'
                  }`}
                >
                  {isActive && (
                    <motion.div
                      layoutId="desktop-nav-active-pill"
                      className={`absolute inset-0 rounded-xl z-[-1] ${
                        tab.id === 'achievements'
                          ? isLiquidGlass
                            ? 'liquid-glass-lime shadow-[0_0_15px_rgba(191,255,0,0.35)]'
                            : 'bg-white/15 border border-[#BFFF00]/40 text-[#BFFF00]'
                          : isLiquidGlass
                            ? 'liquid-glass-cyan shadow-[0_0_15px_rgba(0,240,255,0.35)]'
                            : 'bg-white/15 border border-[#00F0FF]/40 text-[#00F0FF]'
                      }`}
                      transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                    />
                  )}
                  <Icon className={`w-3.5 h-3.5 shrink-0 ${tab.color}`} />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Right Header Controls */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            
            {/* Manifesto / About Button */}
            {onOpenAbout && (
              <motion.button
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.95 }}
                onClick={onOpenAbout}
                className={`h-8 sm:h-9 px-2 sm:px-2.5 rounded-xl sm:rounded-2xl text-xs font-bold transition-all flex items-center gap-1 sm:gap-1.5 shrink-0 cursor-pointer whitespace-nowrap ${
                  isLiquidGlass
                    ? 'liquid-glass-cyan text-cyan-200 hover:text-white'
                    : 'bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-300 border border-cyan-500/30'
                }`}
                title="О вейкбординге и приложении WakeLevel"
              >
                <HelpCircle className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                <span className="hidden sm:inline font-bold">О вейке</span>
              </motion.button>
            )}

            {/* Liquid Glass iOS 26 Mode Switcher */}
            {onToggleLiquidGlass && (
              <motion.button
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.95 }}
                onClick={onToggleLiquidGlass}
                className={`h-8 sm:h-9 px-2 sm:px-2.5 rounded-xl sm:rounded-2xl text-xs font-black transition-all flex items-center gap-1 sm:gap-1.5 shrink-0 cursor-pointer shadow-md whitespace-nowrap ${
                  isLiquidGlass
                    ? 'liquid-glass-cyan text-white shadow-[0_0_12px_rgba(0,240,255,0.3)]'
                    : 'bg-white/10 hover:bg-white/15 text-gray-400 hover:text-white border border-white/10'
                }`}
                title={isLiquidGlass ? 'Liquid Glass включен (кликните для выключения)' : 'Включить Liquid Glass iOS 26'}
              >
                <Droplets className={`w-3.5 h-3.5 shrink-0 ${isLiquidGlass ? 'text-cyan-200 animate-pulse' : 'text-gray-400'}`} />
                <span className="hidden md:inline font-bold">Glass</span>
                <span className={`text-[9px] sm:text-[10px] px-1 sm:px-1.5 py-0.2 rounded-full font-mono font-bold ${
                  isLiquidGlass ? 'bg-white/20 text-white' : 'bg-black/30 text-gray-400'
                }`}>
                  {isLiquidGlass ? 'iOS 26' : 'ВЫКЛ'}
                </span>
              </motion.button>
            )}

            {/* AI Coach Assistant Button */}
            {onOpenAiCoach && (
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={onOpenAiCoach}
                className={`h-8 sm:h-9 px-2 sm:px-2.5 rounded-xl sm:rounded-2xl text-xs font-extrabold transition-all flex items-center gap-1 sm:gap-1.5 shrink-0 cursor-pointer shadow-md whitespace-nowrap ${
                  isLiquidGlass
                    ? 'liquid-glass-purple shadow-[0_0_15px_rgba(168,85,247,0.35)]'
                    : 'bg-gradient-to-r from-[#00F0FF]/20 via-purple-600/20 to-blue-600/20 hover:from-[#00F0FF]/30 hover:to-blue-600/30 border border-[#00F0FF]/40 text-[#00F0FF] shadow-[0_0_12px_rgba(0,240,255,0.25)]'
                }`}
                title="Открыть AI Тренера по трюкам"
              >
                <Sparkles className="w-3.5 h-3.5 text-cyan-200 shrink-0 animate-pulse" />
                <span className="font-black text-white">AI</span>
                <span className="hidden sm:inline text-purple-100 font-bold">Тренер</span>
              </motion.button>
            )}

            {/* Auth Account Login/User Status Button */}
            <motion.button
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.95 }}
              onClick={onOpenAuth}
              className={`h-8 sm:h-9 px-2 sm:px-2.5 rounded-xl sm:rounded-2xl flex items-center gap-1 sm:gap-1.5 text-xs font-bold transition-all shrink-0 whitespace-nowrap cursor-pointer ${
                isLiquidGlass
                  ? 'liquid-glass-neutral'
                  : authUser
                    ? 'bg-[#0B0E14] border border-white/10 text-white hover:border-[#00F0FF]/50'
                    : 'bg-[#00F0FF]/10 border border-[#00F0FF]/30 text-[#00F0FF] hover:bg-[#00F0FF]/20'
              }`}
              title={authUser ? `Авторизован: ${authUser.email}` : 'Войти в аккаунт'}
            >
              {authUser?.provider === 'google' ? (
                <svg className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" viewBox="0 0 24 24">
                  <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.66-5.17 3.66-9.17z" />
                  <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.15C3.26 21.3 7.31 24 12 24z" />
                  <path fill="#FBBC05" d="M5.28 14.24c-.25-.72-.38-1.49-.38-2.24s.13-1.52.38-2.24V6.61H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.39l3.99-3.15z" />
                  <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.61l3.99 3.15c.95-2.85 3.6-4.96 6.72-4.96z" />
                </svg>
              ) : authUser ? (
                <ShieldCheck className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0 text-[#00F0FF]" />
              ) : (
                <LogIn className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0 text-[#00F0FF]" />
              )}
              <span className="hidden xl:inline truncate max-w-[80px]">
                {authUser ? authUser.email.split('@')[0] : 'Вход'}
              </span>
            </motion.button>

            {/* Profile Avatar Button */}
            <motion.button
              whileHover={{ scale: 1.08 }}
              whileTap={{ scale: 0.92 }}
              onClick={onOpenProfile}
              className={`h-8 w-8 sm:h-9 sm:w-9 rounded-xl sm:rounded-2xl transition-all flex items-center justify-center shrink-0 group p-0.5 sm:p-1 cursor-pointer ${
                isLiquidGlass
                  ? 'liquid-glass-neutral'
                  : 'bg-[#0B0E14] hover:bg-white/10 border border-white/10 text-white'
              }`}
              title="Открыть профиль и настроить фото"
            >
              <div className="w-6 h-6 sm:w-7 sm:h-7 rounded-full border-2 border-[#BFFF00] overflow-hidden shrink-0 shadow-sm">
                <img
                  src={profile.avatar}
                  alt={profile.name}
                  className="w-full h-full object-cover"
                />
              </div>
            </motion.button>

          </div>
        </div>

        {/* Mobile & Tablet Navigation Bar with Animated Indicator */}
        <div className={`grid grid-cols-4 lg:hidden py-1 border-t border-white/10 text-[10px] sm:text-xs font-semibold text-center items-center h-12 relative ${
          isLiquidGlass ? 'bg-[#151921]/90 backdrop-blur-2xl' : 'bg-[#151921]/95'
        }`}>
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`relative flex flex-col sm:flex-row items-center justify-center gap-0.5 sm:gap-1.5 py-1 px-1 rounded-lg transition-colors cursor-pointer z-10 ${
                  isActive
                    ? isLiquidGlass ? 'text-white font-extrabold' : 'text-[#00F0FF] font-bold'
                    : 'text-gray-400 hover:text-gray-200'
                }`}
              >
                {isActive && (
                  <motion.div
                    layoutId="mobile-nav-active-pill"
                    className={`absolute inset-0 rounded-lg z-[-1] ${
                      isLiquidGlass
                        ? tab.id === 'achievements' ? 'bg-[#BFFF00]/20 border border-[#BFFF00]/30' : 'bg-[#00F0FF]/20 border border-[#00F0FF]/30'
                        : 'bg-white/10 border border-white/10'
                    }`}
                    transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                  />
                )}
                <Icon className={`w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0 ${isActive ? tab.color : 'text-gray-400'}`} />
                <span className="truncate">{tab.label}</span>
              </button>
            );
          })}
        </div>

      </div>
    </header>
  );
};


