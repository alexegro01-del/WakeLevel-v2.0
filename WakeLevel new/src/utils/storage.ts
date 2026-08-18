import { ALL_336_TRICKS } from '../data/tricksDataset';
import { TrainingSession, TrickStatus, UserProfile } from '../types';

const STORAGE_KEY = 'wakelevel_user_profile_v1';

export const INITIAL_USER_PROFILE: UserProfile = {
  id: 'rider-demo-01',
  name: 'Алексей "Rider" Громов',
  email: 'alex.rider@wakelevel.ru',
  avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=250',
  stance: 'regular',
  cablePark: 'Строгино Wake Park, Москва',
  trickStatuses: {
    'surface-1': 'mastered',   // Ollie
    'surface-2': 'mastered',   // Surface 180 HS
    'surface-3': 'landed',     // Surface 180 TS
    'surface-4': 'landed',     // Surface 360 HS
    'surface-5': 'learning',   // Butter Slide Nose
    'kicker-1': 'landed',      // Kicker 180 HS
    'kicker-2': 'landed',      // Kicker 180 TS
    'kicker-3': 'learning',    // Kicker 360 HS
    'kicker-9': 'landed',      // Tantrum
    'kicker-10': 'learning',   // Backroll HS
    'obstacles-1': 'mastered', // 50-50 Slide
    'obstacles-2': 'landed',   // Boardslide FS
    'obstacles-3': 'learning', // Nose Press
    'cable_flat-1': 'learning',// Air Raley
  },
  customNotes: {
    'kicker-9': 'Тантрум зашел с первого заезда на трамплин! Главное - держать глаза на фале и не бросать взгляд вниз.',
    'obstacles-1': '50-50 держу стабильно по 10 метров.',
  },
  sessionLogs: [
    {
      id: 'session-101',
      date: '2026-08-05',
      parkName: 'Строгино Wake Park',
      durationMinutes: 90,
      landedTrickIds: ['surface-1', 'surface-2', 'kicker-1', 'obstacles-1'],
      notes: 'Отличная каталка! Поставил первый Tantrum с кикера.',
    },
    {
      id: 'session-102',
      date: '2026-08-08',
      parkName: 'Клуб Румянцево',
      durationMinutes: 60,
      landedTrickIds: ['surface-4', 'kicker-9'],
      notes: 'Отрабатывал стабильность приземления на Тантруме.',
    },
  ],
  createdAt: new Date().toISOString(),
};

export function getStorageKey(userId?: string | null): string {
  if (userId) {
    return `wakelevel_user_profile_${userId}`;
  }
  return STORAGE_KEY;
}

export function loadUserProfile(userId?: string | null): UserProfile {
  try {
    const key = getStorageKey(userId);
    const raw = localStorage.getItem(key);
    if (!raw) {
      const fallbackRaw = localStorage.getItem(STORAGE_KEY);
      if (fallbackRaw) {
        const parsed = JSON.parse(fallbackRaw);
        return { ...INITIAL_USER_PROFILE, ...parsed };
      }
      return INITIAL_USER_PROFILE;
    }
    const parsed = JSON.parse(raw);
    return { ...INITIAL_USER_PROFILE, ...parsed };
  } catch (err) {
    console.error('Failed to load user profile from localStorage', err);
    return INITIAL_USER_PROFILE;
  }
}

export function saveUserProfile(profile: UserProfile, userId?: string | null): void {
  try {
    const targetKey = getStorageKey(userId || profile.id);
    localStorage.setItem(targetKey, JSON.stringify(profile));
    localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
  } catch (err) {
    console.error('Failed to save user profile', err);
  }
}

export function resetUserProfileToDefault(): UserProfile {
  localStorage.removeItem(STORAGE_KEY);
  return INITIAL_USER_PROFILE;
}
