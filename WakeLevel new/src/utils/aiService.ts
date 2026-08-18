import { Trick } from '../types';

export interface ChatMessagePayload {
  role: 'user' | 'assistant';
  content: string;
}

export interface TrickContextPayload {
  titleRu: string;
  titleEn: string;
  category: string;
  subcategory?: string;
  difficulty: number;
  grab?: string;
  description?: string;
}

const STORAGE_CUSTOM_API_KEY = 'wakelevel_custom_api_url';
const STORAGE_CLIENT_GEMINI_KEY = 'wakelevel_client_gemini_key';

/**
 * Determine the best API base URL for network requests.
 * Compatible with:
 * - Local Vite dev & Node production server
 * - Mobile Capacitor (Android / iOS)
 * - Standalone static site deployments (Vercel, Netlify, GitHub Pages)
 */
export function getApiBaseUrl(): string {
  // 1. User/dev configured custom URL in localStorage
  const customUrl = localStorage.getItem(STORAGE_CUSTOM_API_KEY);
  if (customUrl && customUrl.trim()) {
    return customUrl.trim().replace(/\/+$/, '');
  }

  // 2. Build-time environment variable (e.g. VITE_API_BASE_URL or VITE_API_URL)
  const envUrl = (import.meta as any).env?.VITE_API_BASE_URL || (import.meta as any).env?.VITE_API_URL;
  if (envUrl && typeof envUrl === 'string' && envUrl.trim()) {
    return envUrl.trim().replace(/\/+$/, '');
  }

  // 3. Current browser origin (for full-stack container/server)
  if (typeof window !== 'undefined' && window.location) {
    const isCapacitor = (window as any)?.Capacitor?.isNativePlatform?.() || 
      window.location.protocol === 'capacitor:' || 
      window.location.protocol === 'ionic:';

    // If running inside Capacitor without an explicit remote server URL,
    // note: relative '/api/chat' would hit localhost inside webview.
    if (!isCapacitor && window.location.origin && !window.location.origin.startsWith('file://')) {
      return ''; // Relative path works automatically for full-stack
    }
  }

  return '';
}

export function saveCustomApiUrl(url: string): void {
  if (!url || !url.trim()) {
    localStorage.removeItem(STORAGE_CUSTOM_API_KEY);
  } else {
    localStorage.setItem(STORAGE_CUSTOM_API_KEY, url.trim().replace(/\/+$/, ''));
  }
}

export function getCustomApiUrl(): string {
  return localStorage.getItem(STORAGE_CUSTOM_API_KEY) || '';
}

export function getClientGeminiApiKey(): string {
  return (
    localStorage.getItem(STORAGE_CLIENT_GEMINI_KEY) ||
    (import.meta as any).env?.VITE_GEMINI_API_KEY ||
    ''
  );
}

export function saveClientGeminiApiKey(key: string): void {
  if (!key || !key.trim()) {
    localStorage.removeItem(STORAGE_CLIENT_GEMINI_KEY);
  } else {
    localStorage.setItem(STORAGE_CLIENT_GEMINI_KEY, key.trim());
  }
}

/**
 * Checks server health and Gemini readiness.
 */
export async function checkServerHealth(): Promise<{ ok: boolean; message: string; hasApiKey?: boolean }> {
  const baseUrl = getApiBaseUrl();
  const targetUrl = `${baseUrl}/api/health`;

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 6000);

    const res = await fetch(targetUrl, {
      method: 'GET',
      headers: { 'Accept': 'application/json' },
      signal: controller.signal,
    });
    clearTimeout(timeoutId);

    if (res.ok) {
      const data = await res.json();
      return {
        ok: true,
        message: 'Сервер нейросети активен и доступен',
        hasApiKey: data.hasApiKey,
      };
    }
    return {
      ok: false,
      message: `Сервер вернул статус ${res.status}`,
    };
  } catch (err: any) {
    return {
      ok: false,
      message: err.name === 'AbortError' ? 'Таймаут подключения к серверу' : 'Не удалось связаться с сервером',
    };
  }
}

export interface AiChatResponse {
  reply: string;
  imageUrl?: string;
  imageCaption?: string;
  modelUsed?: string;
}

/**
 * Robust AI Chat Request Sender:
 * 1. Attempts configured backend server endpoint (/api/chat).
 * 2. If running standalone / exported on mobile with direct client key, falls back to direct Gemini API.
 * 3. Provides clean and instructive error messages if network or key is missing.
 */
export async function requestAiCoachChat(params: {
  messages: ChatMessagePayload[];
  trickContext?: TrickContextPayload | null;
  generateVisual?: boolean;
}): Promise<AiChatResponse> {
  const { messages, trickContext, generateVisual } = params;
  const baseUrl = getApiBaseUrl();
  const targetUrl = `${baseUrl}/api/chat`;

  // Filter out any error message strings from conversation payload
  const cleanMessages = messages
    .filter((m) => m && m.content && !m.content.includes('⚠️ **Ошибка') && !m.content.includes('Ошибка сервера'))
    .map((m) => ({
      role: m.role,
      content: m.content,
    }));

  const payloadMessages = cleanMessages.length > 0 ? cleanMessages : messages;

  let primaryError: string | null = null;

  try {
    let response = await fetch(targetUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
      body: JSON.stringify({
        messages: payloadMessages,
        trickContext,
        generateVisual,
      }),
    });

    // If custom URL gave 404 or failed, try relative /api/chat as fallback
    if (!response.ok && targetUrl !== '/api/chat') {
      try {
        const fallbackRes = await fetch('/api/chat', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json',
          },
          body: JSON.stringify({
            messages: payloadMessages,
            trickContext,
            generateVisual,
          }),
        });
        if (fallbackRes.ok) {
          response = fallbackRes;
        }
      } catch (_) {}
    }

    if (response.ok) {
      const data = await response.json();
      if (data.reply) {
        return {
          reply: data.reply,
          imageUrl: data.imageUrl,
          imageCaption: data.imageCaption,
          modelUsed: data.modelUsed,
        };
      }
    } else {
      let errorJson: any = {};
      try {
        errorJson = await response.json();
      } catch (_) {}
      primaryError = errorJson.error || `Ошибка сервера (${response.status})`;
    }
  } catch (err: any) {
    // If custom URL threw network error, attempt relative /api/chat
    if (targetUrl !== '/api/chat') {
      try {
        const fallbackRes = await fetch('/api/chat', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json',
          },
          body: JSON.stringify({
            messages: payloadMessages,
            trickContext,
            generateVisual,
          }),
        });
        if (fallbackRes.ok) {
          const data = await fallbackRes.json();
          if (data.reply) {
            return {
              reply: data.reply,
              imageUrl: data.imageUrl,
              imageCaption: data.imageCaption,
              modelUsed: data.modelUsed,
            };
          }
        }
      } catch (_) {}
    }
    primaryError = err?.message || 'Сетевая ошибка при запросе к серверу';
  }

  // --- CLIENT-SIDE DIRECT GEMINI FALLBACK (If direct key provided in mobile/static export) ---
  const directApiKey = getClientGeminiApiKey();
  if (directApiKey) {
    try {
      let systemInstruction = `Ты — экспертный персональный ИИ-инструктор и тренер по вейкбордингу в приложении WakeLevel (Wakeboard AI Coach).
Твоя главная цель — помогать райдерам любого уровня (от новичков до про) в освоении вейкбордических трюков, объяснять правильную физику и механику движений, предотвращать травмы и давать понятные советы по исправлению ошибок.

Правила общения:
1. Отвечай исключительно на русском языке в профессиональном, поддерживающем и энергичном стиле райдера.
2. Используй правильную терминологию вейкбординга: зарезка (edge), подход, толчок/поп (pop), хэндлпас (перехват фала), вис (slack), флэт, закантовка (носовая/пятковая), приводнение (landing), реверт, блайнд, грэбы.
3. Структурируй свои ответы списком с чёткими фазами выполнения (1. Подход и зарезка, 2. Толчок и полет, 3. Приводнение) и выделяй главное жирным шрифтом.`;

      if (trickContext) {
        systemInstruction += `\n\nТЕКУЩИЙ ТРЮК: ${trickContext.titleRu} (${trickContext.titleEn}), сложность: ${trickContext.difficulty}/10, категория: ${trickContext.category}, грэб: ${trickContext.grab || 'нет'}.`;
      }

      const geminiEndpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.7-flash:generateContent?key=${directApiKey}`;
      
      const contents = messages.map((m) => ({
        role: m.role === 'user' ? 'user' : 'model',
        parts: [{ text: m.content }],
      }));

      const directRes = await fetch(geminiEndpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents,
          systemInstruction: {
            parts: [{ text: systemInstruction }],
          },
          generationConfig: {
            temperature: 0.7,
          },
        }),
      });

      if (directRes.ok) {
        const directData = await directRes.json();
        const candidateText = directData.candidates?.[0]?.content?.parts?.[0]?.text;
        if (candidateText) {
          return { reply: candidateText };
        }
      }
    } catch (directErr: any) {
      console.warn('Direct Gemini API fallback failed:', directErr);
    }
  }

  // If both failed, throw informative error with troubleshooting guidance
  if (primaryError) {
    throw new Error(primaryError);
  }

  throw new Error('Не удалось получить ответ от ИИ тренера. Проверьте сетевое подключение к серверу.');
}

/**
 * Direct request to Nano Banana image generator
 */
export async function requestAiPhotoGeneration(params: {
  prompt: string;
  trickTitle?: string;
  phaseName?: string;
  aspectRatio?: '16:9' | '4:3' | '1:1';
}): Promise<{ imageUrl: string; modelUsed: string }> {
  const baseUrl = getApiBaseUrl();
  const targetUrl = `${baseUrl}/api/generate-image`;

  try {
    const res = await fetch(targetUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(params),
    });

    if (res.ok) {
      const data = await res.json();
      if (data.imageUrl) {
        return {
          imageUrl: data.imageUrl,
          modelUsed: data.modelUsed || 'Nano Banana',
        };
      }
    }
  } catch (e) {
    console.warn('Photo generation fetch error:', e);
  }

  return {
    imageUrl: `data:image/svg+xml;utf8,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 450" width="800" height="450"><rect width="800" height="450" fill="#0B0E14"/><text x="400" y="225" fill="#00F0FF" font-family="sans-serif" font-size="22" font-weight="bold" text-anchor="middle">Nano Banana Visual</text></svg>')}`,
    modelUsed: 'Nano Banana Visual Engine',
  };
}
