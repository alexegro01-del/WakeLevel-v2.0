import { Trick, TrickStepBreakdown } from '../types';
import { getApiBaseUrl } from './aiService';

export interface TrickStepVisualData {
  phase: number;
  titleRu: string;
  titleEn: string;
  cue: string;
  description: string;
  prompt: string;
  imageUrl?: string;
  isAiGenerated?: boolean;
}

const STORAGE_CACHE_KEY = 'wakelevel_trick_step_images_v2';

/**
 * Generate sport SVG graphic diagram as an instant visual illustration
 */
export function generateSportDiagramSvg(
  trickTitle: string,
  phaseIndex: number,
  phaseName: string,
  cue: string,
  category: string
): string {
  const colors = [
    { bg1: '#091B29', bg2: '#002B49', accent: '#00F0FF', line: '#00F0FF' }, // 1. Approach
    { bg1: '#0A2533', bg2: '#003A5C', accent: '#00D8F6', line: '#38BDF8' }, // 2. Cut
    { bg1: '#1C2B10', bg2: '#284511', accent: '#BFFF00', line: '#A3E635' }, // 3. Pop
    { bg1: '#1A102F', bg2: '#2D1654', accent: '#D946EF', line: '#C084FC' }, // 4. Air
    { bg1: '#0B2421', bg2: '#0F3F38', accent: '#2DD4BF', line: '#34D399' }, // 5. Landing
  ];

  const palette = colors[(phaseIndex - 1) % colors.length] || colors[0];

  // Specific dynamic wakeboarder poses for 5 phases
  let poseElements = '';
  if (phaseIndex === 1) {
    // Approach: Wakeboarder cruising low stance, line angled
    poseElements = `
      <!-- Cable / Rope -->
      <line x1="80" y1="210" x2="680" y2="70" stroke="${palette.accent}" stroke-width="3" stroke-dasharray="6,4" opacity="0.85"/>
      <!-- Wake spray -->
      <path d="M 200 240 Q 240 220 290 250 Q 330 215 380 255" fill="none" stroke="${palette.accent}" stroke-width="4" opacity="0.6"/>
      <!-- Board -->
      <ellipse cx="260" cy="235" rx="75" ry="12" fill="#151921" stroke="${palette.accent}" stroke-width="4" transform="rotate(-6 260 235)"/>
      <!-- Rider Legs & Body -->
      <path d="M 235 230 L 245 190 L 260 160 L 260 115" fill="none" stroke="#FFFFFF" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M 285 230 L 275 190 L 260 160" fill="none" stroke="#FFFFFF" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>
      <!-- Rider Arms holding handle -->
      <path d="M 260 135 L 295 145 L 340 150" fill="none" stroke="${palette.accent}" stroke-width="6" stroke-linecap="round"/>
      <!-- Head / Helmet -->
      <circle cx="260" cy="98" r="14" fill="${palette.accent}"/>
      <!-- Lifevest -->
      <rect x="250" y="118" width="22" height="34" rx="6" fill="${palette.accent}" opacity="0.85"/>
    `;
  } else if (phaseIndex === 2) {
    // Progressive Cut: Aggressive 45 degree lean, huge rooster tail spray
    poseElements = `
      <!-- Cable / Rope Taut -->
      <line x1="90" y1="205" x2="680" y2="55" stroke="${palette.accent}" stroke-width="4" opacity="0.95"/>
      <!-- Giant Rooster Tail Water Spray -->
      <path d="M 170 260 C 140 180 180 140 240 120 C 190 170 210 220 260 255" fill="${palette.accent}" opacity="0.35"/>
      <path d="M 190 260 C 170 200 200 160 250 140" fill="none" stroke="${palette.accent}" stroke-width="4" opacity="0.8"/>
      <!-- Angled Board on Edge -->
      <ellipse cx="280" cy="245" rx="78" ry="10" fill="#151921" stroke="${palette.accent}" stroke-width="4" transform="rotate(-34 280 245)"/>
      <!-- Deep Carving Body (45 deg) -->
      <path d="M 245 230 L 275 185 L 310 155 L 345 125" fill="none" stroke="#FFFFFF" stroke-width="8" stroke-linecap="round"/>
      <path d="M 295 210 L 305 180 L 310 155" fill="none" stroke="#FFFFFF" stroke-width="8" stroke-linecap="round"/>
      <!-- Handle tight at lead hip -->
      <path d="M 335 140 L 330 165 L 315 160" fill="none" stroke="${palette.accent}" stroke-width="6" stroke-linecap="round"/>
      <!-- Head / Helmet looking through turn -->
      <circle cx="355" cy="110" r="14" fill="${palette.accent}"/>
      <rect x="325" y="125" width="28" height="30" rx="6" fill="${palette.accent}" opacity="0.85" transform="rotate(-30 335 140)"/>
    `;
  } else if (phaseIndex === 3) {
    // Pop / Explosion: Rider extending upward off kicker/wake
    poseElements = `
      <!-- Kicker / Wake crest profile -->
      <path d="M 120 260 L 270 210 L 300 260" fill="none" stroke="#334155" stroke-width="5"/>
      <path d="M 140 260 L 270 210 L 270 260 Z" fill="${palette.accent}" opacity="0.12"/>
      <!-- Pop Energy Wave -->
      <path d="M 270 210 Q 300 190 340 180" fill="none" stroke="${palette.accent}" stroke-width="4" stroke-dasharray="4,4"/>
      <!-- Board leaving water -->
      <ellipse cx="320" cy="175" rx="75" ry="11" fill="#151921" stroke="${palette.accent}" stroke-width="4" transform="rotate(-22 320 175)"/>
      <!-- Full Vertical Extension -->
      <path d="M 295 165 L 315 130 L 340 95 L 355 60" fill="none" stroke="#FFFFFF" stroke-width="8" stroke-linecap="round"/>
      <path d="M 345 155 L 335 125 L 340 95" fill="none" stroke="#FFFFFF" stroke-width="8" stroke-linecap="round"/>
      <!-- Arms driving handle down -->
      <path d="M 350 75 L 375 90 L 360 110" fill="none" stroke="${palette.accent}" stroke-width="6" stroke-linecap="round"/>
      <circle cx="360" cy="45" r="14" fill="${palette.accent}"/>
      <line x1="375" y1="90" x2="680" y2="40" stroke="${palette.accent}" stroke-width="3" opacity="0.9"/>
    `;
  } else if (phaseIndex === 4) {
    // Air & In-Flight Grab: Huge air, board tweaked with grab
    poseElements = `
      <!-- High Air Altitude Indicator -->
      <line x1="60" y1="260" x2="660" y2="260" stroke="#1E293B" stroke-width="4"/>
      <path d="M 200 260 Q 340 40 480 260" fill="none" stroke="${palette.accent}" stroke-width="2" stroke-dasharray="6,4" opacity="0.5"/>
      <!-- Tilted Airborne Wakeboard -->
      <ellipse cx="350" cy="115" rx="75" ry="11" fill="#151921" stroke="${palette.accent}" stroke-width="5" transform="rotate(28 350 115)"/>
      <!-- Inverted / Compact Grab Pose -->
      <path d="M 320 100 L 335 120 L 360 135 L 385 145" fill="none" stroke="#FFFFFF" stroke-width="8" stroke-linecap="round"/>
      <path d="M 380 130 L 365 145 L 360 135" fill="none" stroke="#FFFFFF" stroke-width="8" stroke-linecap="round"/>
      <!-- Hand Grabbing Board (Grab action) -->
      <path d="M 375 145 L 330 110" fill="none" stroke="${palette.accent}" stroke-width="6" stroke-linecap="round"/>
      <circle cx="328" cy="108" r="6" fill="${palette.accent}"/>
      <!-- Lead hand holding handle -->
      <path d="M 375 145 L 430 140" fill="none" stroke="${palette.accent}" stroke-width="5" stroke-linecap="round"/>
      <circle cx="398" cy="162" r="14" fill="${palette.accent}"/>
      <line x1="430" y1="140" x2="680" y2="60" stroke="${palette.accent}" stroke-width="3" opacity="0.75"/>
    `;
  } else {
    // Landing: Downward compression into water
    poseElements = `
      <!-- Water Surface with splash ring -->
      <line x1="60" y1="240" x2="660" y2="240" stroke="#00F0FF" stroke-width="3" opacity="0.7"/>
      <ellipse cx="340" cy="242" rx="90" ry="14" fill="none" stroke="${palette.accent}" stroke-width="4" opacity="0.75"/>
      <path d="M 230 240 Q 210 220 180 230 M 450 240 Q 470 220 500 230" fill="none" stroke="${palette.accent}" stroke-width="4" opacity="0.8"/>
      <!-- Board flat on water -->
      <ellipse cx="340" cy="238" rx="80" ry="12" fill="#151921" stroke="${palette.accent}" stroke-width="4" transform="rotate(-3 340 238)"/>
      <!-- Deeply bent knees absorbing impact -->
      <path d="M 305 232 L 320 195 L 340 175 L 350 140" fill="none" stroke="#FFFFFF" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M 375 232 L 360 195 L 340 175" fill="none" stroke="#FFFFFF" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>
      <!-- Low handle chest high -->
      <path d="M 350 150 L 380 155 L 415 150" fill="none" stroke="${palette.accent}" stroke-width="6" stroke-linecap="round"/>
      <circle cx="352" cy="120" r="14" fill="${palette.accent}"/>
      <rect x="340" y="135" width="24" height="28" rx="6" fill="${palette.accent}" opacity="0.85"/>
      <line x1="415" y1="150" x2="680" y2="110" stroke="${palette.accent}" stroke-width="3" opacity="0.9"/>
    `;
  }

  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 405" width="100%" height="100%">
      <defs>
        <linearGradient id="bg_${phaseIndex}" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="${palette.bg1}"/>
          <stop offset="100%" stop-color="${palette.bg2}"/>
        </linearGradient>
        <radialGradient id="glow_${phaseIndex}" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="${palette.accent}" stop-opacity="0.25"/>
          <stop offset="100%" stop-color="${palette.accent}" stop-opacity="0"/>
        </radialGradient>
      </defs>
      
      <!-- Background Canvas -->
      <rect width="720" height="405" fill="url(#bg_${phaseIndex})"/>
      
      <!-- Grid Lines for Technical Diagram Feel -->
      <g opacity="0.12" stroke="#FFFFFF" stroke-width="1">
        <line x1="0" y1="81" x2="720" y2="81"/>
        <line x1="0" y1="162" x2="720" y2="162"/>
        <line x1="0" y1="243" x2="720" y2="243"/>
        <line x1="0" y1="324" x2="720" y2="324"/>
        <line x1="144" y1="0" x2="144" y2="405"/>
        <line x1="288" y1="0" x2="288" y2="405"/>
        <line x1="432" y1="0" x2="432" y2="405"/>
        <line x1="576" y1="0" x2="576" y2="405"/>
      </g>
      
      <!-- Radial Glow behind rider -->
      <circle cx="340" cy="180" r="180" fill="url(#glow_${phaseIndex})"/>
      
      <!-- Pose & Rider Kinematics -->
      ${poseElements}
      
      <!-- Top Phase Badge -->
      <g transform="translate(24, 24)">
        <rect width="140" height="28" rx="8" fill="#0B0E14" stroke="${palette.accent}" stroke-width="1.5" opacity="0.95"/>
        <text x="12" y="18" fill="${palette.accent}" font-family="monospace" font-size="11" font-weight="bold" letter-spacing="1">
          ФАЗА ${phaseIndex}/5: ${phaseName.toUpperCase()}
        </text>
      </g>
      
      <!-- Trick Name Watermark -->
      <text x="696" y="40" fill="#FFFFFF" opacity="0.4" font-family="sans-serif" font-size="13" font-weight="bold" text-anchor="end" font-style="italic">
        ${trickTitle.toUpperCase()}
      </text>

      <!-- Bottom Info Overlay -->
      <g transform="translate(24, 340)">
        <rect width="672" height="42" rx="10" fill="#0B0E14" stroke="#FFFFFF" stroke-width="1" stroke-opacity="0.1" opacity="0.9"/>
        <circle cx="20" cy="21" r="5" fill="${palette.accent}"/>
        <text x="34" y="25" fill="#E2E8F0" font-family="sans-serif" font-size="12" font-weight="600">
          Ключевой фокус: <tspan fill="${palette.accent}">${cue}</tspan>
        </text>
      </g>
    </svg>
  `;

  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

/**
 * Generate step breakdown data list for a trick
 */
export function getTrickStepVisuals(trick: Trick): TrickStepVisualData[] {
  const steps: TrickStepBreakdown = trick.steps || {
    approach: 'Плавный отход от волны/фигуры и набор скорости.',
    cut: 'Прогрессивная зарезка с максимальным натяжением фала.',
    pop: 'Мощный толчок ногами на гребне волны или сходе фигуры.',
    air: 'Фиксация положения тела, вращение и взятие грэба.',
    landing: 'Амортизация ногами в воду, взгляд вперед.',
  };

  const phases: TrickStepVisualData[] = [
    {
      phase: 1,
      titleRu: 'Подход и траектория',
      titleEn: 'Approach & Setup',
      cue: 'Широкий заезд, стабильная стойка и контроль скорости',
      description: steps.approach,
      prompt: `Photorealistic high-resolution action sports photo of an elite wakeboarder in setup approach phase for trick "${trick.titleEn}" (${trick.titleRu}), wakeboarding cable park / boat wake, crystal turquoise water spray, athletic posture, ultra-detailed water droplets, cinematic lighting, 8k professional sports photography.`,
      imageUrl: generateSportDiagramSvg(trick.titleRu, 1, 'Подход', 'Широкий заезд и контроль фала', trick.category),
    },
    {
      phase: 2,
      titleRu: 'Прогрессивная зарезка',
      titleEn: 'Progressive Cut',
      cue: 'Угол закантовки 45°, фал прижат к бедру, мощный упор',
      description: steps.cut,
      prompt: `Photorealistic high-speed sports action photo of a wakeboarder executing an aggressive progressive heelside/toeside cut carving deeply into the water for trick "${trick.titleEn}" (${trick.titleRu}), huge water rooster tail spray, taut rope tension, angled body, dramatic sunset lighting, crisp detail.`,
      imageUrl: generateSportDiagramSvg(trick.titleRu, 2, 'Зарезка', 'Угол закантовки 45° и упор в кант', trick.category),
    },
    {
      phase: 3,
      titleRu: 'Толчок и отрыв (Pop)',
      titleEn: 'Pop & Takeoff',
      cue: 'Вертикальный взрыв ногами в верхней точке гребня',
      description: steps.pop,
      prompt: `Photorealistic action photograph capturing the exact moment of pop and launch explosion off the wake / kicker for trick "${trick.titleEn}" (${trick.titleRu}), wakeboard launching into the air, water exploding underneath, rider extending legs upwards, intense focus, crisp focus.`,
      imageUrl: generateSportDiagramSvg(trick.titleRu, 3, 'Толчок', 'Вертикальный взрыв ногами', trick.category),
    },
    {
      phase: 4,
      titleRu: 'Полет, вращение & грэб',
      titleEn: 'In-Flight & Grab',
      cue: trick.grab ? `Фиксация ${trick.grab} grab в апексе полета` : 'Контроль вращения и перехвата фала',
      description: steps.air,
      prompt: `Extreme sports photorealistic shot of wakeboarder in high amplitude flight performing trick "${trick.titleEn}" (${trick.titleRu}) with ${trick.grab || 'stylish grab'}, board tweaked in mid-air against blue sky and water background, crisp action freeze frame, professional wakeboarding magazine cover style.`,
      imageUrl: generateSportDiagramSvg(trick.titleRu, 4, 'Полет', trick.grab ? `Фиксация ${trick.grab} grab` : 'Вращение и баланс', trick.category),
    },
    {
      phase: 5,
      titleRu: 'Приводнение (Landing)',
      titleEn: 'Landing & Ride-Away',
      cue: 'Мягкая амортизация коленями, вейкборд по линии движения',
      description: steps.landing,
      prompt: `Photorealistic action photo of wakeboarder landing smoothly onto the water transition after trick "${trick.titleEn}" (${trick.titleRu}), knees flexing absorbing impact, clean water splash pattern, riding away with confident smile, sharp focus, 4k sports photography.`,
      imageUrl: generateSportDiagramSvg(trick.titleRu, 5, 'Приводнение', 'Мягкая амортизация коленями', trick.category),
    },
  ];

  // Try to load cached AI generated images from localStorage
  try {
    const cachedRaw = localStorage.getItem(`${STORAGE_CACHE_KEY}_${trick.id}`);
    if (cachedRaw) {
      const cachedMap: Record<number, string> = JSON.parse(cachedRaw);
      phases.forEach((p) => {
        if (cachedMap[p.phase]) {
          p.imageUrl = cachedMap[p.phase];
          p.isAiGenerated = true;
        }
      });
    }
  } catch (e) {
    console.warn('Error loading cached step images', e);
  }

  return phases;
}

/**
 * Request real AI image generation for a specific trick phase from server (Nano Banana)
 */
export async function generateNanoBananaStepImage(params: {
  trickId: string;
  trickTitleRu: string;
  trickTitleEn: string;
  phase: number;
  phaseName: string;
  prompt: string;
}): Promise<string> {
  const { trickId, trickTitleRu, trickTitleEn, phase, phaseName, prompt } = params;
  const baseUrl = getApiBaseUrl();
  const targetUrl = `${baseUrl}/api/generate-image`;

  try {
    const response = await fetch(targetUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        prompt,
        aspectRatio: '16:9',
        trickTitle: `${trickTitleRu} (${trickTitleEn})`,
        phaseName,
        phase,
      }),
    });

    if (!response.ok) {
      throw new Error(`Server returned status ${response.status}`);
    }

    const data = await response.json();
    if (data.imageUrl) {
      // Save in localStorage cache
      try {
        const cacheKey = `${STORAGE_CACHE_KEY}_${trickId}`;
        const existing = JSON.parse(localStorage.getItem(cacheKey) || '{}');
        existing[phase] = data.imageUrl;
        localStorage.setItem(cacheKey, JSON.stringify(existing));
      } catch (e) {
        console.warn('Could not persist image in cache', e);
      }
      return data.imageUrl;
    }

    throw new Error(data.error || 'No image data returned');
  } catch (err) {
    console.error('Nano Banana step generation error:', err);
    throw err;
  }
}
