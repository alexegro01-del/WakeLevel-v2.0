import { Trick } from '../types';

/**
 * YouTube video embed & direct link mapping for popular wakeboarding tricks
 */
const POPULAR_TRICK_VIDEOS: Record<string, { embedId: string; watchUrl: string }> = {
  // Surface
  'Ollie': {
    embedId: 'v1wB8sM0LwU',
    watchUrl: 'https://www.youtube.com/watch?v=v1wB8sM0LwU',
  },
  'Surface 180': {
    embedId: '5qJ_YI5S6wE',
    watchUrl: 'https://www.youtube.com/watch?v=5qJ_YI5S6wE',
  },
  'Surface 360': {
    embedId: '4y8N2w9C1eM',
    watchUrl: 'https://www.youtube.com/watch?v=4y8N2w9C1eM',
  },
  'Butter Slide': {
    embedId: 'dE_V0S36140',
    watchUrl: 'https://www.youtube.com/watch?v=dE_V0S36140',
  },

  // Kicker & Air
  'Tantrum': {
    embedId: 'e-07vYtL6Xg',
    watchUrl: 'https://www.youtube.com/watch?v=e-07vYtL6Xg',
  },
  'Backroll': {
    embedId: 'G1N4wG1kXU4',
    watchUrl: 'https://www.youtube.com/watch?v=G1N4wG1kXU4',
  },
  'Frontflip': {
    embedId: 'xL1QxV7qIqU',
    watchUrl: 'https://www.youtube.com/watch?v=xL1QxV7qIqU',
  },
  'Scarecrow': {
    embedId: 'xL1QxV7qIqU',
    watchUrl: 'https://www.youtube.com/watch?v=xL1QxV7qIqU',
  },
  'Whirlybird': {
    embedId: 'e-07vYtL6Xg',
    watchUrl: 'https://www.youtube.com/watch?v=e-07vYtL6Xg',
  },
  'Kicker 180': {
    embedId: 'dE_V0S36140',
    watchUrl: 'https://www.youtube.com/watch?v=dE_V0S36140',
  },
  'Kicker 360': {
    embedId: 'dE_V0S36140',
    watchUrl: 'https://www.youtube.com/watch?v=dE_V0S36140',
  },
  'Kicker 540': {
    embedId: 'dE_V0S36140',
    watchUrl: 'https://www.youtube.com/watch?v=dE_V0S36140',
  },

  // Obstacles / Rails
  '50-50 Slide': {
    embedId: '6k3zT8vIq4E',
    watchUrl: 'https://www.youtube.com/watch?v=6k3zT8vIq4E',
  },
  'Boardslide': {
    embedId: '6k3zT8vIq4E',
    watchUrl: 'https://www.youtube.com/watch?v=6k3zT8vIq4E',
  },
  'Lipslide': {
    embedId: '6k3zT8vIq4E',
    watchUrl: 'https://www.youtube.com/watch?v=6k3zT8vIq4E',
  },
  'Nose Press': {
    embedId: '7V2Y3z4x0Lg',
    watchUrl: 'https://www.youtube.com/watch?v=7V2Y3z4x0Lg',
  },
  'Tail Press': {
    embedId: '7V2Y3z4x0Lg',
    watchUrl: 'https://www.youtube.com/watch?v=7V2Y3z4x0Lg',
  },

  // Cable / Flat
  'Air Raley': {
    embedId: '1vRzT42_Ntw',
    watchUrl: 'https://www.youtube.com/watch?v=1vRzT42_Ntw',
  },
  'Krypt': {
    embedId: '1vRzT42_Ntw',
    watchUrl: 'https://www.youtube.com/watch?v=1vRzT42_Ntw',
  },
  'S-Bend': {
    embedId: '1vRzT42_Ntw',
    watchUrl: 'https://www.youtube.com/watch?v=1vRzT42_Ntw',
  },
  'Air To Blind': {
    embedId: '1vRzT42_Ntw',
    watchUrl: 'https://www.youtube.com/watch?v=1vRzT42_Ntw',
  },
  'Roll to Revert': {
    embedId: 'G1N4wG1kXU4',
    watchUrl: 'https://www.youtube.com/watch?v=G1N4wG1kXU4',
  },
};

/**
 * Get YouTube Embed URL for a trick
 */
export function getTrickEmbedUrl(trick: Trick): string {
  // Check matched popular trick key
  for (const [key, val] of Object.entries(POPULAR_TRICK_VIDEOS)) {
    if (trick.titleEn.toLowerCase().includes(key.toLowerCase()) || trick.titleRu.toLowerCase().includes(key.toLowerCase())) {
      return `https://www.youtube.com/embed/${val.embedId}`;
    }
  }
  return trick.videoUrl || 'https://www.youtube.com/embed/5qJ_YI5S6wE';
}

/**
 * Get Direct YouTube Watch / Tutorial Search URL
 */
export function getTrickWatchUrl(trick: Trick): string {
  for (const [key, val] of Object.entries(POPULAR_TRICK_VIDEOS)) {
    if (trick.titleEn.toLowerCase().includes(key.toLowerCase()) || trick.titleRu.toLowerCase().includes(key.toLowerCase())) {
      return val.watchUrl;
    }
  }
  // Generate direct search query on YouTube
  const cleanTitle = trick.titleEn.replace(/[^a-zA-Z0-9 ]/g, '');
  return `https://www.youtube.com/results?search_query=wakeboard+${encodeURIComponent(cleanTitle)}+tutorial`;
}
