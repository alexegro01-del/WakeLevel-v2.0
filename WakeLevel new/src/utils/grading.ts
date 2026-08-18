/**
 * WakeLevel Grading & Score Calculation Engine
 */

import { DifficultyGrade, GradingResult, RecommendedTrick, Trick, TrickCategory, TrickStatus } from '../types';

export const GRADE_THRESHOLDS = [
  {
    grade: 'beginner' as DifficultyGrade,
    nameRu: 'Новичок (Beginner)',
    minPoints: 0,
    maxPoints: 50,
    color: 'from-slate-500 to-emerald-500',
    badgeColor: 'bg-slate-800 text-emerald-400 border-emerald-500/30',
    description: 'Базовое катание, развороты на воде, Ollie, 180.',
  },
  {
    grade: 'amateur' as DifficultyGrade,
    nameRu: 'Любитель (Amateur)',
    minPoints: 51,
    maxPoints: 200,
    color: 'from-blue-500 to-cyan-400',
    badgeColor: 'bg-blue-950 text-cyan-400 border-cyan-500/40',
    description: 'Простые фигуры, базовые прыжки с трамплина, 180/360.',
  },
  {
    grade: 'advanced' as DifficultyGrade,
    nameRu: 'Продвинутый (Advanced)',
    minPoints: 201,
    maxPoints: 500,
    color: 'from-indigo-500 to-purple-500',
    badgeColor: 'bg-purple-950 text-purple-300 border-purple-500/40',
    description: 'Первые инверты, Raley, техничные прессы на фигурах.',
  },
  {
    grade: 'pro' as DifficultyGrade,
    nameRu: 'Про-райдер (Pro-Rider)',
    minPoints: 501,
    maxPoints: 1000,
    color: 'from-amber-500 to-rose-500',
    badgeColor: 'bg-amber-950 text-amber-300 border-amber-500/40',
    description: 'Сложная акробатика, блайнд-приводнения, трансферы.',
  },
  {
    grade: 'master' as DifficultyGrade,
    nameRu: 'Мастер / Легенда (Pro Master)',
    minPoints: 1001,
    maxPoints: 10000,
    color: 'from-yellow-400 via-amber-300 to-orange-500',
    badgeColor: 'bg-amber-900/80 text-yellow-300 border-yellow-400/60 shadow-lg shadow-yellow-500/20',
    description: 'Профессиональный уровень, сложные комбинации 540+ и сальто.',
  },
];

/**
 * Рассчитывает общие очки WakeLevel, грейд (уровень) и детальную статистику
 */
export function calculateWakeLevelScore(
  tricks: Trick[],
  trickStatuses: Record<string, TrickStatus>
): GradingResult {
  let totalScore = 0;
  let maxPossibleScore = 0;
  let landedCount = 0;
  let masteredCount = 0;
  let learningCount = 0;

  const categoryStats: Record<TrickCategory, {
    total: number;
    landed: number;
    mastered: number;
    score: number;
    maxScore: number;
  }> = {
    surface: { total: 0, landed: 0, mastered: 0, score: 0, maxScore: 0 },
    kicker: { total: 0, landed: 0, mastered: 0, score: 0, maxScore: 0 },
    obstacles: { total: 0, landed: 0, mastered: 0, score: 0, maxScore: 0 },
    cable_flat: { total: 0, landed: 0, mastered: 0, score: 0, maxScore: 0 },
  };

  tricks.forEach((trick) => {
    const status = trickStatuses[trick.id] || 'not_started';
    const basePoints = trick.points;
    const maxTrickScore = basePoints * 1.5;

    maxPossibleScore += maxTrickScore;

    if (categoryStats[trick.category]) {
      categoryStats[trick.category].total += 1;
      categoryStats[trick.category].maxScore += maxTrickScore;
    }

    let earnedPoints = 0;
    if (status === 'landed') {
      earnedPoints = basePoints;
      landedCount += 1;
      if (categoryStats[trick.category]) categoryStats[trick.category].landed += 1;
    } else if (status === 'mastered') {
      earnedPoints = Math.round(basePoints * 1.5);
      masteredCount += 1;
      if (categoryStats[trick.category]) categoryStats[trick.category].mastered += 1;
    } else if (status === 'learning') {
      learningCount += 1;
    }

    totalScore += earnedPoints;
    if (categoryStats[trick.category]) {
      categoryStats[trick.category].score += earnedPoints;
    }
  });

  // Определение текущего грейда
  let currentGradeIndex = 0;
  for (let i = GRADE_THRESHOLDS.length - 1; i >= 0; i--) {
    if (totalScore >= GRADE_THRESHOLDS[i].minPoints) {
      currentGradeIndex = i;
      break;
    }
  }

  const currentGradeInfo = GRADE_THRESHOLDS[currentGradeIndex];
  const nextGradeInfo = GRADE_THRESHOLDS[currentGradeIndex + 1] || null;

  let pointsToNextGrade = 0;
  let progressToNextPercent = 100;

  if (nextGradeInfo) {
    pointsToNextGrade = nextGradeInfo.minPoints - totalScore;
    const currentMin = currentGradeInfo.minPoints;
    const range = nextGradeInfo.minPoints - currentMin;
    const progressInCurrentTier = totalScore - currentMin;
    progressToNextPercent = Math.min(100, Math.max(0, Math.round((progressInCurrentTier / range) * 100)));
  }

  return {
    grade: currentGradeInfo.grade,
    gradeNameRu: currentGradeInfo.nameRu,
    gradeBadgeColor: currentGradeInfo.badgeColor,
    score: totalScore,
    maxPossibleScore,
    landedCount,
    masteredCount,
    learningCount,
    totalCount: tricks.length,
    nextGradeNameRu: nextGradeInfo ? nextGradeInfo.nameRu : null,
    nextGradeThreshold: nextGradeInfo ? nextGradeInfo.minPoints : null,
    pointsToNextGrade,
    progressToNextPercent,
    categoryStats,
  };
}

/**
 * Генерирует 3 персональные рекомендации трюков для поднятия WakeLevel
 */
export function getRecommendedTricks(
  tricks: Trick[],
  trickStatuses: Record<string, TrickStatus>,
  count: number = 3
): RecommendedTrick[] {
  const unlanded = tricks.filter((t) => {
    const st = trickStatuses[t.id] || 'not_started';
    return st === 'not_started' || st === 'learning';
  });

  // Проверяем, выполнил ли пользователь пререквизиты трюка
  const candidates = unlanded.map((t) => {
    const isLearning = trickStatuses[t.id] === 'learning';
    let prereqsMet = true;

    if (t.prerequisites && t.prerequisites.length > 0) {
      prereqsMet = t.prerequisites.every((reqId) => {
        const reqSt = trickStatuses[reqId];
        return reqSt === 'landed' || reqSt === 'mastered';
      });
    }

    // Рассчитываем ценность для изучения (подходящая сложность + выполненные пререквизиты)
    let scoreImpact = Math.round(t.points * 1.5); // Если освоит уверенно
    let priority = (prereqsMet ? 100 : 20) + (isLearning ? 50 : 0) + (10 - t.difficulty);

    let reasonRu = 'Отличный следующий шаг в вашей категории';
    if (isLearning) {
      reasonRu = 'Вы уже изучаете этот трюк. Зафиксируйте приводнение!';
    } else if (prereqsMet && t.prerequisites.length > 0) {
      reasonRu = 'Все базовые трюки освоены! Готовы переходить к следующему уровню.';
    } else if (t.difficulty <= 3) {
      reasonRu = 'Базовый элемент с высоким приростом очков для быстрого грейда.';
    }

    return {
      trick: t,
      reasonRu,
      scoreImpact,
      priority,
    };
  });

  candidates.sort((a, b) => b.priority - a.priority);

  return candidates.slice(0, count).map(({ trick, reasonRu, scoreImpact }) => ({
    trick,
    reasonRu,
    scoreImpact,
  }));
}
