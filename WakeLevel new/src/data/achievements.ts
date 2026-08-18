import { GradingResult, Trick, UserProfile } from '../types';

export type AchievementCategory = 'tricks' | 'grades' | 'categories' | 'journal' | 'special';

export interface Achievement {
  id: string;
  titleRu: string;
  descriptionRu: string;
  iconName: string;
  category: AchievementCategory;
  badgeColor: string; // e.g. '#00F0FF', '#BFFF00', '#FF007A', '#FFB800', '#9D00FF'
  maxProgress: number;
  getProgress: (profile: UserProfile, grading: GradingResult, tricks: Trick[]) => { progress: number; unlocked: boolean };
}

export const CATEGORY_LABELS_RU: Record<AchievementCategory, string> = {
  tricks: 'Трюки и количество',
  grades: 'Грейды и очки',
  categories: 'Категории катания',
  journal: 'Дневник и споты',
  special: 'Сложность и стиль',
};

export const ALL_ACHIEVEMENTS: Achievement[] = [
  // 1. TRICKS & QUANTITY
  {
    id: 'first_land',
    titleRu: 'Первый зачет',
    descriptionRu: 'Приводните свой самый первый вейкбордический трюк',
    iconName: 'Sparkles',
    category: 'tricks',
    badgeColor: '#00F0FF',
    maxProgress: 1,
    getProgress: (profile, grading) => {
      const count = grading.landedCount + grading.masteredCount;
      return { progress: Math.min(count, 1), unlocked: count >= 1 };
    },
  },
  {
    id: 'tricks_10',
    titleRu: 'Первая десятка',
    descriptionRu: 'Приводните или освойте 10 различных трюков',
    iconName: 'Target',
    category: 'tricks',
    badgeColor: '#00F0FF',
    maxProgress: 10,
    getProgress: (profile, grading) => {
      const count = grading.landedCount + grading.masteredCount;
      return { progress: Math.min(count, 10), unlocked: count >= 10 };
    },
  },
  {
    id: 'tricks_25',
    titleRu: 'Четверть пути',
    descriptionRu: 'Приводните или освойте 25 трюков из каталога',
    iconName: 'Award',
    category: 'tricks',
    badgeColor: '#BFFF00',
    maxProgress: 25,
    getProgress: (profile, grading) => {
      const count = grading.landedCount + grading.masteredCount;
      return { progress: Math.min(count, 25), unlocked: count >= 25 };
    },
  },
  {
    id: 'tricks_50',
    titleRu: 'Полусотни фристайла',
    descriptionRu: 'Освойте 50 элементов из каталога WakeLevel',
    iconName: 'Trophy',
    category: 'tricks',
    badgeColor: '#FFB800',
    maxProgress: 50,
    getProgress: (profile, grading) => {
      const count = grading.landedCount + grading.masteredCount;
      return { progress: Math.min(count, 50), unlocked: count >= 50 };
    },
  },
  {
    id: 'tricks_100',
    titleRu: 'Вейкборд-Мастер 100',
    descriptionRu: 'Приводните или освойте 100+ трюков из базы',
    iconName: 'Crown',
    category: 'tricks',
    badgeColor: '#FF007A',
    maxProgress: 100,
    getProgress: (profile, grading) => {
      const count = grading.landedCount + grading.masteredCount;
      return { progress: Math.min(count, 100), unlocked: count >= 100 };
    },
  },
  {
    id: 'mastered_10',
    titleRu: 'Железобетонная база',
    descriptionRu: 'Переведите 10 трюков в статус "Mastered" (уверенное исполнение)',
    iconName: 'ShieldCheck',
    category: 'tricks',
    badgeColor: '#BFFF00',
    maxProgress: 10,
    getProgress: (profile, grading) => {
      return { progress: Math.min(grading.masteredCount, 10), unlocked: grading.masteredCount >= 10 };
    },
  },

  // 2. GRADES & POINTS
  {
    id: 'grade_amateur',
    titleRu: 'Стиль Любителя',
    descriptionRu: 'Достигните грейда "Любитель (Amateur)" (наберите 400+ очков)',
    iconName: 'Zap',
    category: 'grades',
    badgeColor: '#00F0FF',
    maxProgress: 400,
    getProgress: (profile, grading) => {
      return { progress: Math.min(grading.score, 400), unlocked: grading.score >= 400 };
    },
  },
  {
    id: 'grade_advanced',
    titleRu: 'Продвинутый райдер',
    descriptionRu: 'Достигните грейда "Продвинутый (Advanced)" (наберите 1200+ очков)',
    iconName: 'Flame',
    category: 'grades',
    badgeColor: '#9D00FF',
    maxProgress: 1200,
    getProgress: (profile, grading) => {
      return { progress: Math.min(grading.score, 1200), unlocked: grading.score >= 1200 };
    },
  },
  {
    id: 'grade_pro',
    titleRu: 'PRO-Лига',
    descriptionRu: 'Достигните грейда "PRO Rider" (наберите 2500+ очков)',
    iconName: 'Trophy',
    category: 'grades',
    badgeColor: '#FFB800',
    maxProgress: 2500,
    getProgress: (profile, grading) => {
      return { progress: Math.min(grading.score, 2500), unlocked: grading.score >= 2500 };
    },
  },
  {
    id: 'grade_master',
    titleRu: 'Легенда кабеля',
    descriptionRu: 'Достигните высшего грейда "Master / Legend" (наберите 4000+ очков)',
    iconName: 'Crown',
    category: 'grades',
    badgeColor: '#FF007A',
    maxProgress: 4000,
    getProgress: (profile, grading) => {
      return { progress: Math.min(grading.score, 4000), unlocked: grading.score >= 4000 };
    },
  },

  // 3. CATEGORIES
  {
    id: 'surface_king',
    titleRu: 'Повелитель глади',
    descriptionRu: 'Приводните 10 трюков в категории Surface (повороты и вращения на воде)',
    iconName: 'Waves',
    category: 'categories',
    badgeColor: '#00F0FF',
    maxProgress: 10,
    getProgress: (profile, grading) => {
      const stats = grading.categoryStats['surface'];
      const count = stats ? stats.landed + stats.mastered : 0;
      return { progress: Math.min(count, 10), unlocked: count >= 10 };
    },
  },
  {
    id: 'kicker_master',
    titleRu: 'Король Кикеров',
    descriptionRu: 'Приводните 10 трюков с трамплина (Kicker Air)',
    iconName: 'Zap',
    category: 'categories',
    badgeColor: '#BFFF00',
    maxProgress: 10,
    getProgress: (profile, grading) => {
      const stats = grading.categoryStats['kicker'];
      const count = stats ? stats.landed + stats.mastered : 0;
      return { progress: Math.min(count, 10), unlocked: count >= 10 };
    },
  },
  {
    id: 'obstacle_hero',
    titleRu: 'Слайдер-Мастер',
    descriptionRu: 'Приводните 10 проездов и трюков на фигурах (Obstacles)',
    iconName: 'Box',
    category: 'categories',
    badgeColor: '#FFB800',
    maxProgress: 10,
    getProgress: (profile, grading) => {
      const stats = grading.categoryStats['obstacles'];
      const count = stats ? stats.landed + stats.mastered : 0;
      return { progress: Math.min(count, 10), unlocked: count >= 10 };
    },
  },
  {
    id: 'cable_flat_ninja',
    titleRu: 'Рэлей-Ниндзя',
    descriptionRu: 'Приводните 5 трюков с водных зарезок (Cable Flat / Inverts)',
    iconName: 'Wind',
    category: 'categories',
    badgeColor: '#9D00FF',
    maxProgress: 5,
    getProgress: (profile, grading) => {
      const stats = grading.categoryStats['cable_flat'];
      const count = stats ? stats.landed + stats.mastered : 0;
      return { progress: Math.min(count, 5), unlocked: count >= 5 };
    },
  },
  {
    id: 'all_rounder',
    titleRu: 'Универсальный райдер',
    descriptionRu: 'Приводните хотя бы по 3 трюка в КАЖДОЙ из 4 категорий',
    iconName: 'Compass',
    category: 'categories',
    badgeColor: '#00F0FF',
    maxProgress: 4,
    getProgress: (profile, grading) => {
      let count = 0;
      const cats: Array<keyof typeof grading.categoryStats> = ['surface', 'kicker', 'obstacles', 'cable_flat'];
      cats.forEach((c) => {
        const stats = grading.categoryStats[c];
        if (stats && (stats.landed + stats.mastered >= 3)) {
          count++;
        }
      });
      return { progress: count, unlocked: count >= 4 };
    },
  },

  // 4. SPECIAL & STYLE
  {
    id: 'high_difficulty',
    titleRu: 'Экстремал 7+',
    descriptionRu: 'Приводните хотя бы один трюк высокой сложности (7/10 и выше)',
    iconName: 'Flame',
    category: 'special',
    badgeColor: '#FF007A',
    maxProgress: 1,
    getProgress: (profile, grading, tricks) => {
      const landedIds = Object.entries(profile.trickStatuses)
        .filter(([_, status]) => status === 'landed' || status === 'mastered')
        .map(([id]) => id);
      
      const hasHighDiff = tricks.some((t) => landedIds.includes(t.id) && t.difficulty >= 7);
      return { progress: hasHighDiff ? 1 : 0, unlocked: hasHighDiff };
    },
  },
  {
    id: 'grab_master',
    titleRu: 'Грэб-Коллекционер',
    descriptionRu: 'Выполните трюки с 5 различными видами грэбов (Indy, Mute, Melon и т.д.)',
    iconName: 'Star',
    category: 'special',
    badgeColor: '#BFFF00',
    maxProgress: 5,
    getProgress: (profile, grading, tricks) => {
      const landedIds = Object.entries(profile.trickStatuses)
        .filter(([_, status]) => status === 'landed' || status === 'mastered')
        .map(([id]) => id);

      const uniqueGrabs = new Set<string>();
      tricks.forEach((t) => {
        if (landedIds.includes(t.id) && t.grab) {
          uniqueGrabs.add(t.grab.toLowerCase());
        }
      });

      const count = uniqueGrabs.size;
      return { progress: Math.min(count, 5), unlocked: count >= 5 };
    },
  },

  // 5. JOURNAL & ACTIVITY
  {
    id: 'first_journal_entry',
    titleRu: 'Дневник открыт',
    descriptionRu: 'Запишите свою первую тренировочную сессию в журнал',
    iconName: 'Calendar',
    category: 'journal',
    badgeColor: '#00F0FF',
    maxProgress: 1,
    getProgress: (profile) => {
      const count = profile.sessionLogs ? profile.sessionLogs.length : 0;
      return { progress: Math.min(count, 1), unlocked: count >= 1 };
    },
  },
  {
    id: 'journal_5_sessions',
    titleRu: 'Регулярный райдер',
    descriptionRu: 'Запишите 5 тренировочных каталкок в журнал сессий',
    iconName: 'Activity',
    category: 'journal',
    badgeColor: '#BFFF00',
    maxProgress: 5,
    getProgress: (profile) => {
      const count = profile.sessionLogs ? profile.sessionLogs.length : 0;
      return { progress: Math.min(count, 5), unlocked: count >= 5 };
    },
  },
  {
    id: 'spot_explorer',
    titleRu: 'Исследователь спотов',
    descriptionRu: 'Посетите и зафиксируйте каталку в 3 разных вейк-парках',
    iconName: 'MapPin',
    category: 'journal',
    badgeColor: '#FFB800',
    maxProgress: 3,
    getProgress: (profile) => {
      const parks = new Set(profile.sessionLogs?.map((s) => s.parkName.trim().toLowerCase()) || []);
      const count = parks.size;
      return { progress: Math.min(count, 3), unlocked: count >= 3 };
    },
  },
];

/**
 * Calculates current achievement statuses for a profile
 */
export function getAchievementsStatus(
  profile: UserProfile,
  grading: GradingResult,
  tricks: Trick[]
) {
  const list = ALL_ACHIEVEMENTS.map((ach) => {
    const { progress, unlocked } = ach.getProgress(profile, grading, tricks);
    return {
      achievement: ach,
      progress,
      unlocked,
      percent: Math.min(100, Math.round((progress / ach.maxProgress) * 100)),
    };
  });

  const unlockedCount = list.filter((item) => item.unlocked).length;
  const totalCount = list.length;
  const totalPercent = Math.round((unlockedCount / totalCount) * 100);

  return {
    list,
    unlockedCount,
    totalCount,
    totalPercent,
  };
}
