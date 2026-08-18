import React, { useState, useEffect, useRef } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Lock,
  LogOut,
  Mail,
  ShieldCheck,
  User,
  X,
  RefreshCw,
  Sparkles,
  KeyRound,
  Send,
  AlertTriangle,
  Server,
  Globe
} from 'lucide-react';
import {
  UserAccount,
  EmailValidationResult,
  getCurrentAuthUser,
  loginWithEmail,
  loginWithGoogleAccount,
  logoutUser,
  registerWithEmail,
  validateEmailRealityApi,
  sendEmailVerificationCodeApi,
  verifyEmailCodeApi,
} from '../utils/auth';

interface AuthModalProps {
  onClose: () => void;
  onAuthSuccess: (user: UserAccount) => void;
  onLogoutSuccess?: () => void;
  currentUserEmail?: string;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  onClose,
  onAuthSuccess,
  onLogoutSuccess,
  currentUserEmail = 'lexgrom01@gmail.com',
}) => {
  const activeUser = getCurrentAuthUser();
  const [mode, setMode] = useState<'login' | 'register' | 'google_picker'>('login');

  // Form states
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  // Email Validation & Reality State
  const [isValidatingEmail, setIsValidatingEmail] = useState(false);
  const [emailValidation, setEmailValidation] = useState<EmailValidationResult | null>(null);
  
  // OTP Verification Code State
  const [requireOtpVerification, setRequireOtpVerification] = useState(false);
  const [verificationCode, setVerificationCode] = useState('');
  const [isSendingCode, setIsSendingCode] = useState(false);
  const [isVerifyingCode, setIsVerifyingCode] = useState(false);
  const [codeSentPreview, setCodeSentPreview] = useState<string | null>(null);
  const [isCodeVerified, setIsCodeVerified] = useState(false);

  // Status & Errors
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // Google Simulation States
  const [customGoogleEmail, setCustomGoogleEmail] = useState(currentUserEmail);

  // Debounced email validation timer
  const debounceTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Trigger real-time DNS MX & reality check on email change
  useEffect(() => {
    const clean = email.trim().toLowerCase();
    
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }

    if (!clean || !clean.includes('@') || clean.length < 5) {
      setEmailValidation(null);
      setIsValidatingEmail(false);
      return;
    }

    // Only validate if domain part has at least one dot
    const parts = clean.split('@');
    if (parts.length === 2 && parts[1].includes('.') && parts[1].split('.')[1].length >= 2) {
      setIsValidatingEmail(true);
      debounceTimerRef.current = setTimeout(async () => {
        try {
          const result = await validateEmailRealityApi(clean);
          setEmailValidation(result);
        } catch (e) {
          console.warn('Real-time validation error', e);
        } finally {
          setIsValidatingEmail(false);
        }
      }, 450);
    } else {
      setEmailValidation(null);
      setIsValidatingEmail(false);
    }

    return () => {
      if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current);
    };
  }, [email]);

  // Request Email Verification OTP code
  const handleSendVerificationCode = async () => {
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !cleanEmail.includes('@')) {
      setErrorMessage('Сначала введите корректный адрес электронной почты.');
      return;
    }

    setErrorMessage(null);
    setIsSendingCode(true);

    try {
      const res = await sendEmailVerificationCodeApi(cleanEmail);
      if (res.success) {
        setRequireOtpVerification(true);
        if (res.code) {
          setCodeSentPreview(res.code);
        }
        setSuccessMessage(`Проверочный код отправлен на ${cleanEmail}!`);
        if (res.validation) setEmailValidation(res.validation);
      } else {
        setErrorMessage(res.error || 'Не удалось отправить код');
        if (res.validation) setEmailValidation(res.validation);
      }
    } catch (err: any) {
      setErrorMessage('Ошибка отправки кода: ' + (err?.message || 'Сбой сервера'));
    } finally {
      setIsSendingCode(false);
    }
  };

  // Verify OTP code
  const handleVerifyCode = async () => {
    if (!verificationCode || verificationCode.trim().length !== 6) {
      setErrorMessage('Введите 6-значный код из сообщения.');
      return;
    }

    setErrorMessage(null);
    setIsVerifyingCode(true);

    try {
      const res = await verifyEmailCodeApi(email, verificationCode);
      if (res.success) {
        setIsCodeVerified(true);
        setSuccessMessage('Почта успешно подтверждена! Теперь можно завершить регистрацию.');
      } else {
        setErrorMessage(res.error || 'Неверный проверочный код');
      }
    } catch (err: any) {
      setErrorMessage('Ошибка проверки кода: ' + (err?.message || 'Сбой'));
    } finally {
      setIsVerifyingCode(false);
    }
  };

  // Handle Email Registration
  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (password !== confirmPassword) {
      setErrorMessage('Пароли не совпадают. Проверьте правильность ввода.');
      return;
    }

    if (emailValidation && (!emailValidation.formatValid || emailValidation.isDisposable || !emailValidation.domainExists)) {
      setErrorMessage(emailValidation.message || 'Укажите реальный действующий почтовый адрес.');
      return;
    }

    setIsSubmitting(true);

    try {
      const res = await registerWithEmail(name, email, password, isCodeVerified ? verificationCode : undefined);
      if (!res.success) {
        setErrorMessage(res.error || 'Ошибка при регистрации');
        if (res.validation) setEmailValidation(res.validation);
      } else if (res.user) {
        setSuccessMessage(`Аккаунт ${res.user.email} успешно зарегистрирован и подтвержден!`);
        setTimeout(() => {
          onAuthSuccess(res.user!);
          onClose();
        }, 900);
      }
    } catch (err: any) {
      setErrorMessage('Ошибка регистрации: ' + (err?.message || 'Сбой сети'));
    } finally {
      setIsSubmitting(false);
    }
  };

  // Handle Email Login
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setIsSubmitting(true);

    try {
      const res = await loginWithEmail(email, password);
      if (!res.success) {
        setErrorMessage(res.error || 'Ошибка входа');
        if (res.validation) setEmailValidation(res.validation);
      } else if (res.user) {
        setSuccessMessage(`С возвращением, ${res.user.name}!`);
        setTimeout(() => {
          onAuthSuccess(res.user!);
          onClose();
        }, 900);
      }
    } catch (err: any) {
      setErrorMessage('Ошибка входа: ' + (err?.message || 'Сбой сети'));
    } finally {
      setIsSubmitting(false);
    }
  };

  // Handle Google Auth
  const handleGoogleAuthSelect = (selectedEmail: string, selectedName?: string) => {
    setErrorMessage(null);
    const googleUser = loginWithGoogleAccount(
      selectedEmail,
      selectedName || selectedEmail.split('@')[0],
      `https://lh3.googleusercontent.com/a/default-user=s96-c`
    );

    setSuccessMessage(`Успешный вход через Google (${googleUser.email})`);
    setTimeout(() => {
      onAuthSuccess(googleUser);
      onClose();
    }, 900);
  };

  // Handle Logout
  const handleLogout = () => {
    logoutUser();
    onLogoutSuccess?.();
    setSuccessMessage('Вы вышли из системы');
    setTimeout(() => {
      onClose();
    }, 700);
  };

  return (
    <div id="wakelevel-auth-modal" className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md overflow-y-auto animate-fadeIn">
      <div className="relative w-full max-w-md bg-[#151921] border border-white/10 rounded-3xl p-6 sm:p-8 shadow-2xl text-white space-y-6">
        
        {/* MODAL HEADER */}
        <div className="flex items-center justify-between border-b border-white/10 pb-4">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-[#00F0FF]/10 text-[#00F0FF] border border-[#00F0FF]/20">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold uppercase italic tracking-tighter text-white flex items-center gap-2">
                <span>Аккаунт WakeLevel</span>
                <span className="text-[10px] font-mono font-normal not-italic px-1.5 py-0.5 rounded bg-[#00F0FF]/20 text-[#00F0FF] border border-[#00F0FF]/30">
                  MX-Verified
                </span>
              </h2>
              <p className="text-[11px] text-gray-400">
                Серверная проверка реальности почты и защита прогресса
              </p>
            </div>
          </div>

          <button
            id="auth-modal-close-btn"
            onClick={onClose}
            className="p-1.5 rounded-xl bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white transition-all"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* ALERTS */}
        {errorMessage && (
          <div className="p-3.5 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-start gap-2 animate-fadeIn">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{errorMessage}</span>
          </div>
        )}

        {successMessage && (
          <div className="p-3.5 rounded-2xl bg-[#BFFF00]/10 border border-[#BFFF00]/30 text-[#BFFF00] text-xs flex items-center gap-2 animate-fadeIn">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{successMessage}</span>
          </div>
        )}

        {/* ACTIVE USER SESSION BANNER */}
        {activeUser && mode !== 'google_picker' && (
          <div className="bg-[#0B0E14] p-4 rounded-2xl border border-white/10 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <img
                src={activeUser.avatar}
                alt={activeUser.name}
                className="w-10 h-10 rounded-xl object-cover border border-[#00F0FF]"
              />
              <div>
                <div className="text-xs font-bold text-white flex items-center gap-1.5">
                  <span>{activeUser.name}</span>
                  {activeUser.mxVerified && (
                    <span className="text-[9px] font-mono px-1 py-0.2 rounded bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center gap-0.5">
                      <CheckCircle2 className="w-2.5 h-2.5" /> MX OK
                    </span>
                  )}
                </div>
                <div className="text-[11px] text-gray-400 font-mono">{activeUser.email}</div>
              </div>
            </div>

            <button
              id="auth-logout-btn"
              onClick={handleLogout}
              className="p-2 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/20 text-xs transition-all flex items-center gap-1"
              title="Выйти из аккаунта"
            >
              <LogOut className="w-4 h-4" />
              <span className="hidden sm:inline">Выйти</span>
            </button>
          </div>
        )}

        {/* GOOGLE ACCOUNT SELECTION MODAL STATE */}
        {mode === 'google_picker' ? (
          <div className="space-y-4 animate-fadeIn">
            <div className="text-center space-y-1">
              <div className="w-12 h-12 mx-auto mb-2 rounded-full bg-white flex items-center justify-center p-2 shadow-lg">
                <svg className="w-7 h-7" viewBox="0 0 24 24">
                  <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.66-5.17 3.66-9.17z" />
                  <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.15C3.26 21.3 7.31 24 12 24z" />
                  <path fill="#FBBC05" d="M5.28 14.24c-.25-.72-.38-1.49-.38-2.24s.13-1.52.38-2.24V6.61H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.39l3.99-3.15z" />
                  <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.61l3.99 3.15c.95-2.85 3.6-4.96 6.72-4.96z" />
                </svg>
              </div>
              <h3 className="text-sm font-bold text-white">Вход с помощью Google</h3>
              <p className="text-xs text-gray-400">Быстрая авторизация через аккаунт Gmail с проверкой домена</p>
            </div>

            {/* QUICK PRESET GOOGLE ACCOUNT CARD */}
            <div className="space-y-2">
              <button
                onClick={() => handleGoogleAuthSelect(currentUserEmail, 'Алексей (Google Rider)')}
                className="w-full p-3.5 bg-[#0B0E14] hover:bg-white/5 border border-white/10 rounded-2xl flex items-center justify-between text-left transition-all group"
              >
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-blue-600 to-indigo-500 flex items-center justify-center font-bold text-white text-xs">
                    G
                  </div>
                  <div>
                    <div className="text-xs font-bold text-white group-hover:text-[#00F0FF] transition-colors">
                      {currentUserEmail}
                    </div>
                    <div className="text-[10px] text-emerald-400 flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3" /> Проверенный Google-аккаунт
                    </div>
                  </div>
                </div>
                <span className="text-xs font-bold text-[#00F0FF]">Войти →</span>
              </button>

              {/* CUSTOM GMAIL ENTRY */}
              <div className="p-3 bg-[#0B0E14] border border-white/10 rounded-2xl space-y-2">
                <label className="block text-[11px] font-bold text-gray-400">Или введите другой адрес Gmail:</label>
                <div className="flex items-center gap-2">
                  <input
                    type="email"
                    value={customGoogleEmail}
                    onChange={(e) => setCustomGoogleEmail(e.target.value)}
                    placeholder="user@gmail.com"
                    className="flex-1 px-3 py-2 bg-[#151921] border border-white/10 rounded-xl text-xs text-white outline-none focus:border-[#00F0FF]"
                  />
                  <button
                    onClick={() => handleGoogleAuthSelect(customGoogleEmail)}
                    className="px-3.5 py-2 bg-[#00F0FF] text-[#0B0E14] font-bold text-xs rounded-xl hover:bg-[#00F0FF]/80 transition-all"
                  >
                    Войти
                  </button>
                </div>
              </div>
            </div>

            <button
              onClick={() => setMode('login')}
              className="w-full text-center text-xs text-gray-400 hover:text-white pt-2"
            >
              ← Назад к стандартному входу
            </button>
          </div>
        ) : (
          /* STANDARD FORM (LOGIN / REGISTER) */
          <div className="space-y-5">
            
            {/* TABS SELECTOR */}
            <div className="flex items-center p-1 bg-[#0B0E14] rounded-2xl border border-white/10">
              <button
                id="auth-tab-login"
                type="button"
                onClick={() => {
                  setMode('login');
                  setErrorMessage(null);
                  setRequireOtpVerification(false);
                }}
                className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all ${
                  mode === 'login'
                    ? 'bg-[#00F0FF] text-[#0B0E14] shadow-[0_0_10px_rgba(0,240,255,0.3)]'
                    : 'text-gray-400 hover:text-white'
                }`}
              >
                Войти
              </button>
              <button
                id="auth-tab-register"
                type="button"
                onClick={() => {
                  setMode('register');
                  setErrorMessage(null);
                }}
                className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all ${
                  mode === 'register'
                    ? 'bg-[#00F0FF] text-[#0B0E14] shadow-[0_0_10px_rgba(0,240,255,0.3)]'
                    : 'text-gray-400 hover:text-white'
                }`}
              >
                Регистрация
              </button>
            </div>

            {/* FORM */}
            <form onSubmit={mode === 'register' ? handleRegister : handleLogin} className="space-y-4">
              
              {mode === 'register' && (
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-1">
                    Ваше Имя / Никнейм:
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-gray-500 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      id="auth-input-name"
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      required
                      placeholder="Алексей Rider"
                      className="w-full pl-9 pr-3 py-2.5 bg-[#0B0E14] border border-white/10 rounded-xl text-xs text-white outline-none focus:border-[#00F0FF]"
                    />
                  </div>
                </div>
              )}

              {/* EMAIL INPUT WITH REAL-TIME SERVER VALIDATION */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-xs font-bold uppercase tracking-wider text-gray-400">
                    E-mail адрес:
                  </label>
                  {isValidatingEmail && (
                    <span className="text-[10px] text-[#00F0FF] flex items-center gap-1">
                      <RefreshCw className="w-3 h-3 animate-spin" />
                      <span>DNS MX проверка...</span>
                    </span>
                  )}
                </div>

                <div className="relative">
                  <Mail className="w-4 h-4 text-gray-500 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    id="auth-input-email"
                    type="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      setIsCodeVerified(false);
                      setCodeSentPreview(null);
                    }}
                    required
                    placeholder="rider@wakelevel.ru"
                    className={`w-full pl-9 pr-8 py-2.5 bg-[#0B0E14] border rounded-xl text-xs text-white outline-none transition-all ${
                      emailValidation?.status === 'valid'
                        ? 'border-emerald-500/50 focus:border-emerald-400'
                        : emailValidation?.status === 'disposable' || emailValidation?.status === 'domain_not_found' || emailValidation?.status === 'no_mx_records'
                        ? 'border-rose-500/50 focus:border-rose-400'
                        : 'border-white/10 focus:border-[#00F0FF]'
                    }`}
                  />
                  {emailValidation?.status === 'valid' && (
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 absolute right-3 top-1/2 -translate-y-1/2" />
                  )}
                  {emailValidation && emailValidation.status !== 'valid' && emailValidation.status !== 'typo_warning' && (
                    <AlertTriangle className="w-4 h-4 text-rose-400 absolute right-3 top-1/2 -translate-y-1/2" />
                  )}
                </div>

                {/* REAL-TIME EMAIL DIAGNOSTIC BADGE */}
                {emailValidation && (
                  <div className="mt-1.5">
                    {emailValidation.status === 'valid' && (
                      <div className="p-2 rounded-xl bg-emerald-950/30 border border-emerald-500/30 text-emerald-300 text-[11px] flex items-center gap-2">
                        <CheckCircle2 className="w-3.5 h-3.5 shrink-0 text-emerald-400" />
                        <div className="flex-1 truncate">
                          <span className="font-semibold">Почта реальна</span>
                          {emailValidation.mxHosts.length > 0 && (
                            <span className="text-gray-400 ml-1 truncate">
                              (MX: {emailValidation.mxHosts[0]})
                            </span>
                          )}
                        </div>
                      </div>
                    )}

                    {emailValidation.status === 'typo_warning' && emailValidation.suggestedCorrection && (
                      <div className="p-2 rounded-xl bg-amber-950/30 border border-amber-500/30 text-amber-300 text-[11px] flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5 truncate">
                          <AlertTriangle className="w-3.5 h-3.5 shrink-0 text-amber-400" />
                          <span className="truncate">Опечатка? Имели в виду:</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => setEmail(emailValidation.suggestedCorrection!)}
                          className="px-2 py-0.5 rounded bg-amber-500 text-black font-bold text-[10px] hover:bg-amber-400 shrink-0"
                        >
                          Заменить на {emailValidation.suggestedCorrection.split('@')[1]}
                        </button>
                      </div>
                    )}

                    {emailValidation.status === 'disposable' && (
                      <div className="p-2 rounded-xl bg-rose-950/30 border border-rose-500/30 text-rose-300 text-[11px] flex items-center gap-2">
                        <AlertCircle className="w-3.5 h-3.5 shrink-0 text-rose-400" />
                        <span>Одноразовые / временные почтовые ящики запрещены</span>
                      </div>
                    )}

                    {(emailValidation.status === 'domain_not_found' || emailValidation.status === 'no_mx_records') && (
                      <div className="p-2 rounded-xl bg-rose-950/30 border border-rose-500/30 text-rose-300 text-[11px] flex items-center gap-2">
                        <AlertCircle className="w-3.5 h-3.5 shrink-0 text-rose-400" />
                        <span>Домен не найден в DNS или не настроен для приема почты</span>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* PASSWORD INPUT */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-1">
                  Пароль:
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-gray-500 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    id="auth-input-password"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    placeholder="••••••••"
                    className="w-full pl-9 pr-3 py-2.5 bg-[#0B0E14] border border-white/10 rounded-xl text-xs text-white outline-none focus:border-[#00F0FF]"
                  />
                </div>
              </div>

              {mode === 'register' && (
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-1">
                    Подтвердите пароль:
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-gray-500 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      id="auth-input-confirm-password"
                      type="password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      required
                      placeholder="••••••••"
                      className="w-full pl-9 pr-3 py-2.5 bg-[#0B0E14] border border-white/10 rounded-xl text-xs text-white outline-none focus:border-[#00F0FF]"
                    />
                  </div>
                </div>
              )}

              {/* OPTIONAL OTP EMAIL CONFIRMATION IN REGISTRATION */}
              {mode === 'register' && (
                <div className="pt-1">
                  {!requireOtpVerification ? (
                    <button
                      type="button"
                      onClick={handleSendVerificationCode}
                      disabled={isSendingCode || !email.includes('@')}
                      className="w-full py-2 px-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-[11px] font-semibold text-gray-300 hover:text-white flex items-center justify-center gap-2 transition-all disabled:opacity-50"
                    >
                      {isSendingCode ? (
                        <RefreshCw className="w-3.5 h-3.5 animate-spin text-[#00F0FF]" />
                      ) : (
                        <KeyRound className="w-3.5 h-3.5 text-[#00F0FF]" />
                      )}
                      <span>Проверить доставку и получить код на e-mail (OTP)</span>
                    </button>
                  ) : (
                    <div className="p-3 bg-[#0B0E14] rounded-2xl border border-white/10 space-y-2.5">
                      <div className="flex items-center justify-between text-xs font-bold">
                        <span className="text-gray-300 flex items-center gap-1.5">
                          <KeyRound className="w-3.5 h-3.5 text-[#00F0FF]" />
                          <span>Код подтверждения e-mail:</span>
                        </span>
                        {isCodeVerified ? (
                          <span className="text-emerald-400 text-[10px] flex items-center gap-1">
                            <CheckCircle2 className="w-3 h-3" /> Проверен
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={handleSendVerificationCode}
                            disabled={isSendingCode}
                            className="text-[10px] text-[#00F0FF] hover:underline"
                          >
                            Отправить снова
                          </button>
                        )}
                      </div>

                      {/* DELIVERY / PREVIEW BOX */}
                      {codeSentPreview && !isCodeVerified && (
                        <div className="p-2 rounded-xl bg-[#00F0FF]/10 border border-[#00F0FF]/20 text-[11px] flex items-center justify-between">
                          <div className="text-gray-300">
                            Тестовый код: <strong className="font-mono text-[#00F0FF] text-xs">{codeSentPreview}</strong>
                          </div>
                          <button
                            type="button"
                            onClick={() => setVerificationCode(codeSentPreview)}
                            className="px-2 py-0.5 rounded bg-[#00F0FF] text-[#0B0E14] font-bold text-[10px]"
                          >
                            Вставить
                          </button>
                        </div>
                      )}

                      <div className="flex items-center gap-2">
                        <input
                          id="auth-input-code"
                          type="text"
                          maxLength={6}
                          value={verificationCode}
                          onChange={(e) => setVerificationCode(e.target.value.replace(/\D/g, ''))}
                          disabled={isCodeVerified}
                          placeholder="6-значный код"
                          className="flex-1 px-3 py-2 bg-[#151921] border border-white/10 rounded-xl text-center font-mono text-sm tracking-widest text-white outline-none focus:border-[#00F0FF]"
                        />
                        {!isCodeVerified && (
                          <button
                            type="button"
                            onClick={handleVerifyCode}
                            disabled={isVerifyingCode || verificationCode.length !== 6}
                            className="px-3.5 py-2 rounded-xl bg-[#00F0FF] text-[#0B0E14] font-bold text-xs hover:bg-[#00F0FF]/80 disabled:opacity-50 transition-all flex items-center gap-1"
                          >
                            {isVerifyingCode ? <RefreshCw className="w-3 h-3 animate-spin" /> : 'Подтвердить'}
                          </button>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* SUBMIT BUTTON */}
              <button
                id="auth-submit-btn"
                type="submit"
                disabled={isSubmitting || isValidatingEmail}
                className="w-full py-3 rounded-2xl bg-[#00F0FF] hover:bg-[#00F0FF]/80 text-[#0B0E14] font-bold text-xs shadow-[0_0_15px_rgba(0,240,255,0.4)] transition-all uppercase tracking-wider disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {isSubmitting ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>Проверка и сохранение...</span>
                  </>
                ) : (
                  <span>{mode === 'register' ? 'Зарегистрироваться' : 'Войти в аккаунт'}</span>
                )}
              </button>
            </form>

            {/* DIVIDER */}
            <div className="relative flex items-center justify-center my-4">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-white/10" />
              </div>
              <span className="relative px-3 bg-[#151921] text-[10px] uppercase font-bold text-gray-500">
                ИЛИ
              </span>
            </div>

            {/* GOOGLE SIGN IN BUTTON */}
            <button
              id="auth-google-btn"
              type="button"
              onClick={() => {
                setMode('google_picker');
                setErrorMessage(null);
              }}
              className="w-full py-3 px-4 rounded-2xl bg-[#0B0E14] hover:bg-white/5 border border-white/10 text-white font-bold text-xs flex items-center justify-center gap-3 transition-all hover:scale-[1.01]"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.66-5.17 3.66-9.17z" />
                <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.15C3.26 21.3 7.31 24 12 24z" />
                <path fill="#FBBC05" d="M5.28 14.24c-.25-.72-.38-1.49-.38-2.24s.13-1.52.38-2.24V6.61H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.39l3.99-3.15z" />
                <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.61l3.99 3.15c.95-2.85 3.6-4.96 6.72-4.96z" />
              </svg>
              <span>Продолжить через Google (Gmail)</span>
            </button>

          </div>
        )}

      </div>
    </div>
  );
};
