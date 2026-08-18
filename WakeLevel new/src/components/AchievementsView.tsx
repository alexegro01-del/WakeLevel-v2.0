import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Activity,
  Award,
  Box,
  Calendar,
  CheckCircle2,
  Compass,
  Crown,
  Flame,
  Lock,
  MapPin,
  Search,
  ShieldCheck,
  Sparkles,
  Star,
  Target,
  Trophy,
  Waves,
  Wind,
  Zap
} from 'lucide-react';
import { AchievementCategory, CATEGORY_LABELS_RU, getAchievementsStatus } from '../data/achievements';
import { GradingResult, Trick, UserProfile } from '../types';

interface AchievementsViewProps {
  profile: UserProfile;
  grading: GradingResult;
  tricks: Trick[];
}

export const AchievementsView: React.FC<AchievementsViewProps> = ({
  profile,
  grading,
  tricks,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<AchievementCategory | 'all'>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'unlocked' | 'locked'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const { list, unlockedCount, totalCount, totalPercent } = getAchievementsStatus(profile, grading, tricks);

  // Helper to render icon based on string name
  const renderIcon = (iconName: string, color: string) => {
    const props = { className: "w-6 h-6", style: { color } };
    switch (iconName) {
      case 'Sparkles': return <Sparkles {...props} />;
      case 'Target': return <Target {...props} />;
      case 'Award': return <Award {...props} />;
      case 'Trophy': return <Trophy {...props} />;
      case 'Crown': return <Crown {...props} />;
      case 'ShieldCheck': return <ShieldCheck {...props} />;
      case 'Zap': return <Zap {...props} />;
      case 'Flame': return <Flame {...props} />;
      case 'Waves': return <Waves {...props} />;
      case 'Box': return <Box {...props} />;
      case 'Wind': return <Wind {...props} />;
      case 'Compass': return <Compass {...props} />;
      case 'Star': return <Star {...props} />;
      case 'Calendar': return <Calendar {...props} />;
      case 'Activity': return <Activity {...props} />;
      case 'MapPin': return <MapPin {...props} />;
      default: return <Award {...props} />;
    }
  };

  // Filtered achievements
  const filteredList = list.filter(({ achievement, unlocked }) => {
    // Category filter
    if (selectedCategory !== 'all' && achievement.category !== selectedCategory) {
      return false;
    }
    // Status filter
    if (statusFilter === 'unlocked' && !unlocked) return false;
    if (statusFilter === 'locked' && unlocked) return false;
    // Search query
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchTitle = achievement.titleRu.toLowerCase().includes(q);
      const matchDesc = achievement.descriptionRu.toLowerCase().includes(q);
      if (!matchTitle && !matchDesc) return false;
    }
    return true;
  });

  return (
    <div className="space-y-8 text-gray-100 animate-fadeIn pb-20">
      
      {/* 1. HERO HEADER BANNER */}
      <div className="relative overflow-hidden rounded-3xl bg-[#151921] border border-white/10 p-6 sm:p-8 shadow-2xl">
        {/* Glow ambient background */}
        <div className="absolute -top-24 -right-24 w-96 h-96 bg-[#00F0FF]/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -left-24 w-96 h-96 bg-[#BFFF00]/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="text-[10px] font-mono font-bold uppercase tracking-widest px-2.5 py-0.5 rounded bg-[#00F0FF]/10 text-[#00F0FF] border border-[#00F0FF]/30">
                WakeLevel Trophies
              </span>
              <span className="text-xs font-bold text-[#BFFF00] bg-[#BFFF00]/10 px-2.5 py-0.5 rounded border border-[#BFFF00]/30 font-mono">
                {unlockedCount} / {totalCount} Разблокировано
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-bold uppercase italic tracking-tighter text-white flex items-center gap-3">
              <Trophy className="w-8 h-8 text-[#00F0FF]" />
              Система Достижений и Наград
            </h1>
            <p className="text-xs sm:text-sm text-gray-400 mt-1 max-w-2xl">
              Прокачивайте свой уровень, покоряйте новые трюки, закрывайте серии каталкок в дневнике и открывайте эксклюзивные вейкборд-ачивки.
            </p>
          </div>

          {/* Progress gauge card */}
          <div className="w-full md:w-80 bg-[#0B0E14] p-5 rounded-2xl border border-white/10 shadow-inner flex flex-col justify-between">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold uppercase tracking-wider text-gray-400">
                Общий прогресс ачивок
              </span>
              <span className="text-xl font-mono font-bold text-[#00F0FF]">
                {totalPercent}%
              </span>
            </div>

            <div className="w-full h-3 bg-[#151921] rounded-full overflow-hidden p-0.5 border border-white/10 my-2">
              <div
                className="h-full bg-gradient-to-r from-[#00F0FF] to-[#BFFF00] rounded-full transition-all duration-700 shadow-[0_0_12px_rgba(0,240,255,0.6)]"
                style={{ width: `${totalPercent}%` }}
              />
            </div>

            <div className="text-[10px] uppercase tracking-wider text-gray-500 font-semibold flex justify-between">
              <span>Осталось открыть: {totalCount - unlockedCount}</span>
              <span className="text-[#BFFF00] font-bold">
                {totalPercent === 100 ? '100% Завершено 🎉' : 'В процессе'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* 2. CONTROLS & FILTERS */}
      <div className="space-y-4">
        
        {/* Search bar & status toggles */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          
          {/* Search Input */}
          <div className="relative w-full sm:w-80">
            <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Поиск по названию или описанию..."
              className="w-full pl-10 pr-4 py-2 bg-[#151921] border border-white/10 rounded-2xl text-xs text-white placeholder-gray-500 outline-none focus:border-[#00F0FF] transition-all"
            />
          </div>

          {/* Status Filter buttons */}
          <div className="flex items-center gap-1.5 bg-[#151921] p-1 rounded-2xl border border-white/10 w-full sm:w-auto">
            <button
              onClick={() => setStatusFilter('all')}
              className={`flex-1 sm:flex-none px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
                statusFilter === 'all'
                  ? 'bg-[#00F0FF] text-[#0B0E14] shadow-[0_0_10px_rgba(0,240,255,0.3)]'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              Все ({totalCount})
            </button>
            <button
              onClick={() => setStatusFilter('unlocked')}
              className={`flex-1 sm:flex-none px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
                statusFilter === 'unlocked'
                  ? 'bg-[#BFFF00] text-[#0B0E14] shadow-[0_0_10px_rgba(191,255,0,0.3)]'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              Открытые ({unlockedCount})
            </button>
            <button
              onClick={() => setStatusFilter('locked')}
              className={`flex-1 sm:flex-none px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
                statusFilter === 'locked'
                  ? 'bg-white/10 text-white'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              Закрытые ({totalCount - unlockedCount})
            </button>
          </div>

        </div>

        {/* Category Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none relative">
          <button
            onClick={() => setSelectedCategory('all')}
            className={`relative px-4 py-2 rounded-xl text-xs font-bold transition-colors border whitespace-nowrap z-10 cursor-pointer ${
              selectedCategory === 'all'
                ? 'text-[#0B0E14] border-transparent font-extrabold'
                : 'bg-[#151921] text-gray-400 border-white/10 hover:text-white'
            }`}
          >
            {selectedCategory === 'all' && (
              <motion.div
                layoutId="activeAchCategoryPill"
                className="absolute inset-0 rounded-xl bg-[#00F0FF] shadow-[0_0_15px_rgba(0,240,255,0.4)] z-[-1]"
                transition={{ type: 'spring', stiffness: 400, damping: 30 }}
              />
            )}
            Все категории
          </button>
          {(Object.keys(CATEGORY_LABELS_RU) as AchievementCategory[]).map((catKey) => {
            const isSelected = selectedCategory === catKey;
            return (
              <button
                key={catKey}
                onClick={() => setSelectedCategory(catKey)}
                className={`relative px-4 py-2 rounded-xl text-xs font-bold transition-colors border whitespace-nowrap z-10 cursor-pointer ${
                  isSelected
                    ? 'text-[#0B0E14] border-transparent font-extrabold'
                    : 'bg-[#151921] text-gray-400 border-white/10 hover:text-white'
                }`}
              >
                {isSelected && (
                  <motion.div
                    layoutId="activeAchCategoryPill"
                    className="absolute inset-0 rounded-xl bg-[#00F0FF] shadow-[0_0_15px_rgba(0,240,255,0.4)] z-[-1]"
                    transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                  />
                )}
                {CATEGORY_LABELS_RU[catKey]}
              </button>
            );
          })}
        </div>

      </div>

      {/* 3. ACHIEVEMENTS GRID */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredList.map(({ achievement, progress, unlocked, percent }, index) => {
          return (
            <motion.div
              key={achievement.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{
                duration: 0.35,
                delay: Math.min(index * 0.04, 0.25),
                ease: [0.16, 1, 0.3, 1],
              }}
              whileHover={{ y: -3 }}
              className={`relative rounded-3xl border p-5 transition-all flex flex-col justify-between space-y-4 overflow-hidden shadow-xl ${
                unlocked
                  ? 'bg-[#151921] border-white/15 hover:border-[#00F0FF]/50 hover:shadow-[0_10px_25px_rgba(0,240,255,0.1)]'
                  : 'bg-[#0B0E14]/60 border-white/5 opacity-70 grayscale-[0.3] hover:opacity-100 hover:grayscale-0'
              }`}
            >
              {/* Unlocked top glow badge */}
              {unlocked && (
                <div className="absolute top-0 right-0 w-24 h-24 bg-[#00F0FF]/5 rounded-bl-full pointer-events-none" />
              )}

              <div>
                {/* Card Header: Icon & Category Label */}
                <div className="flex items-start justify-between gap-3 mb-3">
                  <div className={`p-3 rounded-2xl border ${
                    unlocked
                      ? 'bg-[#0B0E14] border-white/10 shadow-[0_0_15px_rgba(0,240,255,0.15)]'
                      : 'bg-white/5 border-white/5'
                  }`}>
                    {renderIcon(achievement.iconName, unlocked ? achievement.badgeColor : '#6B7280')}
                  </div>

                  <div>
                    {unlocked ? (
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-[#BFFF00]/10 text-[#BFFF00] border border-[#BFFF00]/30 shadow-[0_0_10px_rgba(191,255,0,0.2)]">
                        <CheckCircle2 className="w-3 h-3" />
                        Разблокировано
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-white/5 text-gray-400 border border-white/10">
                        <Lock className="w-3 h-3" />
                        Заблокировано
                      </span>
                    )}
                  </div>
                </div>

                {/* Title & Description */}
                <h3 className={`font-bold text-base ${unlocked ? 'text-white' : 'text-gray-300'}`}>
                  {achievement.titleRu}
                </h3>
                <p className="text-xs text-gray-400 mt-1 leading-relaxed">
                  {achievement.descriptionRu}
                </p>
              </div>

              {/* Progress Bar & Numeric Indicator */}
              <div className="pt-3 border-t border-white/5 space-y-2">
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span className="text-[11px] text-gray-400 uppercase tracking-wider">Прогресс:</span>
                  <span className={`font-mono ${unlocked ? 'text-[#00F0FF] font-bold' : 'text-gray-400'}`}>
                    {progress} / {achievement.maxProgress}
                  </span>
                </div>

                <div className="w-full h-2 bg-[#0B0E14] rounded-full overflow-hidden p-0.5 border border-white/5">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${
                      unlocked
                        ? 'bg-[#00F0FF] shadow-[0_0_8px_rgba(0,240,255,0.5)]'
                        : 'bg-gray-600'
                    }`}
                    style={{ width: `${percent}%` }}
                  />
                </div>
              </div>

            </motion.div>
          );
        })}
      </div>

      {filteredList.length === 0 && (
        <div className="text-center py-16 bg-[#151921] rounded-3xl border border-white/10 text-gray-500 text-xs">
          Ни одной ачивки по заданным фильтрам не найдено.
        </div>
      )}

    </div>
  );
};
