import React, { useState, useEffect, Component, ErrorInfo, ReactNode } from 'react';
import { ThemeProvider } from './context/ThemeContext.js';
import { AuthProvider, useAuth } from './context/AuthContext.js';
import { Navbar } from './components/layout/Navbar.js';
import { DashboardLayout } from './components/layout/DashboardLayout.js';
import { LandingPage } from './pages/LandingPage.js';
import { LoginPage } from './pages/LoginPage.js';
import { RegisterPage } from './pages/RegisterPage.js';
import { ForgotPasswordPage } from './pages/ForgotPasswordPage.js';
import { ResetPasswordPage } from './pages/ResetPasswordPage.js';
import { DashboardOverview } from './pages/DashboardOverview.js';
import { NewRoastPage } from './pages/NewRoastPage.js';
import { RoastReportPage } from './pages/RoastReportPage.js';
import { HistoryPage } from './pages/HistoryPage.js';
import { SettingsPage } from './pages/SettingsPage.js';
import { AlertCircle, RefreshCw, Flame } from 'lucide-react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  error?: Error;
}

class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Unhandled UI Error caught by ErrorBoundary:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center p-4 bg-[#FAFAF9] dark:bg-[#111111] text-[#171717] dark:text-[#F5F5F5]">
          <div className="max-w-md w-full p-6 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#191919] shadow-lg text-center space-y-4">
            <div className="w-12 h-12 mx-auto rounded-xl bg-orange-500/10 text-orange-500 flex items-center justify-center">
              <Flame className="w-6 h-6" />
            </div>
            <div className="space-y-1">
              <h2 className="text-lg font-bold text-neutral-900 dark:text-neutral-100">
                Application Recovered
              </h2>
              <p className="text-xs text-neutral-600 dark:text-neutral-400">
                {this.state.error?.message || 'A transient display error occurred.'}
              </p>
            </div>
            <div className="flex gap-2 justify-center pt-2">
              <button
                type="button"
                onClick={() => {
                  this.setState({ hasError: false, error: undefined });
                  window.location.href = '/';
                }}
                className="flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-orange-500 hover:bg-orange-600 rounded-lg transition-colors cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Return to Home</span>
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

function AppContent() {
  const { user, loading } = useAuth();
  const [route, setRoute] = useState<string>(() => {
    if (typeof window !== 'undefined') {
      const path = window.location.pathname.replace(/^\//, '') || 'landing';
      if (path.startsWith('roast/')) {
        return 'roast-detail';
      }
      if (
        [
          'dashboard',
          'roast-new',
          'history',
          'settings',
          'login',
          'register',
          'forgot-password',
          'reset-password',
        ].includes(path)
      ) {
        return path;
      }
    }
    return 'landing';
  });

  const [activeAnalysisId, setActiveAnalysisId] = useState<string | null>(() => {
    if (typeof window !== 'undefined') {
      const path = window.location.pathname.replace(/^\//, '');
      if (path.startsWith('roast/')) {
        return path.replace('roast/', '');
      }
    }
    return null;
  });

  const [resetToken, setResetToken] = useState<string>('');

  // Handle URL history state synchronization
  useEffect(() => {
    const handlePopState = () => {
      const path = window.location.pathname.replace(/^\//, '') || 'landing';
      if (path.startsWith('roast/')) {
        const id = path.replace('roast/', '');
        setActiveAnalysisId(id);
        setRoute('roast-detail');
      } else {
        setRoute(path);
      }
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const navigateTo = (newRoute: string, analysisId?: string) => {
    if (analysisId) {
      setActiveAnalysisId(analysisId);
    }
    setRoute(newRoute);

    try {
      const targetPath = analysisId
        ? `/roast/${analysisId}`
        : newRoute === 'landing'
        ? '/'
        : `/${newRoute}`;
      if (window.location.pathname !== targetPath) {
        window.history.pushState({}, '', targetPath);
      }
    } catch (e) {
      // Safe fallback if history API restricted in sandbox
    }

    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#FAFAF9] dark:bg-[#111111] text-neutral-500">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-2 border-orange-500 border-t-transparent rounded-full animate-spin" />
          <span className="text-xs font-mono">Initializing Roast My Code...</span>
        </div>
      </div>
    );
  }

  // Protected route check
  const isProtected = ['dashboard', 'roast-new', 'roast-detail', 'history', 'settings'].includes(
    route
  );

  if (isProtected && !user) {
    return (
      <div className="min-h-screen bg-[#FAFAF9] dark:bg-[#111111]">
        <Navbar onNavigate={navigateTo} currentRoute="login" />
        <LoginPage onNavigate={navigateTo} />
      </div>
    );
  }

  // Dashboard workspace views
  if (isProtected && user) {
    let breadcrumbs = ['Dashboard'];
    let pageComponent = <DashboardOverview onNavigate={navigateTo} />;

    if (route === 'roast-new') {
      breadcrumbs = ['Dashboard', 'Roast Studio'];
      pageComponent = <NewRoastPage onNavigate={navigateTo} />;
    } else if (route === 'roast-detail') {
      breadcrumbs = [
        'Dashboard',
        'History',
        activeAnalysisId ? `#${activeAnalysisId.slice(0, 10)}` : 'Report',
      ];
      pageComponent = (
        <RoastReportPage
          analysisId={activeAnalysisId || 'roast_sample_001'}
          onNavigate={navigateTo}
        />
      );
    } else if (route === 'history') {
      breadcrumbs = ['Dashboard', 'Analysis History'];
      pageComponent = <HistoryPage onNavigate={navigateTo} />;
    } else if (route === 'settings') {
      breadcrumbs = ['Dashboard', 'Account Settings'];
      pageComponent = <SettingsPage onNavigate={navigateTo} />;
    }

    return (
      <DashboardLayout currentRoute={route} onNavigate={navigateTo} breadcrumbs={breadcrumbs}>
        {pageComponent}
      </DashboardLayout>
    );
  }

  // Public views (Landing, Login, Register, Forgot Password, Reset Password)
  return (
    <div className="min-h-screen bg-[#FAFAF9] dark:bg-[#111111]">
      <Navbar onNavigate={navigateTo} currentRoute={route} />
      <main>
        {route === 'landing' && <LandingPage onNavigate={navigateTo} />}
        {route === 'login' && <LoginPage onNavigate={navigateTo} />}
        {route === 'register' && <RegisterPage onNavigate={navigateTo} />}
        {route === 'forgot-password' && (
          <ForgotPasswordPage onNavigate={navigateTo} onSetResetToken={setResetToken} />
        )}
        {route === 'reset-password' && (
          <ResetPasswordPage onNavigate={navigateTo} initialToken={resetToken} />
        )}
      </main>
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider>
        <AuthProvider>
          <AppContent />
        </AuthProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}
