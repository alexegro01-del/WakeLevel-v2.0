import React, { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { BookOpen, Box, CheckCircle2, ChevronLeft, ChevronRight, Eye, Filter, Flame, LayoutGrid, List, Search, SlidersHorizontal, Sparkles, Waves, Wind, Zap } from 'lucide-react';
import { CATEGORY_NAMES_RU } from '../data/tricksDataset';
import { Trick, TrickCategory, TrickStatus, UserProfile } from '../types';

interface CatalogViewProps {
  tricks: Trick[];
  profile: UserProfile;
  initialCategoryFilter?: TrickCategory | 'all';
  onSelectTrick: (trick: Trick) => void;
  onUpdateTrickStatus: (trickId: string, newStatus: TrickStatus) => void;
}

export type DisciplineGroup = 'all' | 'boat' | 'cable' | 'obstacles';

const ITEMS_PER_PAGE = 24;

export const CatalogView: React.FC<CatalogViewProps> = ({
  tricks,
  profile,
  initialCategoryFilter = 'all',
  onSelectTrick,
  onUpdateTrickStatus,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDiscipline, setSelectedDiscipline] = useState<DisciplineGroup>('all');
  const [selectedCategory, setSelectedCategory] = useState<TrickCategory | 'all'>(initialCategoryFilter);
  const [selectedStatus, setSelectedStatus] = useState<TrickStatus | 'all'>('all');
  const [selectedDifficulty, setSelectedDifficulty] = useState<number | 'all'>('all');
  const [selectedStance, setSelectedStance] = useState<'all' | 'heelside' | 'toeside'>('all');
  const [selectedGrab, setSelectedGrab] = useState<string>('all');
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid');
  const [currentPage, setCurrentPage] = useState(1);

  // Calculate counts for disciplines
  const countBoat = useMemo(() => tricks.filter(t => t.category === 'surface' || t.category === 'kicker' || t.category === 'cable_flat').length, [tricks]);
  const countCable = useMemo(() => tricks.filter(t => t.category === 'surface' || t.category === 'cable_flat' || t.category === 'kicker').length, [tricks]);
  const countObstacles = useMemo(() => tricks.filter(t => t.category === 'obstacles' || t.category === 'kicker').length, [tricks]);

  // Filters logic
  const filteredTricks = useMemo(() => {
    return tricks.filter((t) => {
      // Discipline Group filter
      if (selectedDiscipline === 'boat') {
        if (t.category === 'obstacles') return false;
      } else if (selectedDiscipline === 'cable') {
        if (t.category === 'obstacles') return false;
      } else if (selectedDiscipline === 'obstacles') {
        if (t.category !== 'obstacles' && t.category !== 'kicker') return false;
      }

      // Search
      const query = searchQuery.toLowerCase().trim();
      if (query) {
        const matchRu = t.titleRu.toLowerCase().includes(query);
        const matchEn = t.titleEn.toLowerCase().includes(query);
        const matchSub = t.subcategory.toLowerCase().includes(query);
        if (!matchRu && !matchEn && !matchSub) return false;
      }

      // Category
      if (selectedCategory !== 'all' && t.category !== selectedCategory) return false;

      // Status
      const status = profile.trickStatuses[t.id] || 'not_started';
      if (selectedStatus !== 'all' && status !== selectedStatus) return false;

      // Difficulty
      if (selectedDifficulty !== 'all' && t.difficulty !== selectedDifficulty) return false;

      // Stance
      if (selectedStance !== 'all' && t.stance !== selectedStance) return false;

      // Grab
      if (selectedGrab !== 'all') {
        if (selectedGrab === 'none' && t.grab !== null) return false;
        if (selectedGrab !== 'none' && t.grab !== selectedGrab) return false;
      }

      return true;
    });
  }, [tricks, searchQuery, selectedDiscipline, selectedCategory, selectedStatus, selectedDifficulty, selectedStance, selectedGrab, profile.trickStatuses]);

  // Reset pagination when filters change
  const totalPages = Math.ceil(filteredTricks.length / ITEMS_PER_PAGE) || 1;
  const paginatedTricks = useMemo(() => {
    const start = (currentPage - 1) * ITEMS_PER_PAGE;
    return filteredTricks.slice(start, start + ITEMS_PER_PAGE);
  }, [filteredTricks, currentPage]);

  const handleCategoryChange = (cat: TrickCategory | 'all') => {
    setSelectedCategory(cat);
    setCurrentPage(1);
  };

  const handleStatusChange = (st: TrickStatus | 'all') => {
    setSelectedStatus(st);
    setCurrentPage(1);
  };

  return (
    <div className="space-y-6 text-gray-100 animate-fadeIn pb-20">
      
      {/* HEADER TITLE */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold uppercase italic tracking-tighter text-white flex items-center gap-2">
            <Sparkles className="w-6 h-6 text-[#00F0FF]" />
            Реестр трюков вейкбординга (336 трюков)
          </h1>
          <p className="text-xs sm:text-sm text-gray-400 mt-1">
            Единая база с пошаговыми инструкциями, видео и градацией сложности.
          </p>
        </div>

        {/* View Mode Toggle */}
        <div className="flex items-center gap-1 bg-[#151921] p-1 rounded-xl border border-white/10 self-end md:self-auto">
          <button
            onClick={() => setViewMode('grid')}
            className={`p-2 rounded-lg text-xs font-bold transition-all ${
              viewMode === 'grid' ? 'bg-[#00F0FF] text-[#0B0E14] shadow-[0_0_10px_rgba(0,240,255,0.4)]' : 'text-gray-400 hover:text-white'
            }`}
            title="Сетка карточек"
          >
            <LayoutGrid className="w-4 h-4" />
          </button>
          <button
            onClick={() => setViewMode('table')}
            className={`p-2 rounded-lg text-xs font-bold transition-all ${
              viewMode === 'table' ? 'bg-[#00F0FF] text-[#0B0E14] shadow-[0_0_10px_rgba(0,240,255,0.4)]' : 'text-gray-400 hover:text-white'
            }`}
            title="Таблица / Список"
          >
            <List className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* SEARCH AND MAIN CATEGORY TABS */}
      <div className="space-y-4">

        {/* DISCIPLINE GROUP SELECTOR (Способ катания: За катером, на лебедке, фигуры) */}
        <div className="bg-[#151921] p-3.5 rounded-2xl border border-white/10 space-y-2.5 shadow-lg">
          <div className="flex items-center justify-between gap-2 flex-wrap text-xs">
            <div className="flex items-center gap-2">
              <SlidersHorizontal className="w-4 h-4 text-[#00F0FF]" />
              <span className="font-bold uppercase tracking-wider text-gray-200">
                Группировка по типу катания:
              </span>
            </div>
            <span className="text-[11px] text-gray-400 font-mono">
              {selectedDiscipline === 'all'
                ? 'Сплошной реестр (все 336 трюков)'
                : `Отфильтровано: ${
                    selectedDiscipline === 'boat'
                      ? 'За катером (Волна / Флэт / Вылеты)'
                      : selectedDiscipline === 'cable'
                      ? 'На лебёдке (Флэт / Рэйли / Трамплин)'
                      : 'Фигуры (Джиббинг / Рейлы / Слайдеры / Кикеры)'
                  }`}
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            <button
              onClick={() => {
                setSelectedDiscipline('all');
                setCurrentPage(1);
              }}
              className={`p-3 rounded-xl text-xs font-bold transition-all border flex items-center justify-center gap-2 ${
                selectedDiscipline === 'all'
                  ? 'bg-[#00F0FF] text-[#0B0E14] border-[#00F0FF] shadow-[0_0_15px_rgba(0,240,255,0.4)] scale-[1.01]'
                  : 'bg-[#0B0E14] text-gray-300 border-white/10 hover:border-white/20 hover:text-white'
              }`}
            >
              <Sparkles className="w-4 h-4" />
              <span>Сплошной список (336)</span>
            </button>

            <button
              onClick={() => {
                setSelectedDiscipline('boat');
                setCurrentPage(1);
              }}
              className={`p-3 rounded-xl text-xs font-bold transition-all border flex items-center justify-center gap-2 ${
                selectedDiscipline === 'boat'
                  ? 'bg-[#00F0FF] text-[#0B0E14] border-[#00F0FF] shadow-[0_0_15px_rgba(0,240,255,0.4)] scale-[1.01]'
                  : 'bg-[#0B0E14] text-gray-300 border-white/10 hover:border-white/20 hover:text-white'
              }`}
            >
              <span className="text-base">🚤</span>
              <span>За катером ({countBoat})</span>
            </button>

            <button
              onClick={() => {
                setSelectedDiscipline('cable');
                setCurrentPage(1);
              }}
              className={`p-3 rounded-xl text-xs font-bold transition-all border flex items-center justify-center gap-2 ${
                selectedDiscipline === 'cable'
                  ? 'bg-[#00F0FF] text-[#0B0E14] border-[#00F0FF] shadow-[0_0_15px_rgba(0,240,255,0.4)] scale-[1.01]'
                  : 'bg-[#0B0E14] text-gray-300 border-white/10 hover:border-white/20 hover:text-white'
              }`}
            >
              <span className="text-base">🚠</span>
              <span>На лебёдке ({countCable})</span>
            </button>

            <button
              onClick={() => {
                setSelectedDiscipline('obstacles');
                setCurrentPage(1);
              }}
              className={`p-3 rounded-xl text-xs font-bold transition-all border flex items-center justify-center gap-2 ${
                selectedDiscipline === 'obstacles'
                  ? 'bg-[#00F0FF] text-[#0B0E14] border-[#00F0FF] shadow-[0_0_15px_rgba(0,240,255,0.4)] scale-[1.01]'
                  : 'bg-[#0B0E14] text-gray-300 border-white/10 hover:border-white/20 hover:text-white'
              }`}
            >
              <span className="text-base">🛹</span>
              <span>Фигуры ({countObstacles})</span>
            </button>
          </div>
        </div>

        {/* Search Bar */}
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setCurrentPage(1);
            }}
            placeholder="Поиск трюка на русском или английском (например, Tantrum, Raley, 180, Nose Press)..."
            className="w-full pl-12 pr-4 py-3 bg-[#151921] border border-white/10 focus:border-[#00F0FF] rounded-2xl text-sm text-white placeholder-gray-500 outline-none transition-all shadow-inner"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-bold text-gray-400 hover:text-white"
            >
              Очистить
            </button>
          )}
        </div>

        {/* Category Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none relative">
          {[
            { id: 'all' as const, label: 'Все 336 трюков', icon: BookOpen },
            { id: 'surface' as const, label: 'Surface (64)', icon: Waves },
            { id: 'kicker' as const, label: 'Kicker / Air (96)', icon: Zap },
            { id: 'obstacles' as const, label: 'Obstacles / Rails (96)', icon: Box },
            { id: 'cable_flat' as const, label: 'Cable / Flat (80)', icon: Wind },
          ].map((cat) => {
            const Icon = cat.icon;
            const isActive = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                onClick={() => handleCategoryChange(cat.id)}
                className={`relative px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider whitespace-nowrap transition-colors border flex items-center gap-2 z-10 cursor-pointer ${
                  isActive
                    ? 'text-[#0B0E14] border-transparent font-extrabold'
                    : 'bg-[#151921] text-gray-400 border-white/5 hover:border-white/20 hover:text-white'
                }`}
              >
                {isActive && (
                  <motion.div
                    layoutId="activeCategoryPill"
                    className="absolute inset-0 rounded-xl bg-[#00F0FF] shadow-[0_0_15px_rgba(0,240,255,0.4)] z-[-1]"
                    transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                  />
                )}
                <Icon className="w-3.5 h-3.5 shrink-0" />
                <span>{cat.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* DETAILED FILTERS ROW */}
      <div className="bg-[#151921] p-4 rounded-2xl border border-white/10 flex flex-wrap items-center justify-between gap-4 text-xs font-medium">
        
        {/* Status Filter */}
        <div className="flex items-center gap-1.5 flex-wrap">
          <span className="text-gray-400 font-bold uppercase tracking-wider flex items-center gap-1">
            <Filter className="w-3.5 h-3.5" />
            Статус:
          </span>
          {[
            { id: 'all', label: 'Все' },
            { id: 'not_started', label: 'Не пробовал' },
            { id: 'learning', label: 'Учусь' },
            { id: 'landed', label: 'Сделал' },
            { id: 'mastered', label: 'Освоил' },
          ].map((st) => (
            <button
              key={st.id}
              onClick={() => handleStatusChange(st.id as any)}
              className={`px-2.5 py-1 rounded-lg transition-all font-bold ${
                selectedStatus === st.id
                  ? 'bg-[#00F0FF] text-[#0B0E14]'
                  : 'bg-white/5 text-gray-400 hover:text-white'
              }`}
            >
              {st.label}
            </button>
          ))}
        </div>

        {/* Difficulty Filter */}
        <div className="flex items-center gap-2">
          <span className="text-gray-400 font-bold uppercase tracking-wider">Сложность:</span>
          <select
            value={selectedDifficulty}
            onChange={(e) => {
              setSelectedDifficulty(e.target.value === 'all' ? 'all' : Number(e.target.value));
              setCurrentPage(1);
            }}
            className="bg-[#0B0E14] border border-white/10 rounded-lg px-2.5 py-1 text-white outline-none"
          >
            <option value="all">Любая (1-10)</option>
            {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((d) => (
              <option key={d} value={d}>
                Уровень {d} / 10
              </option>
            ))}
          </select>
        </div>

        {/* Grab Filter */}
        <div className="flex items-center gap-2">
          <span className="text-gray-400 font-bold uppercase tracking-wider">Хват (Grab):</span>
          <select
            value={selectedGrab}
            onChange={(e) => {
              setSelectedGrab(e.target.value);
              setCurrentPage(1);
            }}
            className="bg-[#0B0E14] border border-white/10 rounded-lg px-2.5 py-1 text-white outline-none"
          >
            <option value="all">Все грэбы</option>
            <option value="none">Без грэба</option>
            <option value="Indy">Indy</option>
            <option value="Mute">Mute</option>
            <option value="Melon">Melon</option>
            <option value="Tail">Tail</option>
            <option value="Nose">Nose</option>
            <option value="Stalefish">Stalefish</option>
          </select>
        </div>

        {/* Counter Results */}
        <div className="text-gray-400 font-bold uppercase tracking-wider">
          Найдено: <strong className="text-[#00F0FF] font-mono">{filteredTricks.length}</strong> из 336
        </div>
      </div>

      {/* CATALOG CONTENT (GRID OR TABLE) */}
      {filteredTricks.length === 0 ? (
        <div className="text-center py-16 bg-[#151921] rounded-3xl border border-white/10 space-y-3">
          <SlidersHorizontal className="w-10 h-10 text-gray-600 mx-auto" />
          <h3 className="text-lg font-bold text-white">Трюки не найдены</h3>
          <p className="text-xs text-gray-400">Попробуйте сбросить поисковый запрос или фильтры</p>
        </div>
      ) : viewMode === 'grid' ? (
        /* GRID VIEW */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {paginatedTricks.map((trick, index) => {
            const status = profile.trickStatuses[trick.id] || 'not_started';

            return (
              <motion.div
                key={trick.id}
                initial={{ opacity: 0, y: 26, scale: 0.98 }}
                whileInView={{ opacity: 1, y: 0, scale: 1 }}
                viewport={{ once: true, margin: '-20px' }}
                transition={{
                  duration: 0.38,
                  delay: Math.min((index % 6) * 0.04, 0.22),
                  ease: [0.16, 1, 0.3, 1],
                }}
                className="bg-[#151921] hover:border-[#00F0FF]/50 border border-white/5 rounded-2xl p-4 flex flex-col justify-between transition-all group shadow-xl hover:-translate-y-1 hover:shadow-[0_10px_28px_rgba(0,240,255,0.12)]"
              >
                <div>
                  {/* Top Badges */}
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="text-[10px] font-mono font-bold uppercase px-2 py-0.5 rounded bg-[#0B0E14] text-[#00F0FF] border border-[#00F0FF]/30">
                      Сложность: {trick.difficulty}/10
                    </span>
                    <span className="text-xs font-mono font-bold text-[#BFFF00]">
                      +{trick.points} pts
                    </span>
                  </div>

                  {/* Title & Category */}
                  <h3
                    onClick={() => onSelectTrick(trick)}
                    className="font-bold text-white group-hover:text-[#00F0FF] transition-colors text-base cursor-pointer line-clamp-1"
                  >
                    {trick.titleRu}
                  </h3>
                  <div className="text-[11px] text-gray-500 italic mb-2 line-clamp-1">
                    {trick.titleEn}
                  </div>

                  <p className="text-xs text-gray-400 line-clamp-2 mb-3">
                    {trick.description}
                  </p>

                  {/* Extra tags & Discipline indicators */}
                  <div className="flex items-center gap-1.5 flex-wrap text-[10px] text-gray-400 mb-3">
                    <span className="px-2 py-0.5 rounded bg-[#0B0E14] border border-white/5">
                      {trick.subcategory}
                    </span>
                    {trick.grab && (
                      <span className="px-2 py-0.5 rounded bg-[#00F0FF]/10 text-[#00F0FF] border border-[#00F0FF]/20">
                        {trick.grab}
                      </span>
                    )}
                    
                    {(trick.category === 'surface' || trick.category === 'kicker' || trick.category === 'cable_flat') && (
                      <span className="px-1.5 py-0.5 rounded bg-blue-500/10 text-blue-300 border border-blue-500/20 font-medium" title="Доступен за катером">
                        🚤 Катер
                      </span>
                    )}
                    {(trick.category === 'surface' || trick.category === 'cable_flat' || trick.category === 'kicker') && (
                      <span className="px-1.5 py-0.5 rounded bg-cyan-500/10 text-cyan-300 border border-cyan-500/20 font-medium" title="Доступен на лебедке">
                        🚠 Лебёдка
                      </span>
                    )}
                    {(trick.category === 'obstacles' || trick.category === 'kicker') && (
                      <span className="px-1.5 py-0.5 rounded bg-purple-500/10 text-purple-300 border border-purple-500/20 font-medium" title="Фигуры и кикеры">
                        🛹 Фигуры
                      </span>
                    )}
                  </div>

                  {/* Brief Continuous Instruction Text */}
                  <div className="bg-[#0B0E14] border border-white/10 rounded-xl p-2.5 mb-3 text-[11px] leading-relaxed text-gray-300">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#00F0FF] block mb-1">
                      Инструкция выполнения:
                    </span>
                    <p className="line-clamp-3 text-gray-300 font-normal">
                      {[
                        trick.steps?.approach,
                        trick.steps?.cut,
                        trick.steps?.pop,
                        trick.steps?.air,
                        trick.steps?.landing,
                      ]
                        .filter(Boolean)
                        .join(' ') || trick.description}
                    </p>
                  </div>
                </div>

                {/* Bottom Status Control Bar */}
                <div className="pt-3 border-t border-white/5 space-y-2">
                  
                  {/* Status Buttons */}
                  <div className="grid grid-cols-3 gap-1 text-[10px] font-bold">
                    <button
                      onClick={() => onUpdateTrickStatus(trick.id, 'learning')}
                      className={`py-1.5 rounded-lg transition-all ${
                        status === 'learning'
                          ? 'bg-amber-400 text-[#0B0E14] font-bold'
                          : 'bg-white/5 hover:bg-white/10 text-gray-400'
                      }`}
                    >
                      Учусь
                    </button>

                    <button
                      onClick={() => onUpdateTrickStatus(trick.id, 'landed')}
                      className={`py-1.5 rounded-lg transition-all ${
                        status === 'landed'
                          ? 'bg-[#00F0FF] text-[#0B0E14] font-bold shadow-[0_0_10px_rgba(0,240,255,0.4)]'
                          : 'bg-white/5 hover:bg-white/10 text-gray-400'
                      }`}
                    >
                      Сделал
                    </button>

                    <button
                      onClick={() => onUpdateTrickStatus(trick.id, 'mastered')}
                      className={`py-1.5 rounded-lg transition-all ${
                        status === 'mastered'
                          ? 'bg-[#BFFF00] text-[#0B0E14] font-bold shadow-[0_0_10px_rgba(191,255,0,0.4)]'
                          : 'bg-white/5 hover:bg-white/10 text-gray-400'
                      }`}
                    >
                      Освоил
                    </button>
                  </div>

                  {/* Action Button: Open Trick Details */}
                  <div className="pt-1">
                    <button
                      onClick={() => onSelectTrick(trick)}
                      className="w-full py-2 px-3 rounded-xl bg-[#0B0E14] hover:bg-[#00F0FF]/15 border border-white/10 hover:border-[#00F0FF]/40 text-gray-300 hover:text-[#00F0FF] text-xs font-bold flex items-center justify-center gap-2 transition-all shadow-sm group-hover:border-[#00F0FF]/30 cursor-pointer"
                      title="Подробный разбор техники и этапы выполнения"
                    >
                      <Eye className="w-3.5 h-3.5 text-[#00F0FF]" />
                      <span>Разбор техники трюка</span>
                    </button>
                  </div>

                </div>
              </motion.div>
            );
          })}
        </div>
      ) : (
        /* TABLE VIEW */
        <div className="bg-[#151921] rounded-2xl border border-white/10 overflow-x-auto shadow-2xl">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#0B0E14] text-gray-400 font-bold uppercase tracking-wider border-b border-white/10">
              <tr>
                <th className="p-3">Трюк (RU / EN)</th>
                <th className="p-3">Категория</th>
                <th className="p-3">Сложность</th>
                <th className="p-3">Очки</th>
                <th className="p-3">Краткая инструкция</th>
                <th className="p-3 text-right">Статус выполнения</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {paginatedTricks.map((trick, index) => {
                const status = profile.trickStatuses[trick.id] || 'not_started';
                const briefText = [trick.steps?.approach, trick.steps?.cut, trick.steps?.pop, trick.steps?.air, trick.steps?.landing]
                  .filter(Boolean)
                  .join(' ') || trick.description;

                return (
                  <motion.tr
                    key={trick.id}
                    initial={{ opacity: 0, y: 14 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: '-15px' }}
                    transition={{
                      duration: 0.28,
                      delay: Math.min((index % 8) * 0.025, 0.18),
                      ease: [0.16, 1, 0.3, 1],
                    }}
                    className="hover:bg-white/5 transition-colors"
                  >
                    <td className="p-3">
                      <div
                        onClick={() => onSelectTrick(trick)}
                        className="font-bold text-white hover:text-[#00F0FF] cursor-pointer"
                      >
                        {trick.titleRu}
                      </div>
                      <div className="text-[10px] text-gray-500 italic">
                        {trick.titleEn}
                      </div>
                    </td>
                    <td className="p-3 text-gray-300 font-medium">
                      {CATEGORY_NAMES_RU[trick.category].name}
                    </td>
                    <td className="p-3">
                      <span className="font-mono font-bold text-[#00F0FF]">
                        {trick.difficulty} / 10
                      </span>
                    </td>
                    <td className="p-3">
                      <span className="font-mono font-bold text-[#BFFF00]">
                        +{trick.points} pts
                      </span>
                    </td>
                    <td className="p-3 max-w-sm">
                      <button
                        onClick={() => onSelectTrick(trick)}
                        className="text-left group/btn cursor-pointer"
                        title="Нажмите для открытия подробного разбора и пошаговой инструкции"
                      >
                        <p className="line-clamp-2 text-[11px] text-gray-300 group-hover/btn:text-[#00F0FF] transition-colors leading-tight">
                          {briefText}
                        </p>
                      </button>
                    </td>
                    <td className="p-3 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          onClick={() => onUpdateTrickStatus(trick.id, 'learning')}
                          className={`px-2 py-1 rounded text-[10px] font-bold ${
                            status === 'learning' ? 'bg-amber-400 text-[#0B0E14]' : 'bg-white/5 text-gray-400'
                          }`}
                        >
                          Учусь
                        </button>
                        <button
                          onClick={() => onUpdateTrickStatus(trick.id, 'landed')}
                          className={`px-2 py-1 rounded text-[10px] font-bold ${
                            status === 'landed' ? 'bg-[#00F0FF] text-[#0B0E14]' : 'bg-white/5 text-gray-400'
                          }`}
                        >
                          Сделал
                        </button>
                        <button
                          onClick={() => onUpdateTrickStatus(trick.id, 'mastered')}
                          className={`px-2 py-1 rounded text-[10px] font-bold ${
                            status === 'mastered' ? 'bg-[#BFFF00] text-[#0B0E14]' : 'bg-white/5 text-gray-400'
                          }`}
                        >
                          Освоил
                        </button>
                      </div>
                    </td>
                  </motion.tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* PAGINATION BAR */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between bg-slate-900/80 p-4 rounded-2xl border border-slate-800">
          <div className="text-xs text-slate-400 font-medium">
            Страница <strong className="text-white">{currentPage}</strong> из {totalPages}
          </div>

          <div className="flex items-center gap-2">
            <button
              disabled={currentPage === 1}
              onClick={() => {
                setCurrentPage(currentPage - 1);
                window.scrollTo({ top: 120, behavior: 'smooth' });
              }}
              className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-white transition-all cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            <button
              disabled={currentPage === totalPages}
              onClick={() => {
                setCurrentPage(currentPage + 1);
                window.scrollTo({ top: 120, behavior: 'smooth' });
              }}
              className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-white transition-all cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

    </div>
  );
};
