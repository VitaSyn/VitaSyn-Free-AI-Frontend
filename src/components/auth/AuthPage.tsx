import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useAuth as useClerkAuth, useUser } from '@clerk/react';
import { useSignIn } from '@clerk/react/legacy';
import { Eye, EyeOff, LogIn, Sparkles, ExternalLink, KeyRound, Smartphone, Mail, ArrowLeft } from 'lucide-react';
import { siApple } from 'simple-icons';
import { useThemeLanguage } from '../../context/ThemeLanguageContext';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/useToast';
import { getInternalErrorMessage, getServerErrorMessage, logClientError } from '../../utils/errorHandling';
import { BrandLogo } from '../common/BrandLogo';

type AuthMode = 'login' | 'register' | 'forgot';
type ForgotStep = 1 | 2 | 3 | 4;

function isPhoneLogin(value: string) {
  return /^\d+$/.test(value.trim());
}

function isValidLoginEmail(value: string) {
  const email = value.trim();
  if (email.length > 254) return false;
  const [local, domain, ...extra] = email.split('@');
  if (
    extra.length > 0 ||
    !local ||
    local.length > 64 ||
    local.startsWith('.') ||
    local.endsWith('.') ||
    local.includes('..') ||
    !/^[A-Za-z0-9.!#$%&'*+/=?^_`{|}~-]+$/.test(local)
  ) {
    return false;
  }
  const labels = domain?.split('.') || [];
  return labels.length >= 2 && labels.every(
    (label) => label.length <= 63 && /^[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?$/.test(label)
  ) && (labels.at(-1)?.length || 0) >= 2;
}

function positiveSeconds(value: unknown): number {
  return typeof value === 'number' && Number.isFinite(value) && value > 0
    ? Math.ceil(value)
    : 0;
}

function formatWait(seconds: number): string {
  return seconds >= 3600 ? `${Math.ceil(seconds / 3600)}h` : `${seconds}s`;
}

export const AuthPage: React.FC = () => {
  const { t, apiUrl, language, toggleLanguage } = useThemeLanguage();
  const { login } = useAuth();
  const { notify } = useToast();
  const { getToken } = useClerkAuth();
  const { isLoaded: isSignInLoaded, signIn } = useSignIn();
  const { isSignedIn, user: clerkUser } = useUser();
  const isClerkConfigured = Boolean(import.meta.env.VITE_CLERK_PUBLISHABLE_KEY);

  const [mode, setMode] = useState<AuthMode>('login');
  const [forgotStep, setForgotStep] = useState<ForgotStep>(1);
  const [loading, setLoading] = useState(false);
  const setError = useCallback((message: string) => {
    if (message) notify(message, 'error');
  }, [notify]);
  const setSuccess = useCallback((message: string) => {
    if (message) notify(message, 'success');
  }, [notify]);
  const [showPass, setShowPass] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const getApiErrorMessage = (status: number, data: { message?: string }, fallback: string) => {
    if (status >= 500) {
      logClientError('Authentication server error', { status, response: data });
      return getServerErrorMessage(language);
    }
    return data.message || fallback;
  };

  // Login form
  const [loginInput, setLoginInput] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [resendSeconds, setResendSeconds] = useState(0);
  const [resendBlockedSeconds, setResendBlockedSeconds] = useState(0);
  const [verificationBlockedSeconds, setVerificationBlockedSeconds] = useState(0);
  const clerkSyncing = useRef(false);
  const syncedClerkUser = useRef('');
  const [clerkSyncAttempt, setClerkSyncAttempt] = useState(0);

  // Register form
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regAge, setRegAge] = useState('');
  const [regSex, setRegSex] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regConfirm, setRegConfirm] = useState('');

  // Forgot password form
  const [forgotEmail, setForgotEmail] = useState('');
  const [last4Digits, setLast4Digits] = useState('');
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');

  useEffect(() => {
    if (resendSeconds <= 0 && resendBlockedSeconds <= 0 && verificationBlockedSeconds <= 0) return;
    const timer = window.setTimeout(() => {
      setResendSeconds((seconds) => Math.max(0, seconds - 1));
      setResendBlockedSeconds((seconds) => Math.max(0, seconds - 1));
      setVerificationBlockedSeconds((seconds) => Math.max(0, seconds - 1));
    }, 1000);
    return () => window.clearTimeout(timer);
  }, [resendSeconds, resendBlockedSeconds, verificationBlockedSeconds]);

  useEffect(() => {
    let cancelled = false;
    const loadOtpStatus = async () => {
      try {
        const response = await fetch(`${apiUrl}/api/auth/otp/status`);
        const data = await response.json();
        if (!response.ok || !data.success) throw new Error('Could not load OTP status.');
        if (cancelled) return;
        const resendBlocked = positiveSeconds(data.resendBlockedSeconds);
        const verificationBlocked = positiveSeconds(data.verificationBlockedSeconds);
        setResendBlockedSeconds(resendBlocked);
        setVerificationBlockedSeconds(verificationBlocked);
        if (resendBlocked > 0) notify(t.otpResendBlocked, 'info');
        if (verificationBlocked > 0) notify(t.otpVerificationPaused, 'info');
      } catch (err) {
        logClientError('OTP status check failed', err);
      }
    };
    void loadOtpStatus();
    return () => {
      cancelled = true;
    };
  }, [apiUrl, notify, t.otpResendBlocked, t.otpVerificationPaused]);

  const applyOtpRestriction = (data: { code?: string; retryAfterSeconds?: number }) => {
    const retryAfter = positiveSeconds(data.retryAfterSeconds);
    if (data.code === 'OTP_RESEND_LIMIT') {
      setResendBlockedSeconds(retryAfter);
    } else if (data.code === 'OTP_IP_LOCKED') {
      setVerificationBlockedSeconds(retryAfter);
    }
  };

  useEffect(() => {
    if (!isSignedIn || !clerkUser || clerkSyncing.current || syncedClerkUser.current === clerkUser.id) return;

    clerkSyncing.current = true;
    setLoading(true);
    const exchangeClerkSession = async () => {
      try {
        const sessionToken = await getToken();
        if (!sessionToken) throw new Error('Could not verify your social sign-in. Please try again.');
        const response = await fetch(`${apiUrl}/api/auth/google/session`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ sessionToken }),
        });
        const data = await response.json();
        if (!response.ok || !data.success) {
          logClientError('Social sign-in verification failed', data);
          throw new Error('Social sign-in verification failed.');
        }
        syncedClerkUser.current = clerkUser.id;
        login(data.user, data.token);
        notify(t.loginSuccess, 'success');
      } catch (err) {
        logClientError('Social sign-in failed', err);
        setError(getInternalErrorMessage(language));
      } finally {
        clerkSyncing.current = false;
        setLoading(false);
      }
    };

    void exchangeClerkSession();
  }, [apiUrl, clerkSyncAttempt, clerkUser, getToken, isSignedIn, language, login, notify, setError, t.loginSuccess]);

  // Switch modes
  const changeMode = (m: AuthMode) => {
    setMode(m);
    setError('');
    setSuccess('');
    setForgotStep(1);
    setForgotEmail('');
    setLast4Digits('');
    setOtp('');
    setNewPassword('');
    setConfirmNewPassword('');
  };

  // 1. Handle Login
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (resendBlockedSeconds > 0 || verificationBlockedSeconds > 0 || (otpSent && resendSeconds > 0)) {
      notify(
        verificationBlockedSeconds > 0
          ? t.otpVerificationPaused
          : resendBlockedSeconds > 0 ? t.otpResendBlocked : `${t.resendIn} ${resendSeconds}s`,
        'info'
      );
      return;
    }
    const identifier = loginInput.trim();
    const isPhone = isPhoneLogin(identifier);
    if (
      (isPhone && !/^\d{10}$/.test(identifier)) ||
      (!isPhone && !isValidLoginEmail(identifier))
    ) {
      setError(isPhone
        ? t.invalidPhone
        : language === 'ta' ? 'சரியான மின்னஞ்சல் முகவரியை உள்ளிடவும்.' : 'Enter a valid email address.');
      return;
    }
    setLoading(true);
    setError('');
    setSuccess('');
    try {
      const res = await fetch(`${apiUrl}/api/auth/otp/send`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identifier }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        applyOtpRestriction(data);
        setError(getApiErrorMessage(res.status, data, isPhone ? t.invalidPhone : t.invalidOtp));
        return;
      }
      setOtp('');
      setOtpSent(true);
      setResendSeconds(120);
      const resendBlocked = positiveSeconds(data.resendBlockedSeconds);
      if (resendBlocked > 0) {
        setResendBlockedSeconds(resendBlocked);
        notify(t.otpResendBlocked, 'info');
      }
      setSuccess(isPhone
        ? t.otpSent
        : language === 'ta' ? 'OTP உங்கள் மின்னஞ்சலுக்கு அனுப்பப்பட்டது.' : 'OTP sent to your email.');
    } catch (err) {
      logClientError('OTP request failed', err);
      setError(getServerErrorMessage(language));
    } finally {
      setLoading(false);
    }
  };

  const handleOtpVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    if (verificationBlockedSeconds > 0) {
      notify(t.otpVerificationPaused, 'info');
      return;
    }
    const identifier = loginInput.trim();
    if (!/^\d{6}$/.test(otp.trim())) {
      setError(t.invalidOtp);
      return;
    }
    setLoading(true);
    setError('');
    try {
      const response = await fetch(`${apiUrl}/api/auth/otp/verify`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identifier, code: otp.trim() }),
      });
      const data = await response.json();
      if (response.ok && data.success) {
        login(data.user, data.token);
        notify(t.loginSuccess, 'success');
      } else {
        applyOtpRestriction(data);
        setError(getApiErrorMessage(response.status, data, t.invalidOtp));
      }
    } catch (err) {
      logClientError('OTP verification failed', err);
      setError(getServerErrorMessage(language));
    } finally {
      setLoading(false);
    }
  };

  const handleSocialSignIn = async (strategy: 'oauth_google' | 'oauth_apple') => {
    if (!isSignInLoaded) return;
    if (isSignedIn) {
      if (clerkSyncing.current) return;
      setError('');
      setClerkSyncAttempt((attempt) => attempt + 1);
      return;
    }
    setLoading(true);
    setError('');
    try {
      await signIn.authenticateWithRedirect({
        strategy,
        redirectUrl: `${window.location.origin}/sso-callback`,
        redirectUrlComplete: window.location.origin,
      });
    } catch (err) {
      logClientError('Social sign-in initiation failed', err);
      setError(getInternalErrorMessage(language));
      setLoading(false);
    }
  };

  // 2. Handle Register
  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!regName || !regEmail || !regPhone || !regAge || !regSex || !regPassword || !regConfirm) {
      setError(t.fillAllFields);
      return;
    }
    if (regPassword.length < 12) {
      setError(language === 'ta'
        ? 'கடவுச்சொல் குறைந்தது 12 எழுத்துகள் இருக்க வேண்டும்.'
        : 'Use a password with at least 12 characters.');
      return;
    }
    if (regPassword !== regConfirm) {
      setError(t.passwordMismatch);
      return;
    }
    setLoading(true);
    setError('');
    try {
      const res = await fetch(`${apiUrl}/api/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: regName.trim(),
          email: regEmail.trim().toLowerCase(),
          phone: regPhone.trim(),
          age: Number(regAge),
          sex: regSex,
          password: regPassword,
          confirmPassword: regConfirm,
        }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        login(data.user, data.token);
        notify(t.loginSuccess, 'success');
      } else {
        if (data.code === 'EMAIL_EXISTS') {
          setError(t.userAlreadyExistsTryLogin);
        } else {
          setError(getApiErrorMessage(res.status, data, t.fillAllFields));
        }
      }
    } catch (err) {
      logClientError('Registration failed', err);
      setError(getServerErrorMessage(language));
    } finally {
      setLoading(false);
    }
  };

  // 3. Handle Forgot Password - Step 1: Verify Email
  const handleVerifyEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!forgotEmail.trim()) {
      setError(t.fillAllFields);
      return;
    }
    setLoading(true);
    setError('');
    try {
      const res = await fetch(`${apiUrl}/api/auth/forgot-password/verify-email`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: forgotEmail.trim().toLowerCase() }),
      });
      const data = await res.json();
      if (data.success) {
        setForgotStep(2);
      } else {
        setError(getApiErrorMessage(res.status, data, t.userEmailNotFound));
      }
    } catch (err) {
      logClientError('Forgot-password email check failed', err);
      setError(getServerErrorMessage(language));
    } finally {
      setLoading(false);
    }
  };

  // 4. Handle Forgot Password - Step 2: Verify Phone (Last 4 Digits) & Send 5-Minute OTP
  const handleVerifyPhone = async (e: React.FormEvent) => {
    e.preventDefault();
    if (resendBlockedSeconds > 0 || verificationBlockedSeconds > 0) {
      notify(
        verificationBlockedSeconds > 0 ? t.otpVerificationPaused : t.otpResendBlocked,
        'info'
      );
      return;
    }
    if (!last4Digits.trim() || last4Digits.trim().length !== 4) {
      setError(language === 'ta' ? '4-இலக்க எண்ணை சரியாக உள்ளிடவும்.' : 'Please enter 4 digits.');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const res = await fetch(`${apiUrl}/api/auth/forgot-password/verify-phone`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: forgotEmail.trim().toLowerCase(), last4Digits: last4Digits.trim() }),
      });
      const data = await res.json();
      if (data.success) {
        setSuccess(language === 'ta' ? '6-இலக்க OTP உங்கள் மின்னஞ்சலுக்கு அனுப்பப்பட்டது (5 நிமிடங்களுக்கு செல்லுபடியாகும்).' : '6-digit OTP sent to your registered email (valid for 5 minutes).');
        setForgotStep(3);
      } else {
        applyOtpRestriction(data);
        setError(getApiErrorMessage(res.status, data, t.invalidMobile));
      }
    } catch (err) {
      logClientError('Forgot-password phone verification failed', err);
      setError(getServerErrorMessage(language));
    } finally {
      setLoading(false);
    }
  };

  // 5. Handle Forgot Password - Step 3: Verify OTP
  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (verificationBlockedSeconds > 0) {
      notify(t.otpVerificationPaused, 'info');
      return;
    }
    if (!otp.trim() || otp.trim().length !== 6) {
      setError(language === 'ta' ? '6-இலக்க OTP-ஐ உள்ளிடவும்.' : 'Please enter the 6-digit OTP.');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const res = await fetch(`${apiUrl}/api/auth/forgot-password/verify-otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: forgotEmail.trim().toLowerCase(), otp: otp.trim() }),
      });
      const data = await res.json();
      if (data.success) {
        setError('');
        setSuccess(language === 'ta' ? 'OTP சரிபார்க்கப்பட்டது. புதிய கடவுச்சொல்லை உள்ளிடவும்.' : 'OTP verified! Enter your new password.');
        setForgotStep(4);
      } else {
        applyOtpRestriction(data);
        setError(getApiErrorMessage(res.status, data, t.invalidOtp));
      }
    } catch (err) {
      logClientError('Forgot-password OTP verification failed', err);
      setError(getServerErrorMessage(language));
    } finally {
      setLoading(false);
    }
  };

  // 6. Handle Forgot Password - Step 4: Reset Password
  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (verificationBlockedSeconds > 0) {
      notify(t.otpVerificationPaused, 'info');
      return;
    }
    if (!newPassword || !confirmNewPassword) {
      setError(t.fillAllFields);
      return;
    }
    if (newPassword !== confirmNewPassword) {
      setError(t.passwordMismatch);
      return;
    }
    if (newPassword.length < 12) {
      setError(language === 'ta'
        ? 'கடவுச்சொல் குறைந்தது 12 எழுத்துகள் இருக்க வேண்டும்.'
        : 'Use a password with at least 12 characters.');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const res = await fetch(`${apiUrl}/api/auth/forgot-password/reset-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: forgotEmail.trim().toLowerCase(),
          otp: otp.trim(),
          newPassword,
          confirmPassword: confirmNewPassword,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setSuccess(t.passwordUpdatedSuccess);
        setTimeout(() => {
          changeMode('login');
        }, 1800);
      } else {
        applyOtpRestriction(data);
        setError(getApiErrorMessage(res.status, data, t.invalidOtp));
      }
    } catch (err) {
      logClientError('Password reset failed', err);
      setError(getServerErrorMessage(language));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="h-[100dvh] flex flex-col overflow-hidden bg-slate-50 text-slate-900">
      {/* Top Bar */}
      <div className="page-fit-band flex items-center justify-between px-4 sm:px-6 py-2.5 border-b border-slate-200 bg-white">
        <BrandLogo size="md" />
        <div>
          <button
            onClick={toggleLanguage}
            className="text-xs font-semibold px-3 py-2 rounded-lg border border-slate-200 bg-white text-slate-700 hover:border-blue-300 hover:bg-blue-50 transition-colors"
          >
            {language === 'en' ? 'தமிழ்' : 'EN'}
          </button>
        </div>
      </div>

      {/* Main Container — the form scrolls internally so the top bar stays put */}
      <div className="flex-1 min-h-0 flex items-start sm:items-center justify-center p-3 sm:p-4 overflow-y-auto">
        <div className={`w-full ${mode === 'login' ? 'max-w-sm' : 'max-w-md'} my-auto`}>
          {/* Header Title */}
          <div className="text-center mb-4">
            <div className="inline-flex items-center gap-2 px-3 py-0.5 rounded-full bg-blue-400/15 border border-blue-400/30 text-blue-700 text-[11px] font-semibold mb-2">
              <Sparkles className="w-3.5 h-3.5" />
              <span>{t.freeAiTag}</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 leading-tight">
              {mode === 'login' ? t.loginTitle : mode === 'register' ? t.registerTitle : t.forgotTitle}
            </h1>
            <p className="text-[11px] text-slate-700 mt-1">
              {mode === 'login' ? t.loginSubtitle : mode === 'register' ? t.registerSubtitle : t.forgotSubtitle}
            </p>
          </div>

          {/* Form Card */}
          <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 shadow-sm">
            {/* Phone number or email sign-in */}
            {mode === 'login' && (
              <div className="space-y-4">
                <form onSubmit={handleLogin} className="space-y-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      {t.phoneNumberLabel}
                    </label>
                    <input
                      type="text"
                      autoComplete="username"
                      value={loginInput}
                      onChange={(e) => {
                        setLoginInput(e.target.value);
                        setOtpSent(false);
                        setOtp('');
                        setSuccess('');
                      }}
                      placeholder={t.phoneNumberPlaceholder}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 placeholder-slate-400 text-sm focus:outline-hidden focus:border-blue-500 transition-colors"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={loading || !loginInput.trim() || resendBlockedSeconds > 0 || verificationBlockedSeconds > 0 || (otpSent && resendSeconds > 0)}
                    className="w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm shadow-sm transition-all flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer"
                  >
                    {loading ? <span className="animate-spin">⏳</span> : <Smartphone className="w-4 h-4" />}
                    <span>
                      {resendBlockedSeconds > 0 && otpSent
                        ? `${t.resendIn} ${formatWait(resendBlockedSeconds)}`
                        : otpSent && resendSeconds > 0
                          ? `${t.resendIn} ${resendSeconds}s`
                          : otpSent ? t.resendOtp : t.sendOtp}
                    </span>
                  </button>
                </form>

                {otpSent && (
                  <form onSubmit={handleOtpVerify} className="space-y-3 border-t border-slate-200 pt-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1.5" htmlFor="login-otp">
                        {t.enterOtpLabel}
                      </label>
                      <input
                        id="login-otp"
                        type="text"
                        inputMode="numeric"
                        autoComplete="one-time-code"
                        value={otp}
                        onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                        placeholder={t.otpPlaceholder}
                        maxLength={6}
                        className="w-full px-3.5 py-2.5 text-center text-lg font-bold font-mono tracking-widest rounded-xl border border-slate-200 bg-slate-50 text-slate-900 placeholder-slate-400 focus:outline-hidden focus:border-blue-500 transition-colors"
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={loading || verificationBlockedSeconds > 0 || otp.length !== 6}
                      className="w-full py-3 rounded-xl bg-blue-600 text-white font-bold text-sm transition-colors disabled:opacity-50"
                    >
                      {loading ? '...' : <><LogIn className="inline w-4 h-4 mr-2" />{t.verifyOtp}</>}
                    </button>
                  </form>
                )}

                <div className="flex items-center gap-3 text-[10px] font-semibold text-slate-600">
                  <span className="h-px flex-1 bg-slate-100 " />
                  <span>{t.or}</span>
                  <span className="h-px flex-1 bg-slate-100 " />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  {isClerkConfigured ? (
                    <button
                      type="button"
                      onClick={() => void handleSocialSignIn('oauth_google')}
                      disabled={loading}
                      aria-label={t.signInWithGoogle}
                      className="flex min-w-0 w-full items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-3 py-3 text-sm font-semibold text-slate-800 transition-colors hover:bg-slate-50 disabled:opacity-60 "
                    >
                      <span aria-hidden="true" className="shrink-0 font-bold">G</span>
                      <span>Google</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled
                      title={t.googleSignInUnavailable}
                      aria-label={t.googleSignInUnavailable}
                      className="flex min-w-0 w-full items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-3 py-3 text-sm font-semibold text-slate-600 opacity-60 "
                    >
                      <span aria-hidden="true" className="shrink-0 font-bold">G</span>
                      <span>Google</span>
                    </button>
                  )}
                  {isClerkConfigured ? (
                    <button
                      type="button"
                      onClick={() => void handleSocialSignIn('oauth_apple')}
                      disabled={loading}
                      aria-label={t.signInWithApple}
                      className="flex min-w-0 w-full items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-3 py-3 text-sm font-semibold text-slate-800 transition-colors hover:bg-slate-50 disabled:opacity-60 "
                    >
                      <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                        <path d={siApple.path} />
                      </svg>
                      <span>Apple</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled
                      title={t.appleSignInUnavailable}
                      aria-label={t.appleSignInUnavailable}
                      className="flex min-w-0 w-full items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-3 py-3 text-sm font-semibold text-slate-600 opacity-60 "
                    >
                      <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                        <path d={siApple.path} />
                      </svg>
                      <span>Apple</span>
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* 2. REGISTER FORM */}
            {mode === 'register' && (
              <form onSubmit={handleRegister} className="space-y-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {t.nameLabel}
                  </label>
                  <input
                    type="text"
                    value={regName}
                    onChange={(e) => setRegName(e.target.value)}
                    placeholder={t.namePlaceholder}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 placeholder-slate-400 text-sm focus:outline-hidden focus:border-blue-500 transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {t.emailLabel}
                  </label>
                  <input
                    type="email"
                    value={regEmail}
                    onChange={(e) => setRegEmail(e.target.value)}
                    placeholder={t.emailPlaceholder}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 placeholder-slate-400 text-sm focus:outline-hidden focus:border-blue-500 transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {t.phoneLabel}
                  </label>
                  <input
                    type="tel"
                    value={regPhone}
                    onChange={(e) => setRegPhone(e.target.value)}
                    placeholder={t.phonePlaceholder}
                    maxLength={15}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 placeholder-slate-400 text-sm focus:outline-hidden focus:border-blue-500 transition-colors"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      {t.ageLabel}
                    </label>
                    <input
                      type="number"
                      value={regAge}
                      onChange={(e) => setRegAge(e.target.value)}
                      placeholder={t.agePlaceholder}
                      min={1}
                      max={120}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 placeholder-slate-400 text-sm focus:outline-hidden focus:border-blue-500 transition-colors"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      {t.sexLabel}
                    </label>
                    <select
                      value={regSex}
                      onChange={(e) => setRegSex(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 text-sm focus:outline-hidden focus:border-blue-500 transition-colors"
                    >
                      <option value="">—</option>
                      <option value="male">{t.sexMale}</option>
                      <option value="female">{t.sexFemale}</option>
                      <option value="other">{t.sexOther}</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {t.passwordLabel}
                  </label>
                  <div className="relative">
                    <input
                      type={showPass ? 'text' : 'password'}
                      value={regPassword}
                      onChange={(e) => setRegPassword(e.target.value)}
                      placeholder={t.passwordPlaceholder}
                      minLength={12}
                      maxLength={72}
                      className="w-full px-3.5 py-2.5 pr-10 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 placeholder-slate-400 text-sm focus:outline-hidden focus:border-blue-500 transition-colors"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPass((v) => !v)}
                      className="absolute right-3 top-2.5 text-slate-600 hover:text-slate-700 "
                    >
                      {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {t.confirmPasswordLabel}
                  </label>
                  <div className="relative">
                    <input
                      type={showConfirm ? 'text' : 'password'}
                      value={regConfirm}
                      onChange={(e) => setRegConfirm(e.target.value)}
                      placeholder={t.confirmPasswordPlaceholder}
                      minLength={12}
                      maxLength={72}
                      className="w-full px-3.5 py-2.5 pr-10 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 placeholder-slate-400 text-sm focus:outline-hidden focus:border-blue-500 transition-colors"
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirm((v) => !v)}
                      className="absolute right-3 top-2.5 text-slate-600 hover:text-slate-700 "
                    >
                      {showConfirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm shadow-sm transition-all flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer"
                >
                  {loading ? <span className="animate-spin">⏳</span> : <Sparkles className="w-4 h-4" />}
                  <span>{t.registerBtn}</span>
                </button>

                <p className="text-center text-xs text-slate-700 pt-2">
                  <button
                    type="button"
                    onClick={() => changeMode('login')}
                    className="text-blue-700 hover:underline font-semibold"
                  >
                    {t.goToLogin}
                  </button>
                </p>
              </form>
            )}

            {/* 3. FORGOT PASSWORD (4-STEP VERIFICATION FLOW) */}
            {mode === 'forgot' && (
              <div className="space-y-4">
                {/* Step indicators */}
                <div className="flex items-center justify-center gap-2 mb-3">
                  {[1, 2, 3, 4].map((s) => (
                    <div
                      key={s}
                      className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold ${forgotStep === s
 ? 'bg-blue-600 text-white ring-2 ring-blue-400/40'
 : forgotStep > s
 ? 'bg-blue-600 text-white'
 : 'bg-slate-100 text-slate-600'
 }`}
                    >
                      {forgotStep > s ? '✓' : s}
                    </div>
                  ))}
                </div>

                {/* STEP 1: Enter Email ID */}
                {forgotStep === 1 && (
                  <form onSubmit={handleVerifyEmail} className="space-y-4">
                    <div className="text-xs text-slate-700 font-medium">
                      {t.forgotStep1Title}
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                        {t.emailLabel}
                      </label>
                      <div className="relative">
                        <input
                          type="email"
                          value={forgotEmail}
                          onChange={(e) => setForgotEmail(e.target.value)}
                          placeholder={t.emailPlaceholder}
                          className="w-full px-3.5 py-2.5 pl-9 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 placeholder-slate-400 text-sm focus:outline-hidden focus:border-blue-500 transition-colors"
                        />
                        <Mail className="w-4 h-4 text-slate-600 absolute left-3 top-3" />
                      </div>
                    </div>
                    <button
                      type="submit"
                      disabled={loading || resendBlockedSeconds > 0 || verificationBlockedSeconds > 0}
                      className="w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm shadow-md transition-all cursor-pointer disabled:opacity-60"
                    >
                      {loading ? '...' : language === 'ta' ? 'மின்னஞ்சலை சரிபார்க்கவும்' : 'Verify Email'}
                    </button>
                  </form>
                )}

                {/* STEP 2: Confirm phone ownership without exposing stored digits */}
                {forgotStep === 2 && (
                  <form onSubmit={handleVerifyPhone} className="space-y-4">
                    <div className="p-3 rounded-xl bg-blue-500/10 border border-blue-500/20 text-xs">
                      <div className="text-slate-700 font-medium">
                        {t.phoneRecoveryPrompt}
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                        {t.phoneLast4Label}
                      </label>
                      <div className="relative">
                        <input
                          type="text"
                          value={last4Digits}
                          onChange={(e) => setLast4Digits(e.target.value.replace(/\D/g, '').slice(0, 4))}
                          placeholder={t.phoneLast4Placeholder}
                          maxLength={4}
                          className="w-full px-3.5 py-2.5 pl-9 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 placeholder-slate-400 text-sm font-mono tracking-wider focus:outline-hidden focus:border-blue-500 transition-colors"
                        />
                        <Smartphone className="w-4 h-4 text-slate-600 absolute left-3 top-3" />
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={loading || resendBlockedSeconds > 0 || verificationBlockedSeconds > 0}
                      className="w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm shadow-md transition-all cursor-pointer disabled:opacity-60"
                    >
                      {loading ? '...' : t.verifyPhoneBtn}
                    </button>
                  </form>
                )}

                {/* STEP 3: Enter 6-digit OTP received via email */}
                {forgotStep === 3 && (
                  <form onSubmit={handleVerifyOtp} className="space-y-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                        {t.enterOtpLabel}
                      </label>
                      <div className="relative">
                        <input
                          type="text"
                          value={otp}
                          onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                          placeholder={t.otpPlaceholder}
                          maxLength={6}
                          className="w-full px-3.5 py-2.5 pl-9 text-center text-lg font-bold font-mono tracking-widest rounded-xl border border-slate-200 bg-slate-50 text-slate-900 placeholder-slate-400 focus:outline-hidden focus:border-blue-500 transition-colors"
                        />
                        <KeyRound className="w-4 h-4 text-slate-600 absolute left-3 top-3.5" />
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={loading || verificationBlockedSeconds > 0}
                      className="w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm shadow-md transition-all cursor-pointer disabled:opacity-60"
                    >
                      {loading ? '...' : t.verifyOtpBtn}
                    </button>
                  </form>
                )}

                {/* STEP 4: Set New Password & Confirm Password */}
                {forgotStep === 4 && (
                  <form onSubmit={handleResetPassword} className="space-y-3.5">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                        {t.newPasswordLabel}
                      </label>
                      <div className="relative">
                        <input
                          type={showPass ? 'text' : 'password'}
                          value={newPassword}
                          onChange={(e) => setNewPassword(e.target.value)}
                          placeholder={t.newPasswordPlaceholder}
                          minLength={12}
                          maxLength={72}
                          className="w-full px-3.5 py-2.5 pr-10 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 placeholder-slate-400 text-sm focus:outline-hidden focus:border-blue-500 transition-colors"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPass((v) => !v)}
                          className="absolute right-3 top-2.5 text-slate-600 hover:text-slate-700 "
                        >
                          {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                        {t.confirmNewPasswordLabel}
                      </label>
                      <div className="relative">
                        <input
                          type={showConfirm ? 'text' : 'password'}
                          value={confirmNewPassword}
                          onChange={(e) => setConfirmNewPassword(e.target.value)}
                          placeholder={t.confirmNewPasswordPlaceholder}
                          minLength={12}
                          maxLength={72}
                          className="w-full px-3.5 py-2.5 pr-10 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 placeholder-slate-400 text-sm focus:outline-hidden focus:border-blue-500 transition-colors"
                        />
                        <button
                          type="button"
                          onClick={() => setShowConfirm((v) => !v)}
                          className="absolute right-3 top-2.5 text-slate-600 hover:text-slate-700 "
                        >
                          {showConfirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={loading || verificationBlockedSeconds > 0}
                      className="w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm shadow-md transition-all cursor-pointer disabled:opacity-60"
                    >
                      {loading ? '...' : t.resetPasswordBtn}
                    </button>
                  </form>
                )}

                {/* Back to login button */}
                <div className="pt-2 text-center">
                  <button
                    type="button"
                    onClick={() => changeMode('login')}
                    className="text-xs text-slate-700 hover:text-blue-700 inline-flex items-center gap-1 font-semibold"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    <span>{t.backToLogin}</span>
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Company footer */}
          <div className="mt-4 text-center text-xs text-slate-600 ">
            <a
              href="https://vitasyn.in/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 hover:text-blue-700 transition-colors"
            >
              <span>{t.companyName}</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};
