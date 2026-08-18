/**
 * WakeLevel Application Types
 */

export type TrickCategory = 'surface' | 'kicker' | 'obstacles' | 'cable_flat';

export type TrickStatus = 'not_started' | 'learning' | 'landed' | 'mastered';

export type DifficultyGrade = 'beginner' | 'amateur' | 'advanced' | 'pro' | 'master';

export interface TrickStepBreakdown {
  approach: string;   // Заезд и подход к фигуре/волне
  cut: string;        // Зарезка и работа с фалом
  pop: string;        // Толчок и момент отрыва
  air: string;        // Полет, вращение и хват (грэб)
  landing: string;    // Приводнение и амортизация
}

export interface Trick {
  id: string;
  titleRu: string;
  titleEn: string;
  category: TrickCategory;
  subcategory: string;
  difficulty: number; // 1 to 10
  points: number; // Base difficulty weight
  stance: 'heelside' | 'toeside' | 'both';
  grab: string | null; // e.g. 'Indy', 'Mute', 'Melon', 'Nose', 'Tail', 'Crail', 'Stalefish'
  prerequisites: string[]; // IDs of required base tricks
  description: string;
  steps: TrickStepBreakdown;
  commonMistakes: string[];
  safetyTips: string[];
  videoUrl: string; // YouTube video ID or Embed URL
}

export interface TrainingSession {
  id: string;
  date: string; // YYYY-MM-DD
  parkName: string;
  durationMinutes: number;
  landedTrickIds: string[];
  notes: string;
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  avatar: string;
  stance: 'regular' | 'goofy';
  cablePark: string;
  trickStatuses: Record<string, TrickStatus>;
  customNotes: Record<string, string>;
  sessionLogs: TrainingSession[];
  createdAt: string;
}

export interface GradingResult {
  grade: DifficultyGrade;
  gradeNameRu: string;
  gradeBadgeColor: string;
  score: number;
  maxPossibleScore: number;
  landedCount: number;
  masteredCount: number;
  learningCount: number;
  totalCount: number;
  nextGradeNameRu: string | null;
  nextGradeThreshold: number | null;
  pointsToNextGrade: number;
  progressToNextPercent: number;
  categoryStats: Record<TrickCategory, {
    total: number;
    landed: number;
    mastered: number;
    score: number;
    maxScore: number;
  }>;
}

export interface RecommendedTrick {
  trick: Trick;
  reasonRu: string;
  scoreImpact: number;
}

export type NewsRegion = 'all' | 'russia' | 'world';
export type NewsCategory = 'all' | 'competition' | 'riders' | 'gear' | 'parks';

export interface NewsVerification {
  isVerified: boolean;
  status: 'official_source' | 'federation_approved' | 'verified_media';
  statusText: string; // e.g. "Верифицировано IWWF / ФВСВ"
  verifiedBy: string; // e.g. "IWWF Official Registry & WakeLevel Fact-Check"
  factCheckedAt: string;
  sourceUrl: string;
  sourceName: string;
  sourceDomain: string;
  trustScore: number; // e.g. 98 or 100
  evidenceSummary: string;
  officialProtocolUrl?: string;
}

export interface WakeNewsItem {
  id: string;
  title: string;
  subtitle: string;
  region: 'russia' | 'world';
  category: 'competition' | 'riders' | 'gear' | 'parks';
  date: string;
  publishedAt: string; // ISO date string for sorting
  location: string;
  imageUrl: string;
  inlineImages?: string[];
  badge: string;
  isLive?: boolean;
  isHot?: boolean;
  summary: string;
  fullContent: string;
  highlights?: string[];
  results?: {
    rank: number;
    rider: string;
    score: string;
    country: string;
    flag?: string;
  }[];
  eventDates?: string;
  tags: string[];
  likesCount: number;
  firesCount: number;
  sourceUrl: string;
  sourceName: string;
  sourceDomain?: string;
  verification: NewsVerification;
  isAiGenerated?: boolean;
  groundingSources?: { title: string; url: string }[];
  searchQuery?: string;
}

