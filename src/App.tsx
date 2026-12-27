import React, { useState, useEffect } from 'react';
import { AuthenticateWithRedirectCallback } from '@clerk/react';
import { ThemeLanguageProvider, useThemeLanguage } from './context/ThemeLanguageContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import { useToast } from './context/useToast';
import { authenticatedFetch } from './api/authenticatedFetch';
import { Sidebar } from './components/layout/Sidebar';
import { Header } from './components/layout/Header';
import { WelcomeView } from './components/welcome/WelcomeView';
import { HairAssessment } from './components/hair/HairAssessment';
import { EyeAssessment } from './components/eye/EyeAssessment';
import { HistoryModal } from './components/history/HistoryModal';
import { AuthPage } from './components/auth/AuthPage';
import { getServerErrorMessage, logClientError } from './utils/errorHandling';

const ProfileCompletionModal: React.FC<{ token: string }> = ({ token }) => {
  const { apiUrl, language } = useThemeLanguage();
  const { login } = useAuth();
  const { notify } = useToast();
  const copy = language === 'ta'
    ? {
      title: 'உங்கள் சுயவிவரத்தை முடிக்கவும்',
      description: 'டாஷ்போர்டைத் தொடர உங்கள் பெயர் மற்றும் வயதைச் சேர்க்கவும்.',
      name: 'பெயர்',
      age: 'வயது',
      submit: 'சமர்ப்பிக்கவும்',
      saving: 'சேமிக்கப்படுகிறது...',
      invalid: 'உங்கள் பெயரையும் 1 முதல் 120 வரையிலான சரியான வயதையும் உள்ளிடவும்.',
      failed: 'சுயவிவரத்தைச் சேமிக்க முடியவில்லை. மீண்டும் முயற்சிக்கவும்.',
    }
    : {
      title: 'Complete your profile',
      description: 'Add your name and age to continue to your dashboard.',
      name: 'Name',
      age: 'Age',
      submit: 'Submit',
      saving: 'Saving...',
      invalid: 'Enter your name and a valid age from 1 to 120.',
      failed: 'Could not save your profile. Please try again.',
    };
  const [name, setName] = useState('');
  const [age, setAge] = useState('');
  const [loading, setLoading] = useState(false);
  const setError = (message: string) => {
    if (message) notify(message, 'error');
  };
  const parsedAge = Number(age);
  const isProfileValid = Boolean(
    name.trim() &&
    Number.isInteger(parsedAge) &&
    parsedAge >= 1 &&
    parsedAge <= 120
  );

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!isProfileValid) {
      setError(copy.invalid);
      return;
    }

    setLoading(true);
    setError('');
    try {
      const response = await authenticatedFetch(apiUrl, `${apiUrl}/api/auth/profile`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ name: name.trim(), age: parsedAge }),
      });
      const data = await response.json();
      if (!response.ok || !data.success) {
        throw new Error(data.message || copy.failed);
      }
      login(data.user, data.token);
    } catch (err) {
      logClientError('Profile completion failed', err);
      setError(getServerErrorMessage(language));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="profile-completion-title"
        className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl "
      >
        <h2 id="profile-completion-title" className="text-xl font-bold text-slate-900 ">
          {copy.title}
        </h2>
        <p className="mt-2 text-sm text-slate-700 ">
          {copy.description}
        </p>
        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label htmlFor="profile-name" className="mb-1.5 block text-sm font-semibold text-slate-700 ">
              {copy.name}
            </label>
            <input
              id="profile-name"
              type="text"
              autoComplete="name"
              maxLength={80}
              required
              value={name}
              onChange={(event) => setName(event.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-3 text-slate-900 outline-none transition-colors focus:border-blue-500 "
            />
          </div>
          <div>
            <label htmlFor="profile-age" className="mb-1.5 block text-sm font-semibold text-slate-700 ">
              {copy.age}
            </label>
            <input
              id="profile-age"
              type="number"
              min={1}
              max={120}
              step={1}
              required
              value={age}
              onChange={(event) => setAge(event.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-3 text-slate-900 outline-none transition-colors focus:border-blue-500 "
            />
          </div>
          <button
            type="submit"
            disabled={loading || !isProfileValid}
            className="w-full rounded-xl bg-blue-600 py-3 text-sm font-bold text-white shadow-sm transition-all disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading ? copy.saving : copy.submit}
          </button>
        </form>
      </section>
    </div>
  );
};

const AgeNoticeModal: React.FC<{ onAccept: () => void }> = ({ onAccept }) => {
  const { language } = useThemeLanguage();
  const copy = language === 'ta'
    ? {
      title: 'வயது தொடர்பான முக்கிய எச்சரிக்கை',
      description: '18 வயது அல்லது அதற்கு மேற்பட்டவர்கள் இந்தப் பரிசோதனையை பெரியவர்களாக மேற்கொள்ள வேண்டும். 18 வயதிற்குக் குறைவானவர்கள் பெற்றோர் அல்லது பாதுகாவலரின் ஒப்புதலுடன் மட்டுமே மேற்கொள்ளலாம்.',
      accept: 'நான் ஒப்புக்கொள்கிறேன்',
    }
    : {
      title: 'Important age warning',
      description: 'Anyone aged 18 or older (18+) should take this test as an adult. If you are under 18, you may take the test only with a parent or guardian’s consent.',
      accept: 'I agree',
    };

  return (
    <section
      role="dialog"
      aria-modal="true"
      aria-labelledby="age-notice-title"
      className="w-full max-w-md rounded-2xl border border-blue-300 bg-white p-6 shadow-2xl "
    >
      <h2 id="age-notice-title" className="text-xl font-bold text-slate-900 ">
        {copy.title}
      </h2>
      <p className="mt-3 text-sm leading-6 text-slate-700 ">
        {copy.description}
      </p>
      <button
        type="button"
        onClick={onAccept}
        className="mt-6 w-full rounded-xl bg-blue-600 py-3 text-sm font-bold text-white shadow-sm transition-all"
      >
        {copy.accept}
      </button>
    </section>
  );
};

const AppContent: React.FC = () => {
  const { isAuthenticated, user, token, hasAcceptedAgeNotice, acceptAgeNotice } = useAuth();
  const [currentTab, setCurrentTab] = useState<'welcome' | 'hair' | 'eye' | 'history'>('welcome');
  // Auto-collapse sidebar on mobile and tablet screens (< 1024px)
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  // Handle responsive resize (e.g. tablet orientation change)
  useEffect(() => {
    let timeoutId: ReturnType<typeof setTimeout>;
    const handleResize = () => {
      clearTimeout(timeoutId);
      timeoutId = setTimeout(() => {
        if (window.innerWidth >= 1024) {
          setIsSidebarOpen(false);
        }
      }, 150);
    };

    window.addEventListener('resize', handleResize);
    return () => {
      window.removeEventListener('resize', handleResize);
      clearTimeout(timeoutId);
    };
  }, []);

  if (window.location.pathname === '/sso-callback') {
    return <AuthenticateWithRedirectCallback />;
  }

  // Show auth page if not logged in
  if (!isAuthenticated) {
    return <AuthPage />;
  }

  if (user?.profileComplete === false && token) {
    return (
      <div className="flex h-[100dvh] w-screen items-center justify-center overflow-hidden bg-slate-50">
        <ProfileCompletionModal token={token} />
      </div>
    );
  }

  return (
    <div className="flex min-h-[100dvh] w-full bg-slate-50 text-slate-900">
      {/* ChatGPT-style Collapsible Sidebar */}
      <Sidebar
        currentTab={currentTab}
        setCurrentTab={setCurrentTab}
        isOpen={isSidebarOpen}
        setIsOpen={setIsSidebarOpen}
        onNewAssessment={() => setCurrentTab('welcome')}
      />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Header */}
        <Header
          currentTab={currentTab}
          onOpenMobileSidebar={() => setIsSidebarOpen(true)}
        />

        <main className="relative flex-1 min-w-0 px-3 py-4 sm:px-5 sm:py-5 lg:px-7 lg:py-6">
          {currentTab === 'welcome' && (
            <WelcomeView
              onStartHair={() => setCurrentTab('hair')}
              onStartEye={() => setCurrentTab('eye')}
            />
          )}
          {currentTab === 'hair' && <HairAssessment />}
          {currentTab === 'eye' && <EyeAssessment />}
          {currentTab === 'history' && <HistoryModal />}
          {!hasAcceptedAgeNotice && (
            <div className="absolute inset-0 z-20 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
              <AgeNoticeModal onAccept={() => {
                setCurrentTab('welcome');
                acceptAgeNotice();
              }} />
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

const App: React.FC = () => {
  return (
    <ThemeLanguageProvider>
      <ToastProvider>
        <AuthProvider>
          <AppContent />
        </AuthProvider>
      </ToastProvider>
    </ThemeLanguageProvider>
  );
};

export default App;
