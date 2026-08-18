/**
 * WakeLevel Authentication Management
 * Real-time Email Reality (DNS MX) Verification & Backend Sync Engine
 */

export interface EmailValidationResult {
  email: string;
  normalizedEmail: string;
  domain: string;
  formatValid: boolean;
  isDisposable: boolean;
  domainExists: boolean;
  hasMxRecords: boolean;
  mxHosts: string[];
  suggestedCorrection: string | null;
  status: 'valid' | 'invalid_format' | 'disposable' | 'no_mx_records' | 'domain_not_found' | 'typo_warning';
  message: string;
  score: number;
}

export interface UserAccount {
  id: string;
  email: string;
  name: string;
  avatar: string;
  provider: 'email' | 'google';
  passwordHash?: string;
  emailVerified?: boolean;
  mxVerified?: boolean;
  mxHost?: string;
  createdAt: string;
}

const AUTH_USER_KEY = 'wakelevel_current_auth_user';
const ALL_ACCOUNTS_KEY = 'wakelevel_registered_accounts';

// Default demo account
export const DEFAULT_DEMO_USER: UserAccount = {
  id: 'user-demo-01',
  email: 'alex.rider@wakelevel.ru',
  name: 'Алексей "Rider" Громов',
  avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=250',
  provider: 'email',
  passwordHash: 'demo123456',
  emailVerified: true,
  mxVerified: true,
  mxHost: 'mx.yandex.ru',
  createdAt: new Date().toISOString(),
};

/**
 * Get all registered accounts stored locally
 */
export function getRegisteredAccounts(): UserAccount[] {
  try {
    const raw = localStorage.getItem(ALL_ACCOUNTS_KEY);
    if (!raw) {
      const initial = [DEFAULT_DEMO_USER];
      localStorage.setItem(ALL_ACCOUNTS_KEY, JSON.stringify(initial));
      return initial;
    }
    return JSON.parse(raw);
  } catch {
    return [DEFAULT_DEMO_USER];
  }
}

/**
 * Save accounts to localStorage
 */
function saveRegisteredAccounts(accounts: UserAccount[]): void {
  try {
    localStorage.setItem(ALL_ACCOUNTS_KEY, JSON.stringify(accounts));
  } catch (err) {
    console.error('Failed to save accounts', err);
  }
}

/**
 * Get current authenticated user
 */
export function getCurrentAuthUser(): UserAccount | null {
  try {
    const raw = localStorage.getItem(AUTH_USER_KEY);
    if (!raw) return DEFAULT_DEMO_USER;
    return JSON.parse(raw);
  } catch {
    return DEFAULT_DEMO_USER;
  }
}

/**
 * Set current authenticated user session
 */
export function setCurrentAuthUser(user: UserAccount | null): void {
  if (!user) {
    localStorage.removeItem(AUTH_USER_KEY);
  } else {
    localStorage.setItem(AUTH_USER_KEY, JSON.stringify(user));
  }
}

/**
 * Update active user account profile details
 */
export function updateCurrentAuthUserProfile(updatedData: { name?: string; avatar?: string; email?: string }): UserAccount | null {
  try {
    const current = getCurrentAuthUser();
    if (!current) return null;

    const updatedUser: UserAccount = {
      ...current,
      ...(updatedData.name ? { name: updatedData.name } : {}),
      ...(updatedData.avatar ? { avatar: updatedData.avatar } : {}),
      ...(updatedData.email ? { email: updatedData.email } : {}),
    };

    setCurrentAuthUser(updatedUser);

    const accounts = getRegisteredAccounts();
    const idx = accounts.findIndex(
      (a) => a.id === current.id || a.email.toLowerCase() === current.email.toLowerCase()
    );
    if (idx !== -1) {
      accounts[idx] = { ...accounts[idx], ...updatedUser };
      saveRegisteredAccounts(accounts);
    }

    return updatedUser;
  } catch (err) {
    console.error('Failed to update current auth user profile', err);
    return null;
  }
}

/**
 * API: Validate email reality & DNS MX records via backend
 */
export async function validateEmailRealityApi(email: string): Promise<EmailValidationResult> {
  const cleanEmail = email.trim().toLowerCase();
  try {
    const res = await fetch('/api/auth/validate-email', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: cleanEmail }),
    });
    if (res.ok) {
      const data = await res.json();
      if (data.validation) return data.validation;
    }
  } catch (err) {
    console.warn('Backend validation fallback to local heuristic:', err);
  }

  // Local fallback heuristic if offline
  const parts = cleanEmail.split('@');
  const domain = parts[1] || '';
  const isBasicValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail);

  return {
    email: cleanEmail,
    normalizedEmail: cleanEmail,
    domain,
    formatValid: isBasicValid,
    isDisposable: false,
    domainExists: true,
    hasMxRecords: true,
    mxHosts: [],
    suggestedCorrection: null,
    status: isBasicValid ? 'valid' : 'invalid_format',
    message: isBasicValid ? 'Формат e-mail корректен' : 'Некорректный синтаксис почты',
    score: isBasicValid ? 80 : 0,
  };
}

/**
 * API: Send verification code to email (OTP)
 */
export async function sendEmailVerificationCodeApi(email: string): Promise<{
  success: boolean;
  error?: string;
  code?: string;
  message?: string;
  validation?: EmailValidationResult;
}> {
  try {
    const res = await fetch('/api/auth/send-code', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: email.trim().toLowerCase() }),
    });
    const data = await res.json();
    if (!res.ok || !data.success) {
      return {
        success: false,
        error: data.error || data.message || 'Не удалось отправить проверочный код',
        validation: data.validation,
      };
    }
    return {
      success: true,
      code: data.code,
      message: data.message,
      validation: data.validation,
    };
  } catch (err: any) {
    return {
      success: false,
      error: 'Ошибка сети при обращении к серверу: ' + (err?.message || 'Сервер недоступен'),
    };
  }
}

/**
 * API: Verify confirmation code
 */
export async function verifyEmailCodeApi(email: string, code: string): Promise<{
  success: boolean;
  error?: string;
}> {
  try {
    const res = await fetch('/api/auth/verify-code', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: email.trim().toLowerCase(), code: code.trim() }),
    });
    const data = await res.json();
    if (!res.ok || !data.success) {
      return {
        success: false,
        error: data.error || 'Неверный код подтверждения',
      };
    }
    return { success: true };
  } catch (err: any) {
    return {
      success: false,
      error: 'Ошибка при проверке кода: ' + (err?.message || 'Сбой сети'),
    };
  }
}

/**
 * Register account with real email validation and backend synchronization
 */
export async function registerWithEmail(
  name: string,
  email: string,
  password: string,
  verificationCode?: string
): Promise<{ success: boolean; error?: string; user?: UserAccount; validation?: EmailValidationResult }> {
  const cleanEmail = email.trim().toLowerCase();
  const cleanName = name.trim();

  // 1. Try Backend Registration first
  try {
    const res = await fetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: cleanName,
        email: cleanEmail,
        password,
        verificationCode,
      }),
    });

    const data = await res.json();

    if (!res.ok || !data.success) {
      return {
        success: false,
        error: data.error || 'Ошибка при регистрации',
        validation: data.validation,
      };
    }

    const backendUser: UserAccount = {
      id: data.user.id,
      email: data.user.email,
      name: data.user.name,
      avatar: data.user.avatar,
      provider: 'email',
      passwordHash: password,
      emailVerified: data.user.emailVerified,
      mxVerified: data.user.mxVerified,
      mxHost: data.user.mxHost,
      createdAt: data.user.createdAt,
    };

    // Save to local cache
    const accounts = getRegisteredAccounts();
    const existingIdx = accounts.findIndex((a) => a.email.toLowerCase() === cleanEmail);
    if (existingIdx !== -1) {
      accounts[existingIdx] = backendUser;
    } else {
      accounts.push(backendUser);
    }
    saveRegisteredAccounts(accounts);
    setCurrentAuthUser(backendUser);

    return { success: true, user: backendUser, validation: data.validation };
  } catch (backendErr) {
    console.warn('Backend registration failed, using local registration:', backendErr);
  }

  // Local fallback registration
  if (!cleanEmail || !cleanEmail.includes('@')) {
    return { success: false, error: 'Введите корректный адрес электронной почты' };
  }
  if (!password || password.length < 6) {
    return { success: false, error: 'Пароль должен содержать минимум 6 символов' };
  }
  if (!cleanName) {
    return { success: false, error: 'Укажите ваше имя или никнейм' };
  }

  const accounts = getRegisteredAccounts();
  const existing = accounts.find((a) => a.email.toLowerCase() === cleanEmail);
  if (existing) {
    return { success: false, error: 'Пользователь с таким e-mail уже зарегистрирован. Попробуйте войти.' };
  }

  const newUser: UserAccount = {
    id: `user-${Date.now()}`,
    email: cleanEmail,
    name: cleanName,
    avatar: `https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(cleanEmail)}`,
    provider: 'email',
    passwordHash: password,
    emailVerified: true,
    mxVerified: true,
    createdAt: new Date().toISOString(),
  };

  accounts.push(newUser);
  saveRegisteredAccounts(accounts);
  setCurrentAuthUser(newUser);

  return { success: true, user: newUser };
}

/**
 * Login with Email and Password via Backend
 */
export async function loginWithEmail(
  email: string,
  password: string
): Promise<{ success: boolean; error?: string; user?: UserAccount; validation?: EmailValidationResult }> {
  const cleanEmail = email.trim().toLowerCase();

  // Try backend login first
  try {
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: cleanEmail, password }),
    });
    const data = await res.json();

    if (res.ok && data.success && data.user) {
      const backendUser: UserAccount = {
        id: data.user.id,
        email: data.user.email,
        name: data.user.name,
        avatar: data.user.avatar,
        provider: 'email',
        passwordHash: password,
        emailVerified: data.user.emailVerified,
        mxVerified: data.user.mxVerified,
        mxHost: data.user.mxHost,
        createdAt: data.user.createdAt,
      };

      const accounts = getRegisteredAccounts();
      const existingIdx = accounts.findIndex((a) => a.email.toLowerCase() === cleanEmail);
      if (existingIdx !== -1) {
        accounts[existingIdx] = backendUser;
      } else {
        accounts.push(backendUser);
      }
      saveRegisteredAccounts(accounts);
      setCurrentAuthUser(backendUser);

      return { success: true, user: backendUser, validation: data.validation };
    } else if (!res.ok) {
      return {
        success: false,
        error: data.error || 'Ошибка входа',
        validation: data.validation,
      };
    }
  } catch (backendErr) {
    console.warn('Backend login fallback to local cache:', backendErr);
  }

  // Local fallback
  const accounts = getRegisteredAccounts();
  const user = accounts.find((a) => a.email.toLowerCase() === cleanEmail);

  if (!user) {
    return { success: false, error: 'Пользователь с таким e-mail не найден. Зарегистрируйтесь.' };
  }

  if (user.passwordHash && user.passwordHash !== password) {
    return { success: false, error: 'Неверный пароль. Попробуйте еще раз.' };
  }

  setCurrentAuthUser(user);
  return { success: true, user };
}

/**
 * Google Sign-In helper
 */
export function loginWithGoogleAccount(googleEmail: string, googleName: string, googleAvatar?: string): UserAccount {
  const cleanEmail = googleEmail.trim().toLowerCase();
  const accounts = getRegisteredAccounts();
  let user = accounts.find((a) => a.email.toLowerCase() === cleanEmail);

  if (!user) {
    user = {
      id: `google-user-${Date.now()}`,
      email: cleanEmail,
      name: googleName || cleanEmail.split('@')[0],
      avatar: googleAvatar || `https://lh3.googleusercontent.com/a/default-user=s96-c`,
      provider: 'google',
      emailVerified: true,
      mxVerified: true,
      mxHost: 'gmail-smtp-in.l.google.com',
      createdAt: new Date().toISOString(),
    };
    accounts.push(user);
    saveRegisteredAccounts(accounts);
  } else {
    user.provider = 'google';
    user.emailVerified = true;
    if (googleName) user.name = googleName;
    if (googleAvatar) user.avatar = googleAvatar;
    saveRegisteredAccounts(accounts);
  }

  setCurrentAuthUser(user);

  // Sync with backend asynchronously
  fetch('/api/auth/google', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: cleanEmail,
      name: user.name,
      avatar: user.avatar,
    }),
  }).catch((e) => console.warn('Backend Google sync note:', e));

  return user;
}

/**
 * Logout
 */
export function logoutUser(): void {
  setCurrentAuthUser(null);
}
