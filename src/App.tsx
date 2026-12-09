import React, { Suspense, lazy, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import Landing from './pages/Landing';
import Login from './pages/Login';

// Lazy load heavy/secondary routes
const Dashboard = lazy(() => import('./pages/Dashboard'));
const Admin = lazy(() => import('./pages/Admin'));
const Membership = lazy(() => import('./pages/Membership'));
const Settings = lazy(() => import('./pages/Settings'));
const Terms = lazy(() => import('./pages/Terms'));
const Privacy = lazy(() => import('./pages/Privacy'));
const Success = lazy(() => import('./pages/Success'));
const Cancel = lazy(() => import('./pages/Cancel'));
const Harvest = lazy(() => import('./pages/Harvest'));
const BuyHoney = lazy(() => import('./pages/BuyHoney'));
const VerifyBatch = lazy(() => import('./pages/VerifyBatch'));
const Wholesale = lazy(() => import('./pages/Wholesale'));
const NotFound = lazy(() => import('./pages/NotFound'));

import { AuthProvider, useAuth } from './lib/useAuth';
import { LanguageProvider } from './lib/useLanguage';
import { ErrorBoundary } from './components/ErrorBoundary';
import CookieConsent from './components/CookieConsent';

function RouteScrollAndTitle() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    const isWholesaleHost = window.location.hostname.startsWith('wholesale.');
    if (isWholesaleHost || pathname.startsWith('/wholesale')) {
      document.title = 'Oikonomakos Wholesale — Single-Origin Greek Honey B2B & Export';
    } else if (pathname.startsWith('/buy-honey')) {
      document.title = 'Single-Batch Raw Greek Honey Jars — Oikonomakos Apiaries';
    } else if (pathname.startsWith('/verify')) {
      document.title = 'Batch Provenance & Lab COA Registry — Oikonomakos Apiaries';
    } else if (pathname.startsWith('/dashboard') || window.location.hostname.startsWith('dashboard.')) {
      document.title = 'Apiary Journal — HiveShare';
    } else if (pathname.startsWith('/admin')) {
      document.title = 'Apiary Console — HiveShare CRM & Fleet';
    } else if (pathname.startsWith('/membership')) {
      document.title = 'Claim Your Colony — HiveShare Guardianship';
    } else {
      document.title = 'HiveShare — Own a Share of Real Beehives in Laconia, Greece';
    }
  }, [pathname]);

  useEffect(() => {
    if (hash) {
      const id = hash.slice(1);
      const scrollToTarget = () => {
        const el = document.getElementById(id);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth' });
          return true;
        }
        return false;
      };
      if (!scrollToTarget()) {
        const timer = setTimeout(scrollToTarget, 80);
        return () => clearTimeout(timer);
      }
      return;
    }
    window.scrollTo(0, 0);
  }, [pathname, hash]);

  return null;
}

function LoadingScreen() {
  return (
    <div className="min-h-screen bg-hive-bg text-[#2A1B0A] flex items-center justify-center">
      <div className="flex flex-col items-center gap-4">
        <div className="w-10 h-10 border-2 border-honey border-t-transparent rounded-full animate-spin"></div>
        <span className="text-[10px] uppercase tracking-[0.25em] text-[#7D623C] font-semibold">Loading...</span>
      </div>
    </div>
  );
}

function ProtectedRoute({ children, requireAdmin = false }: { children: React.ReactNode, requireAdmin?: boolean }) {
  const { user, profile, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return <LoadingScreen />;
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (requireAdmin && profile?.role !== 'admin') {
    return <Navigate to="/dashboard" replace />;
  }

  return <>{children}</>;
}

export default function App() {
  const hostname = window.location.hostname;
  const isDashboardSubdomain = hostname.startsWith('dashboard.');
  const isWholesaleSubdomain = hostname.startsWith('wholesale.');

  return (
    <ErrorBoundary>
      <AuthProvider>
        <LanguageProvider>
          <Router>
            <RouteScrollAndTitle />
            <Suspense fallback={<LoadingScreen />}>
              <Routes>
                {/* Dashboard Subdomain Routes */}
                {isDashboardSubdomain && <Route path="/" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />}
                {isDashboardSubdomain && <Route path="/dashboard" element={<Navigate to="/" replace />} />}

                {/* Wholesale B2B Subdomain Routes (wholesale.oikonomakos.gr) */}
                {isWholesaleSubdomain && <Route path="/" element={<Wholesale />} />}
                {isWholesaleSubdomain && <Route path="/wholesale" element={<Navigate to="/" replace />} />}
                
                {/* Standard Domain Routes */}
                {!isDashboardSubdomain && !isWholesaleSubdomain && <Route path="/" element={<Landing />} />}
                {!isDashboardSubdomain && <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />}

                {/* Shared Routes */}
                <Route path="/wholesale" element={<Wholesale />} />
                <Route path="/login" element={<Login />} />
                <Route path="/membership" element={
                  <ProtectedRoute>
                    <Membership />
                  </ProtectedRoute>
                } />
                <Route path="/admin" element={<Admin />} />
                <Route path="/terms" element={<Terms />} />
                <Route path="/privacy" element={<Privacy />} />
                <Route path="/success" element={<ProtectedRoute><Success /></ProtectedRoute>} />
                <Route path="/cancel" element={<ProtectedRoute><Cancel /></ProtectedRoute>} />
                <Route path="/harvest" element={<ProtectedRoute><Harvest /></ProtectedRoute>} />
                <Route path="/settings" element={<ProtectedRoute><Settings /></ProtectedRoute>} />
                <Route path="/buy-honey" element={<BuyHoney />} />
                <Route path="/verify" element={<VerifyBatch />} />
                <Route path="/verify/:batchId" element={<VerifyBatch />} />
                <Route path="*" element={<NotFound />} />
              </Routes>
            </Suspense>
            <CookieConsent />
          </Router>
        </LanguageProvider>
      </AuthProvider>
    </ErrorBoundary>
  );
}
