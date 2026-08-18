import React, { useState } from 'react';
import { Award, Box, CheckCircle2, ChevronRight, Eye, Flame, Lock, MapPin, Sparkles, Target, Trophy, Waves, Wind, Zap } from 'lucide-react';
import { motion } from 'motion/react';
import { getAchievementsStatus } from '../data/achievements';
import { CATEGORY_NAMES_RU } from '../data/tricksDataset';
import { GradingResult, RecommendedTrick, Trick, TrickCategory, TrickStatus, UserProfile } from '../types';
import { GRADE_THRESHOLDS, getRecommendedTricks } from '../utils/grading';

interface DashboardViewProps {
  profile: UserProfile;
  grading: GradingResult;
  tricks: Trick[];
  onSelectTrick: (trick: Trick) => void;
  onNavigateToCatalog: (categoryFilter?: TrickCategory) => void;
  onNavigateToAchievements: () => void;
  onOpenJournal: () => void;
  onUpdateTrickStatus: (trickId: string, newStatus: TrickStatus) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  profile,
  grading,
  tricks,
  onSelectTrick,
  onNavigateToCatalog,
  onNavigateToAchievements,
  onOpenJournal,
  onUpdateTrickStatus,
}) => {
  const recommendations = getRecommendedTricks(tricks, profile.trickStatuses, 3);
  const [simulatedSelected, setSimulatedSelected] = useState<string[]>([]);
  const { list: achievementList, unlockedCount, totalCount, totalPercent } = getAchievementsStatus(profile, grading, tricks);

  // Toggle trick selection in simulator
  const toggleSimulatedTrick = (trickId: string) => {
    if (simulatedSelected.includes(trickId)) {
      setSimulatedSelected(simulatedSelected.filter((id) => id !== trickId));
    } else {
      setSimulatedSelected([...simulatedSelected, trickId]);
    }
  };

  // Calculate simulated additional points
  const simulatedBonusPoints = simulatedSelected.reduce((sum, id) => {
    const trick = tricks.find((t) => t.id === id);
    return sum + (trick ? Math.round(trick.points * 1.5) : 0);
  }, 0);

  const simulatedTotalScore = grading.score + simulatedBonusPoints;

  // Find simulated grade
  const simulatedGradeObj = [...GRADE_THRESHOLDS].reverse().find(g => simulatedTotalScore >= g.minPoints) || GRADE_THRESHOLDS[0];

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.08 }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 15 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.35, ease: [0.16, 1, 0.3, 1] } }
  };

  return (
    <motion.div 
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="text-gray-100 pb-20 space-y-8"
    >
      
      {/* 1. HERO RIDER PROFILE CARD */}
      <motion.section 
        variants={itemVariants}
        className="relative overflow-hidden rounded-3xl bg-[#151921] border border-white/10 p-6 sm:p-8 shadow-2xl shadow-black/80"
      >
        {/* Glow ambient backgrounds */}
        <div className="absolute -top-24 -right-24 w-96 h-96 bg-[#00F0FF]/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -left-24 w-96 h-96 bg-[#BFFF00]/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          
          {/* Left Rider Details */}
          <div className="flex items-center gap-5">
            <div className="relative group cursor-pointer">
              <motion.div 
                whileHover={{ scale: 1.05 }}
                className="w-20 h-20 sm:w-24 sm:h-24 rounded-full border-2 border-[#BFFF00] p-1 overflow-hidden shadow-[0_0_20px_rgba(191,255,0,0.2)]"
              >
                <img
                  src={profile.avatar}
                  alt={profile.name}
                  className="w-full h-full rounded-full object-cover"
                />
              </motion.div>
            </div>

            <div>
              <div className="flex items-center gap-3 flex-wrap">
                <h1 className="text-2xl sm:text-3xl font-bold tracking-tighter uppercase italic text-white">
                  {profile.name}
                </h1>
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs font-bold uppercase tracking-wider bg-[#BFFF00]/10 text-[#BFFF00] border border-[#BFFF00]/30 shadow-[0_0_12px_rgba(191,255,0,0.15)]">
                  <Trophy className="w-3.5 h-3.5" />
                  {grading.gradeNameRu}
                </span>
              </div>

              <div className="flex items-center gap-4 text-xs text-gray-400 mt-2 flex-wrap font-semibold uppercase tracking-wider">
                <span className="flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-[#00F0FF]" />
                  {profile.cablePark}
                </span>
                <span className="flex items-center gap-1.5">
                  <Flame className="w-3.5 h-3.5 text-[#BFFF00]" />
                  Освоено: <strong className="text-white">{grading.landedCount + grading.masteredCount}</strong> / {grading.totalCount} трюков
                </span>
              </div>
            </div>
          </div>

          {/* Right Score & Level Up Progress */}
          <div className="w-full lg:w-96 bg-[#0B0E14] p-5 rounded-2xl border border-white/10 shadow-inner">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold uppercase tracking-widest text-gray-400 flex items-center gap-1.5">
                <Zap className="w-4 h-4 text-[#00F0FF]" />
                Очки WakeLevel
              </span>
              <span className="text-xl font-mono font-bold text-[#00F0FF]">
                {grading.score} <span className="text-xs font-sans text-gray-500 font-normal">/ 1000</span>
              </span>
            </div>

            {/* Animated Progress bar */}
            <div className="space-y-2">
              <div className="w-full h-3 bg-[#151921] rounded-full overflow-hidden p-0.5 border border-white/10">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${grading.progressToNextPercent}%` }}
                  transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                  className="h-full bg-[#00F0FF] rounded-full shadow-[0_0_12px_rgba(0,240,255,0.6)]"
                />
              </div>

              <div className="flex items-center justify-between text-[10px] uppercase tracking-wider text-gray-400 font-semibold">
                <span>Прогресс грейда: {grading.progressToNextPercent}%</span>
                {grading.nextGradeNameRu ? (
                  <span className="text-[#00F0FF]">
                    До {grading.nextGradeNameRu.split(' ')[0]}: +{grading.pointsToNextGrade} очков
                  </span>
                ) : (
                  <span className="text-[#BFFF00] font-bold">Max level reached</span>
                )}
              </div>
            </div>
          </div>

        </div>
      </motion.section>

      {/* 2. STATS AT A GLANCE */}
      <motion.section variants={itemVariants} className="grid grid-cols-2 md:grid-cols-4 gap-4">
        
        <motion.div whileHover={{ y: -3 }} className="bg-[#151921] p-4 rounded-2xl border border-white/5 flex items-center gap-3 transition-colors hover:border-white/15">
          <div className="p-3 rounded-xl bg-[#BFFF00]/10 text-[#BFFF00] border border-[#BFFF00]/20">
            <Trophy className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xl font-bold font-mono text-white">{grading.masteredCount}</div>
            <div className="text-[10px] uppercase tracking-wider font-bold text-gray-400">Освоено уверенно</div>
          </div>
        </motion.div>

        <motion.div whileHover={{ y: -3 }} className="bg-[#151921] p-4 rounded-2xl border border-white/5 flex items-center gap-3 transition-colors hover:border-white/15">
          <div className="p-3 rounded-xl bg-[#00F0FF]/10 text-[#00F0FF] border border-[#00F0FF]/20">
            <Target className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xl font-bold font-mono text-white">{grading.landedCount}</div>
            <div className="text-[10px] uppercase tracking-wider font-bold text-gray-400">Приводнено (Landed)</div>
          </div>
        </motion.div>

        <motion.div whileHover={{ y: -3 }} className="bg-[#151921] p-4 rounded-2xl border border-white/5 flex items-center gap-3 transition-colors hover:border-white/15">
          <div className="p-3 rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/20">
            <Flame className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xl font-bold font-mono text-white">{grading.learningCount}</div>
            <div className="text-[10px] uppercase tracking-wider font-bold text-gray-400">В процессе учебы</div>
          </div>
        </motion.div>

        <motion.div whileHover={{ y: -3 }} className="bg-[#151921] p-4 rounded-2xl border border-white/5 flex items-center gap-3 transition-colors hover:border-white/15">
          <div className="p-3 rounded-xl bg-purple-500/10 text-purple-400 border border-purple-500/20">
            <Zap className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xl font-bold font-mono text-white">{Math.round((grading.score / (grading.maxPossibleScore || 1)) * 100)}%</div>
            <div className="text-[10px] uppercase tracking-wider font-bold text-gray-400">Потенциал каталога</div>
          </div>
        </motion.div>

      </motion.section>

      {/* 3. CATEGORY PROGRESS BREAKDOWN */}
      <motion.section variants={itemVariants} className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold uppercase tracking-wider text-white flex items-center gap-2">
            <span className="w-2.5 h-2.5 bg-[#00F0FF] rounded-full shadow-[0_0_8px_rgba(0,240,255,0.8)] animate-pulse" />
            Прогресс по категориям
          </h2>
          <button
            onClick={() => onNavigateToCatalog()}
            className="text-xs font-bold uppercase tracking-wider text-[#00F0FF] hover:underline flex items-center gap-1 transition-colors cursor-pointer"
          >
            <span>Все трюки</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {(Object.keys(CATEGORY_NAMES_RU) as TrickCategory[]).map((catKey) => {
            const catInfo = CATEGORY_NAMES_RU[catKey];
            const stats = grading.categoryStats[catKey];
            const percent = stats.total > 0 ? Math.round(((stats.landed + stats.mastered) / stats.total) * 100) : 0;

            let IconComponent = Waves;
            if (catKey === 'kicker') IconComponent = Zap;
            if (catKey === 'obstacles') IconComponent = Box;
            if (catKey === 'cable_flat') IconComponent = Wind;

            return (
              <motion.div
                key={catKey}
                whileHover={{ y: -4, scale: 1.01 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => onNavigateToCatalog(catKey)}
                className="bg-[#151921] hover:border-[#00F0FF]/50 border border-white/5 rounded-2xl p-5 cursor-pointer transition-all group shadow-xl"
              >
                <div className="flex items-center justify-between mb-3">
                  <div className="p-2.5 rounded-xl bg-white/5 group-hover:bg-[#00F0FF]/10 group-hover:text-[#00F0FF] transition-colors text-gray-300">
                    <IconComponent className="w-5 h-5" />
                  </div>
                  <span className="text-xs font-mono font-bold text-[#BFFF00] bg-[#BFFF00]/10 px-2 py-0.5 rounded border border-[#BFFF00]/20">
                    {stats.score} pts
                  </span>
                </div>

                <h3 className="font-bold text-white group-hover:text-[#00F0FF] transition-colors text-sm">
                  {catInfo.name}
                </h3>
                <p className="text-[11px] text-gray-500 line-clamp-1 mt-0.5">
                  {catInfo.desc}
                </p>

                <div className="mt-4 space-y-1.5">
                  <div className="flex items-center justify-between text-xs font-medium text-gray-400">
                    <span className="text-[11px]">
                      Освоено <strong className="text-white font-mono">{stats.landed + stats.mastered}</strong> / {stats.total}
                    </span>
                    <span className="text-[#00F0FF] font-bold font-mono">{percent}%</span>
                  </div>

                  <div className="w-full h-1.5 bg-[#0B0E14] rounded-full overflow-hidden border border-white/5">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${percent}%` }}
                      transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                      className="h-full bg-[#00F0FF] rounded-full shadow-[0_0_8px_rgba(0,240,255,0.4)]"
                    />
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </motion.section>

      {/* 3.5. ACHIEVEMENTS HIGHLIGHT WIDGET */}
      <motion.section variants={itemVariants} className="bg-[#151921] rounded-3xl border border-white/10 p-6 space-y-4 shadow-2xl">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-bold uppercase tracking-wider text-white flex items-center gap-2">
                <Trophy className="w-5 h-5 text-[#00F0FF]" />
                Достижения & Награды Райдера
              </h2>
              <span className="text-xs font-mono font-bold text-[#BFFF00] bg-[#BFFF00]/10 px-2.5 py-0.5 rounded border border-[#BFFF00]/20">
                {unlockedCount} / {totalCount} ({totalPercent}%)
              </span>
            </div>
            <p className="text-xs text-gray-400 mt-0.5">
              Эксклюзивные ачивки за освоение трюков, закрытие категорий и ведение дневника.
            </p>
          </div>

          <button
            onClick={onNavigateToAchievements}
            className="text-xs font-bold uppercase tracking-wider text-[#00F0FF] hover:underline flex items-center gap-1 transition-colors cursor-pointer"
          >
            <span>Посмотреть все ({totalCount})</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        {/* 4 Featured Achievements Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {achievementList.slice(0, 4).map(({ achievement, progress, unlocked, percent }) => (
            <motion.div
              key={achievement.id}
              whileHover={{ y: -3 }}
              whileTap={{ scale: 0.98 }}
              onClick={onNavigateToAchievements}
              className={`p-4 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between space-y-3 ${
                unlocked
                  ? 'bg-[#0B0E14] border-white/10 hover:border-[#00F0FF]/50 shadow-lg'
                  : 'bg-[#0B0E14]/50 border-white/5 opacity-60 hover:opacity-100'
              }`}
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[10px] uppercase tracking-wider font-bold text-gray-400">
                    {achievement.category}
                  </span>
                  {unlocked ? (
                    <span className="text-[9px] font-bold text-[#BFFF00] bg-[#BFFF00]/10 px-1.5 py-0.5 rounded border border-[#BFFF00]/20 flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3" />
                      Unlocked
                    </span>
                  ) : (
                    <span className="text-[9px] font-bold text-gray-500 bg-white/5 px-1.5 py-0.5 rounded flex items-center gap-1">
                      <Lock className="w-3 h-3" />
                      Locked
                    </span>
                  )}
                </div>

                <div className="font-bold text-sm text-white line-clamp-1">
                  {achievement.titleRu}
                </div>
                <div className="text-[11px] text-gray-400 line-clamp-2 mt-0.5">
                  {achievement.descriptionRu}
                </div>
              </div>

              <div className="space-y-1 pt-2 border-t border-white/5">
                <div className="flex items-center justify-between text-[10px] font-mono text-gray-400">
                  <span>Прогресс</span>
                  <span className={unlocked ? 'text-[#00F0FF] font-bold' : ''}>
                    {progress} / {achievement.maxProgress}
                  </span>
                </div>
                <div className="w-full h-1.5 bg-[#151921] rounded-full overflow-hidden border border-white/5">
                  <div
                    className={`h-full rounded-full transition-all ${
                      unlocked ? 'bg-[#00F0FF] shadow-[0_0_6px_rgba(0,240,255,0.5)]' : 'bg-gray-600'
                    }`}
                    style={{ width: `${percent}%` }}
                  />
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </motion.section>

      {/* 4. SMART RECOMMENDATIONS */}
      <motion.section variants={itemVariants} className="bg-[#151921] rounded-3xl border border-white/10 p-6 space-y-4 shadow-2xl">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div>
            <h2 className="text-lg font-bold uppercase tracking-wider text-white flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-[#BFFF00] animate-pulse" />
              Персональные рекомендации WakeLevel
            </h2>
            <p className="text-xs text-gray-400 mt-0.5">
              Изучи эти 3 трюка, чтобы гарантированно подняться на следующий грейд!
            </p>
          </div>
          <span className="text-[10px] font-bold uppercase tracking-widest text-[#00F0FF] bg-[#00F0FF]/10 px-3 py-1 rounded-full border border-[#00F0FF]/30">
            ИИ-Алгоритм
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {recommendations.map(({ trick, reasonRu, scoreImpact }) => (
            <motion.div
              key={trick.id}
              whileHover={{ y: -4 }}
              className="bg-[#0B0E14] border border-white/5 hover:border-[#00F0FF]/50 p-5 rounded-2xl flex flex-col justify-between space-y-4 transition-all"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className="text-[10px] bg-white/5 px-2 py-0.5 rounded uppercase tracking-wider text-gray-400">
                    Сложность: {trick.difficulty}/10
                  </span>
                  <span className="text-xs font-mono font-bold text-[#BFFF00]">
                    +{scoreImpact} pts
                  </span>
                </div>

                <h3 className="font-bold text-white text-base">
                  {trick.titleRu}
                </h3>
                <div className="text-[11px] text-gray-500 italic mb-3">
                  {trick.titleEn}
                </div>

                <div className="p-3 bg-[#BFFF00]/5 border border-[#BFFF00]/10 rounded-xl mb-2.5">
                  <div className="text-[10px] text-[#BFFF00] mb-1 uppercase font-bold tracking-wider">Совет Pro</div>
                  <p className="text-xs italic leading-relaxed text-gray-300">"{reasonRu}"</p>
                </div>

                {/* Brief Instruction */}
                <div
                  onClick={() => onSelectTrick(trick)}
                  className="p-2.5 bg-[#151921] hover:bg-[#1a202c] border border-white/5 hover:border-[#00F0FF]/30 rounded-xl text-[11px] text-gray-300 cursor-pointer transition-all mb-3"
                  title="Нажмите, чтобы открыть полную инструкцию"
                >
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#00F0FF] block mb-0.5">
                    Краткая инструкция:
                  </span>
                  <p className="line-clamp-2 text-gray-300 font-normal">
                    {[trick.steps.approach, trick.steps.cut, trick.steps.pop, trick.steps.air, trick.steps.landing].filter(Boolean).join(' ') || trick.description}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 pt-2 border-t border-white/5">
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.96 }}
                  onClick={() => onSelectTrick(trick)}
                  className="flex-1 py-2 px-3 rounded-xl bg-white/5 hover:bg-[#00F0FF]/15 border border-white/10 hover:border-[#00F0FF]/30 text-white hover:text-[#00F0FF] font-bold text-xs transition-all text-center flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Eye className="w-3.5 h-3.5 text-[#00F0FF]" />
                  <span>Разбор техники</span>
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.04 }}
                  whileTap={{ scale: 0.96 }}
                  onClick={() => onUpdateTrickStatus(trick.id, 'landed')}
                  className="py-2 px-3 rounded-xl bg-[#00F0FF] hover:bg-[#00F0FF]/80 text-[#0B0E14] font-bold text-xs transition-all shadow-[0_0_15px_rgba(0,240,255,0.3)] cursor-pointer"
                >
                  Зачесть
                </motion.button>
              </div>
            </motion.div>
          ))}
        </div>
      </motion.section>

      {/* 5. INTERACTIVE GRADE SIMULATOR */}
      <motion.section variants={itemVariants} className="bg-[#151921] rounded-3xl border border-white/10 p-6 space-y-4 shadow-2xl">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div>
            <h2 className="text-lg font-bold uppercase tracking-wider text-white flex items-center gap-2">
              <Trophy className="w-5 h-5 text-[#00F0FF]" />
              Симулятор повышения Грейда
            </h2>
            <p className="text-xs text-gray-400 mt-0.5">
              Отметьте трюки ниже, чтобы смоделировать рост очков и узнать новый грейд!
            </p>
          </div>

          {/* Simulated Score Banner */}
          <div className="flex items-center gap-3 bg-[#0B0E14] px-4 py-2 rounded-2xl border border-[#00F0FF]/30">
            <div className="text-right">
              <div className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Симулируемый счет:</div>
              <div className="text-lg font-mono font-bold text-[#00F0FF]">
                {simulatedTotalScore} pts ({simulatedBonusPoints > 0 ? `+${simulatedBonusPoints}` : '0'})
              </div>
            </div>
            <span className="px-2.5 py-1 rounded-lg text-xs font-bold uppercase border border-[#BFFF00]/30 bg-[#BFFF00]/10 text-[#BFFF00]">
              {simulatedGradeObj.nameRu.split(' ')[0]}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {tricks
            .filter((t) => (profile.trickStatuses[t.id] || 'not_started') === 'not_started')
            .slice(0, 6)
            .map((t) => {
              const isSel = simulatedSelected.includes(t.id);
              return (
                <motion.div
                  key={t.id}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => toggleSimulatedTrick(t.id)}
                  className={`p-3.5 rounded-2xl border cursor-pointer transition-all flex items-center justify-between ${
                    isSel
                      ? 'bg-[#00F0FF]/10 border-[#00F0FF] shadow-[0_0_15px_rgba(0,240,255,0.2)]'
                      : 'bg-[#0B0E14] border-white/5 hover:border-white/10'
                  }`}
                >
                  <div>
                    <div className="text-xs font-bold text-white">{t.titleRu}</div>
                    <div className="text-[10px] text-gray-500 uppercase tracking-wider">Сложность: {t.difficulty}/10</div>
                  </div>
                  <div className="text-right">
                    <span className="text-xs font-mono font-bold text-[#BFFF00] block">
                      +{Math.round(t.points * 1.5)} pts
                    </span>
                    <span
                      className={`text-[9px] uppercase font-bold tracking-wider px-2 py-0.5 rounded ${
                        isSel ? 'bg-[#00F0FF] text-[#0B0E14]' : 'bg-white/5 text-gray-400'
                      }`}
                    >
                      {isSel ? 'Выбрано' : '+ Попробовать'}
                    </span>
                  </div>
                </motion.div>
              );
            })}
        </div>
      </motion.section>

      {/* 6. RECENT TRAINING LOG PREVIEW */}
      <motion.section variants={itemVariants} className="bg-[#151921] rounded-3xl border border-white/10 p-6 space-y-4 shadow-2xl">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold uppercase tracking-wider text-white flex items-center gap-2">
            <Flame className="w-5 h-5 text-[#BFFF00]" />
            История сессий
          </h2>
          <button
            onClick={onOpenJournal}
            className="text-xs font-bold uppercase tracking-wider text-[#00F0FF] hover:underline flex items-center gap-1 cursor-pointer"
          >
            <span>Полный журнал</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        {profile.sessionLogs && profile.sessionLogs.length > 0 ? (
          <div className="space-y-3">
            {profile.sessionLogs.slice(0, 2).map((s) => (
              <motion.div
                key={s.id}
                whileHover={{ scale: 1.005 }}
                className="bg-[#0B0E14] p-4 rounded-2xl border border-white/5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3"
              >
                <div>
                  <div className="flex items-center gap-2 text-xs font-bold text-white uppercase tracking-wider">
                    <span>📍 {s.parkName}</span>
                    <span className="text-gray-600">•</span>
                    <span className="text-gray-400">{s.date}</span>
                    <span className="text-gray-600">•</span>
                    <span className="text-[#00F0FF] font-mono">{s.durationMinutes} мин</span>
                  </div>
                  <p className="text-xs text-gray-300 mt-1 italic">
                    "{s.notes}"
                  </p>
                </div>
                <div className="flex items-center gap-1.5 flex-wrap">
                  {s.landedTrickIds.map((tid) => {
                    const t = tricks.find((x) => x.id === tid);
                    return (
                      <span
                        key={tid}
                        className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-[#BFFF00]/10 text-[#BFFF00] border border-[#BFFF00]/20"
                      >
                        ✓ {t ? t.titleRu : tid}
                      </span>
                    );
                  })}
                </div>
              </motion.div>
            ))}
          </div>
        ) : (
          <div className="text-center py-6 text-gray-500 text-xs">
            Записей в журнале пока нет. Добавьте свою первую каталку!
          </div>
        )}
      </motion.section>

    </motion.div>
  );
};

