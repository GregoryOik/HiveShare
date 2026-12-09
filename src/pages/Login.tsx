import React, { useState } from 'react';
import { Navigate, Link, useLocation } from 'react-router-dom';
import { useAuth } from '../lib/useAuth';
import {
  Mail,
  Lock,
  ArrowRight,
  Loader2,
  Eye,
  EyeOff,
  User,
  MapPin,
  Package,
  CheckCircle,
  Globe
} from 'lucide-react';
import OnboardingStepper from '../components/OnboardingStepper';

const EU_COUNTRIES = [
  'Austria', 'Belgium', 'Bulgaria', 'Croatia', 'Cyprus', 'Czech Republic',
  'Denmark', 'Estonia', 'Finland', 'France', 'Germany', 'Greece', 'Hungary',
  'Ireland', 'Italy', 'Latvia', 'Lithuania', 'Luxembourg', 'Malta',
  'Netherlands', 'Poland', 'Portugal', 'Romania', 'Slovakia', 'Slovenia',
  'Spain', 'Sweden'
];

export default function Login() {
  const [localError, setLocalError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [acceptedMarketing, setAcceptedMarketing] = useState(false);

  // Email/password state
  const [mode, setMode] = useState<'login' | 'signup' | 'reset'>('signup');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [shippingAddress, setShippingAddress] = useState('');
  const [zipCode, setZipCode] = useState('');
  const [country, setCountry] = useState('Greece');
  const [isZipValid, setIsZipValid] = useState<boolean | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [resetSent, setResetSent] = useState(false);

  const location = useLocation() as { state: { from?: { pathname: string }, tier?: string } };
  const { signInWithGoogle, signUp, signInWithEmail, resetPassword, user, profile, error: authError } = useAuth();

  const selectedTier = location.state?.tier;
  const estateHomeUrl =
    typeof window !== 'undefined' && window.location.hostname.startsWith('dashboard.')
      ? 'https://oikonomakos.gr/'
      : '/';

  React.useEffect(() => {
    if (authError) {
      setIsLoading(false);
      setLocalError(authError);
    }
  }, [authError]);

  if (user && profile) {
    const from = location.state?.from?.pathname || '/dashboard';
    if (profile.role === 'admin' && from === '/dashboard') {
      return <Navigate to="/admin" replace />;
    }
    return <Navigate to={from} replace />;
  }

  const handleGoogleLogin = async () => {
    if (!acceptedTerms) {
      setLocalError('You must accept the Terms & Conditions and Privacy Policy to continue.');
      return;
    }
    setLocalError('');
    setIsLoading(true);
    try {
      await signInWithGoogle();
    } catch (err: any) {
      setLocalError('Firebase Error: ' + (err.message || 'Failed to sign in with Google.'));
      setIsLoading(false);
    }
  };

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!acceptedTerms && mode !== 'reset') {
      setLocalError('You must accept the Terms & Conditions and Privacy Policy to continue.');
      return;
    }
    if (!email) {
      setLocalError('Please enter your email address.');
      return;
    }

    setLocalError('');
    setIsLoading(true);

    try {
      if (mode === 'reset') {
        await resetPassword(email);
        setResetSent(true);
        setIsLoading(false);
        return;
      }
      if (mode === 'signup') {
        if (password.length < 6) {
          setLocalError('Password must be at least 6 characters.');
          setIsLoading(false);
          return;
        }
        if (!fullName || !shippingAddress || !isZipValid) {
          setLocalError('Please provide your full name and a valid EU shipping address (including postcode).');
          setIsLoading(false);
          return;
        }
        await signUp(email, password, acceptedMarketing, fullName, `${shippingAddress}, ${zipCode}, ${country}`);
      } else {
        await signInWithEmail(email, password);
      }
    } catch (err: any) {
      const code = err?.code || '';
      if (code === 'auth/user-not-found') {
        setLocalError('No account found with this email. Try signing up instead.');
      } else if (code === 'auth/wrong-password' || code === 'auth/invalid-credential') {
        setLocalError('Incorrect password. Try again or reset it below.');
      } else if (code === 'auth/email-already-in-use') {
        setLocalError('This email is already registered. Try logging in instead.');
      } else if (code === 'auth/invalid-email') {
        setLocalError('Please enter a valid email address.');
      } else {
        setLocalError(err.message || 'Authentication failed. Please try again.');
      }
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-hive-bg text-[#1F140A] font-body grid grid-cols-1 lg:grid-cols-12 selection:bg-honey selection:text-[#140E08]">
      {/* Left Architectural Estate Panel */}
      <aside className="hidden lg:flex lg:col-span-5 bg-[#140E08] text-[#FAF7F0] p-12 border-r border-honey/20 relative flex-col justify-between overflow-hidden">
        <img
          src="/mani_landscape.png"
          alt="Taygetos and Mani mountain flora in Laconia"
          className="absolute inset-0 w-full h-full object-cover opacity-20"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#140E08]/80 via-[#140E08]/75 to-[#140E08]/95 pointer-events-none" />

        <div className="relative z-10">
          <a
            href={estateHomeUrl}
            className="inline-block font-display text-2xl tracking-wide text-[#FAF7F0] hover:text-honey transition-colors"
          >
            Oikonomakos <span className="text-honey font-body text-xs uppercase tracking-[0.25em] ml-1.5">· HiveShare</span>
          </a>
        </div>

        <div className="relative z-10 space-y-8 my-12">
          <div>
            <p className="text-[10px] uppercase tracking-[0.3em] text-honey font-semibold mb-3">
              Laconia Estate Portal
            </p>
            <h1 className="font-display text-3xl xl:text-4xl font-normal leading-tight text-[#FAF7F0] mb-4">
              Adopt an active colony along the Taygetos–Mani migration.
            </h1>
            <p className="text-sm text-[#FAF7F0]/70 leading-relaxed max-w-md">
              Follow your numbered wooden hive through three seasonal altitudes, verify every harvest batch by laboratory COA, and receive unheated raw honey sealed straight from Sparta.
            </p>
          </div>

          <div className="border-t border-[#FAF7F0]/15 divide-y divide-[#FAF7F0]/15">
            <div className="py-4 flex items-start gap-4">
              <span className="text-xs font-semibold tracking-[0.2em] text-honey pt-0.5">01</span>
              <div>
                <h3 className="text-xs uppercase tracking-[0.2em] text-[#FAF7F0] font-semibold mb-1">
                  Numbered Colony Guardianship
                </h3>
                <p className="text-xs text-[#FAF7F0]/65 leading-relaxed">
                  Private access to seasonal harvest dispatches, colony weight telemetry, and migratory station notes.
                </p>
              </div>
            </div>

            <div className="py-4 flex items-start gap-4">
              <span className="text-xs font-semibold tracking-[0.2em] text-honey pt-0.5">02</span>
              <div>
                <h3 className="text-xs uppercase tracking-[0.2em] text-[#FAF7F0] font-semibold mb-1">
                  Verified Unheated Allocation
                </h3>
                <p className="text-xs text-[#FAF7F0]/65 leading-relaxed">
                  Annual glass jars sealed in Sparta with traceable LOT numbers and accredited melissopalynological analysis.
                </p>
              </div>
            </div>

            <div className="py-4 flex items-start gap-4">
              <span className="text-xs font-semibold tracking-[0.2em] text-honey pt-0.5">03</span>
              <div>
                <h3 className="text-xs uppercase tracking-[0.2em] text-[#FAF7F0] font-semibold mb-1">
                  Direct EU Dispatch
                </h3>
                <p className="text-xs text-[#FAF7F0]/65 leading-relaxed">
                  Insured doorstep delivery across all 27 European Union member states directly from our Laconia estate.
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="relative z-10 pt-6 border-t border-[#FAF7F0]/15 flex items-center justify-between text-[10px] uppercase tracking-[0.25em] text-[#FAF7F0]/50">
          <span>Sparta · Peloponnese</span>
          <span>37.07° N · 22.43° E</span>
        </div>
      </aside>

      {/* Right Authentication Column */}
      <main className="lg:col-span-7 flex flex-col justify-center items-center px-5 py-10 sm:p-10 lg:p-14">
        <div className="w-full max-w-lg">
          {/* Mobile Header Wordmark */}
          <div className="lg:hidden text-center mb-8">
            <a
              href={estateHomeUrl}
              className="font-display text-2xl tracking-wide text-[#1F140A]"
            >
              Oikonomakos <span className="text-[#8C5E14] font-body text-xs uppercase tracking-[0.22em] ml-1">· HiveShare</span>
            </a>
          </div>

          {mode === 'signup' && (
            <div className="mb-8">
              <OnboardingStepper
                steps={[
                  { label: 'Sign Up', completed: false, active: true },
                  { label: 'Choose Plan', completed: false, active: false },
                  { label: 'Payment', completed: false, active: false },
                  { label: 'Hive Assigned', completed: false, active: false },
                  { label: 'Apiary Journal', completed: false, active: false },
                ]}
              />
            </div>
          )}

          {selectedTier && mode === 'signup' && (
            <div className="mb-6 p-4 bg-white border border-[#8C5E14]/35 text-left">
              <p className="text-[10px] text-[#8C5E14] font-semibold uppercase tracking-[0.22em] mb-1">
                Selected Guardianship
              </p>
              <p className="text-sm text-[#3A291C] leading-relaxed">
                Ready to adopt your <span className="text-[#1F140A] font-semibold capitalize">{selectedTier}</span> colony? Create your patron account below to continue.
              </p>
            </div>
          )}

          <div className="bg-white border border-[#2A1B0A]/15 p-7 sm:p-10">
            {/* Mode Tabs */}
            {mode !== 'reset' ? (
              <div className="grid grid-cols-2 border-b border-[#2A1B0A]/12 mb-8">
                <button
                  type="button"
                  onClick={() => {
                    setMode('signup');
                    setLocalError('');
                  }}
                  className={`pb-3.5 text-xs uppercase tracking-[0.2em] font-semibold border-b-2 transition-colors ${
                    mode === 'signup'
                      ? 'border-[#140E08] text-[#1F140A]'
                      : 'border-transparent text-[#7D623C] hover:text-[#1F140A]'
                  }`}
                >
                  Create Account
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMode('login');
                    setLocalError('');
                  }}
                  className={`pb-3.5 text-xs uppercase tracking-[0.2em] font-semibold border-b-2 transition-colors ${
                    mode === 'login'
                      ? 'border-[#140E08] text-[#1F140A]'
                      : 'border-transparent text-[#7D623C] hover:text-[#1F140A]'
                  }`}
                >
                  Sign In
                </button>
              </div>
            ) : (
              <div className="border-b border-[#2A1B0A]/12 pb-4 mb-8">
                <p className="text-[10px] uppercase tracking-[0.25em] text-[#8C5E14] font-semibold mb-1">
                  Account Recovery
                </p>
                <h2 className="text-2xl font-display text-[#1F140A]">
                  Reset Password
                </h2>
              </div>
            )}

            {localError && (
              <div className="bg-red-50 border border-red-300 text-red-800 text-xs p-3.5 mb-6 text-left leading-relaxed">
                {localError}
              </div>
            )}

            {resetSent && mode === 'reset' && (
              <div className="bg-hive-bg border border-[#8C5E14]/40 text-[#1F140A] text-xs p-3.5 mb-6 text-center">
                Password reset email sent. Please check your inbox.
              </div>
            )}

            {/* Email/Password Form */}
            <form onSubmit={handleEmailSubmit} className="space-y-4 mb-6">
              {mode === 'signup' && (
                <>
                  <div className="relative">
                    <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#7D623C]" />
                    <input
                      type="text"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Full Name"
                      className="w-full bg-hive-bg/50 border border-[#2A1B0A]/25 pl-10 pr-4 py-3 text-base sm:text-sm text-[#1F140A] focus:outline-none focus:border-honey transition-colors placeholder:text-[#7D623C]/60"
                      required={mode === 'signup'}
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="relative">
                      <MapPin className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#7D623C]" />
                      <input
                        type="text"
                        value={shippingAddress}
                        onChange={(e) => setShippingAddress(e.target.value)}
                        placeholder="Street & City"
                        className="w-full bg-hive-bg/50 border border-[#2A1B0A]/25 pl-10 pr-4 py-3 text-base sm:text-sm text-[#1F140A] focus:outline-none focus:border-honey transition-colors placeholder:text-[#7D623C]/60"
                        required={mode === 'signup'}
                      />
                    </div>
                    <div className="relative">
                      <Globe className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#7D623C]" />
                      <select
                        value={country}
                        onChange={(e) => setCountry(e.target.value)}
                        className="w-full bg-hive-bg/50 border border-[#2A1B0A]/25 pl-10 pr-4 py-3 text-base sm:text-sm text-[#1F140A] focus:outline-none focus:border-honey transition-colors appearance-none"
                      >
                        {EU_COUNTRIES.map((c) => (
                          <option key={c} value={c}>{c}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="relative">
                    <Package className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#7D623C]" />
                    <input
                      type="text"
                      value={zipCode}
                      onChange={(e) => {
                        const val = e.target.value.toUpperCase();
                        setZipCode(val);
                        setIsZipValid(val.length >= 3);
                      }}
                      placeholder="Postcode / ZIP"
                      className={`w-full bg-hive-bg/50 border pl-10 pr-28 py-3 text-base sm:text-sm text-[#1F140A] focus:outline-none transition-colors placeholder:text-[#7D623C]/60 ${
                        isZipValid === true
                          ? 'border-honey bg-honey/[0.04]'
                          : isZipValid === false && zipCode.length > 0
                          ? 'border-red-400'
                          : 'border-[#2A1B0A]/25 focus:border-honey'
                      }`}
                      required={mode === 'signup'}
                    />
                    {isZipValid === true && (
                      <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-1.5">
                        <span className="text-[9px] font-semibold text-[#9E6000] uppercase tracking-[0.18em]">
                          Verified EU
                        </span>
                        <CheckCircle className="w-4 h-4 text-[#9E6000]" />
                      </div>
                    )}
                  </div>
                </>
              )}

              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#7D623C]" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="your@email.com"
                  className="w-full bg-hive-bg/50 border border-[#2A1B0A]/25 pl-10 pr-4 py-3 text-base sm:text-sm text-[#1F140A] focus:outline-none focus:border-honey transition-colors placeholder:text-[#7D623C]/60"
                />
              </div>

              {mode !== 'reset' && (
                <div className="relative">
                  <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#7D623C]" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Password"
                    className="w-full bg-hive-bg/50 border border-[#2A1B0A]/25 pl-10 pr-10 py-3 text-base sm:text-sm text-[#1F140A] focus:outline-none focus:border-honey transition-colors placeholder:text-[#7D623C]/60"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#7D623C] hover:text-[#1F140A] transition-colors"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              )}

              {mode !== 'reset' && (
                <div className="text-left space-y-3 pt-2">
                  <label className="flex items-start gap-3 cursor-pointer group">
                    <div className="relative flex items-center justify-center mt-0.5 shrink-0">
                      <input
                        type="checkbox"
                        className="peer appearance-none w-4 h-4 border border-[#2A1B0A]/35 bg-white checked:bg-[#140E08] checked:border-[#140E08] transition-colors cursor-pointer"
                        checked={acceptedTerms}
                        onChange={(e) => setAcceptedTerms(e.target.checked)}
                      />
                      <svg
                        className="absolute w-3 h-3 text-[#FAF7F0] opacity-0 peer-checked:opacity-100 pointer-events-none"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="3"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <polyline points="20 6 9 17 4 12" />
                      </svg>
                    </div>
                    <span className="text-xs text-[#3A291C] group-hover:text-[#1F140A] transition-colors leading-relaxed">
                      I accept the{' '}
                      <Link to="/terms" className="text-[#8C5E14] underline underline-offset-4 hover:text-[#1F140A]">
                        Terms &amp; Conditions
                      </Link>{' '}
                      and{' '}
                      <Link to="/privacy" className="text-[#8C5E14] underline underline-offset-4 hover:text-[#1F140A]">
                        Privacy Policy
                      </Link>. *
                    </span>
                  </label>

                  <label className="flex items-start gap-3 cursor-pointer group">
                    <div className="relative flex items-center justify-center mt-0.5 shrink-0">
                      <input
                        type="checkbox"
                        className="peer appearance-none w-4 h-4 border border-[#2A1B0A]/35 bg-white checked:bg-[#140E08] checked:border-[#140E08] transition-colors cursor-pointer"
                        checked={acceptedMarketing}
                        onChange={(e) => setAcceptedMarketing(e.target.checked)}
                      />
                      <svg
                        className="absolute w-3 h-3 text-[#FAF7F0] opacity-0 peer-checked:opacity-100 pointer-events-none"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="3"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <polyline points="20 6 9 17 4 12" />
                      </svg>
                    </div>
                    <span className="text-xs text-[#3A291C] group-hover:text-[#1F140A] transition-colors leading-relaxed">
                      Keep me informed on seasonal harvest notes, colony migrations, and cellar allocations.
                    </span>
                  </label>
                </div>
              )}

              <button
                type="submit"
                disabled={isLoading || (!acceptedTerms && mode !== 'reset')}
                className="w-full bg-[#140E08] text-[#FAF7F0] py-3.5 text-xs uppercase tracking-[0.2em] font-semibold hover:bg-honey hover:text-[#140E08] transition-colors flex items-center justify-center gap-2 disabled:opacity-45 disabled:cursor-not-allowed mt-4"
              >
                {isLoading ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <ArrowRight className="w-4 h-4" />
                )}
                {mode === 'login' ? 'Sign In' : mode === 'signup' ? 'Create Account' : 'Send Reset Link'}
              </button>
            </form>

            {/* Secondary Mode Actions */}
            <div className="text-center space-y-2 mb-6">
              {mode === 'login' && (
                <button
                  type="button"
                  onClick={() => {
                    setMode('reset');
                    setLocalError('');
                    setResetSent(false);
                  }}
                  className="text-xs text-[#7D623C] hover:text-[#1F140A] underline underline-offset-4 transition-colors"
                >
                  Forgot your password?
                </button>
              )}
              {mode === 'reset' && (
                <button
                  type="button"
                  onClick={() => {
                    setMode('login');
                    setLocalError('');
                    setResetSent(false);
                  }}
                  className="text-xs text-[#7D623C] hover:text-[#1F140A] underline underline-offset-4 transition-colors"
                >
                  ← Back to sign in
                </button>
              )}
            </div>

            {mode !== 'reset' && (
              <>
                <div className="flex items-center gap-4 mb-6">
                  <div className="flex-1 h-px bg-[#2A1B0A]/12" />
                  <span className="text-[10px] uppercase tracking-[0.25em] text-[#7D623C]">or</span>
                  <div className="flex-1 h-px bg-[#2A1B0A]/12" />
                </div>

                <button
                  type="button"
                  onClick={handleGoogleLogin}
                  disabled={isLoading || !acceptedTerms}
                  className="w-full bg-white border border-[#2A1B0A]/25 text-[#1F140A] py-3.5 text-xs uppercase tracking-[0.2em] font-semibold hover:border-honey transition-colors flex items-center justify-center gap-3 disabled:opacity-45 disabled:cursor-not-allowed"
                >
                  <svg className="w-4 h-4" viewBox="0 0 24 24">
                    <path fill="currentColor" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                    <path fill="currentColor" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                    <path fill="currentColor" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                    <path fill="currentColor" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                  </svg>
                  Continue with Google
                </button>
              </>
            )}
          </div>

          <div className="mt-8 text-center text-xs text-[#7D623C]">
            <a href={estateHomeUrl} className="hover:text-[#1F140A] underline underline-offset-4 transition-colors">
              ← Back to Estate
            </a>
          </div>
        </div>
      </main>
    </div>
  );
}
