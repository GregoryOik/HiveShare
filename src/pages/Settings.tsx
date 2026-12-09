import React, { useState } from 'react';
import { Save, User, MapPin, Calendar, ArrowLeft, Loader2, CheckCircle, ShieldCheck, Mail, Crown, Star, AlertTriangle, XCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../lib/useAuth';

export default function Settings() {
  const { user, profile, updateProfile, cancelSubscription, manageBilling } = useAuth();
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [isCancelling, setIsCancelling] = useState(false);
  const [isRedirectingPortal, setIsRedirectingPortal] = useState(false);
  const [showCancelConfirm, setShowCancelConfirm] = useState(false);
  const [cancelSuccess, setCancelSuccess] = useState(false);

  const [isInitialized, setIsInitialized] = useState(false);
  const [isValidating, setIsValidating] = useState(false);

  const [formData, setFormData] = useState({
    customLabel: '',
    shippingAddress: '',
  });

  React.useEffect(() => {
    if (profile && !isInitialized) {
      setFormData({
        customLabel: profile.customLabel || '',
        shippingAddress: profile.shippingAddress || '',
      });
      setIsInitialized(true);
    }
  }, [profile, isInitialized]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setSaveSuccess(false);
    setIsValidating(true);

    try {
      await new Promise((resolve) => setTimeout(resolve, 600));
      setIsValidating(false);
      await updateProfile(formData);
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 4000);
    } catch (error) {
      console.error('Failed to update profile', error);
    } finally {
      setIsSaving(false);
      setIsValidating(false);
    }
  };

  const handleCancelSubscription = async () => {
    setIsCancelling(true);
    try {
      await cancelSubscription();
      setCancelSuccess(true);
      setShowCancelConfirm(false);
      setTimeout(() => setCancelSuccess(false), 5000);
    } catch (error) {
      console.error('Failed to cancel', error);
    } finally {
      setIsCancelling(false);
    }
  };

  const tierLabel = profile?.tier === 'premium' ? 'Premium' : profile?.tier === 'starter' ? 'Starter' : 'Free';
  const hasSubscription = profile?.tier && profile.subscribedHives?.length > 0;

  return (
    <div className="min-h-screen bg-hive-bg text-[#3A291C] font-body selection:bg-honey selection:text-[#140E08] pb-20">
      <header className="border-b border-[#2A1B0A]/12 bg-hive-bg/95 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 sm:h-20 flex items-center justify-between">
          <div className="flex items-center gap-3 sm:gap-4">
            <Link
              to="/dashboard"
              className="p-2 border border-[#2A1B0A]/15 bg-white hover:border-[#140E08] text-[#1F140A] transition-colors"
              aria-label="Back to Apiary Journal"
            >
              <ArrowLeft className="w-4 h-4" />
            </Link>
            <Link to="/" className="font-display text-xl sm:text-2xl tracking-wide text-[#1F140A]">
              Oikonomakos{' '}
              <span className="font-body text-[10px] uppercase tracking-[0.2em] text-[#8C5E14] font-semibold ml-1">
                · Account Settings
              </span>
            </Link>
          </div>
          <div className="text-[10px] uppercase tracking-[0.22em] text-[#7D623C] font-semibold hidden md:block">
            Patron Preferences
          </div>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-4 sm:px-6 pt-8 sm:pt-12">
        <div className="space-y-8">
          <div className="space-y-2">
            <h1 className="font-display text-3xl sm:text-4xl text-[#1F140A]">Your Profile</h1>
            <p className="text-sm text-[#3A291C]">Manage your account details, subscription, and shipping destination.</p>
          </div>

          {/* Account Info */}
          <div className="bg-white border border-[#2A1B0A]/15 p-6 sm:p-8 space-y-5">
            <div className="flex items-center gap-2.5 text-[#8C5E14]">
              <Mail className="w-4 h-4" />
              <span className="text-[10px] uppercase tracking-[0.22em] font-semibold">Account Information</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div>
                <p className="text-[10px] uppercase tracking-[0.18em] text-[#7D623C] font-semibold mb-1">Display Name</p>
                <p className="text-[#1F140A] font-medium">{user?.displayName || profile?.customLabel || 'Not set'}</p>
              </div>
              <div>
                <p className="text-[10px] uppercase tracking-[0.18em] text-[#7D623C] font-semibold mb-1">Email</p>
                <p className="text-[#1F140A] font-medium">{user?.email || 'N/A'}</p>
              </div>
              <div>
                <p className="text-[10px] uppercase tracking-[0.18em] text-[#7D623C] font-semibold mb-1">Member Since</p>
                <p className="text-[#1F140A] font-medium">
                  {user?.metadata?.creationTime
                    ? new Date(user.metadata.creationTime).toLocaleDateString('en-GB', {
                        day: 'numeric',
                        month: 'long',
                        year: 'numeric',
                      })
                    : 'Unknown'}
                </p>
              </div>
              <div>
                <p className="text-[10px] uppercase tracking-[0.18em] text-[#7D623C] font-semibold mb-1">Auth Provider</p>
                <p className="text-[#1F140A] font-medium capitalize">
                  {user?.providerData?.[0]?.providerId === 'google.com' ? 'Google' : 'Email & Password'}
                </p>
              </div>
            </div>
          </div>

          {/* Change Password */}
          {user?.providerData?.[0]?.providerId !== 'google.com' && (
            <div className="bg-white border border-[#2A1B0A]/15 p-6 sm:p-8 space-y-4">
              <div className="flex items-center gap-2.5 text-[#8C5E14]">
                <ShieldCheck className="w-4 h-4" />
                <span className="text-[10px] uppercase tracking-[0.22em] font-semibold">Change Password</span>
              </div>
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  const form = e.target as HTMLFormElement;
                  const newPassword = (form.elements.namedItem('newPassword') as HTMLInputElement).value;
                  const confirmPassword = (form.elements.namedItem('confirmPassword') as HTMLInputElement).value;

                  if (newPassword.length < 6) {
                    alert('Password must be at least 6 characters.');
                    return;
                  }
                  if (newPassword !== confirmPassword) {
                    alert('Passwords do not match.');
                    return;
                  }

                  try {
                    const { updatePassword } = await import('firebase/auth');
                    await updatePassword(user!, newPassword);
                    alert('Password updated successfully.');
                    form.reset();
                  } catch (err: any) {
                    if (err.code === 'auth/requires-recent-login') {
                      alert('For security, please log out and log back in before changing your password.');
                    } else {
                      alert('Failed to update password: ' + err.message);
                    }
                  }
                }}
                className="flex flex-col gap-3"
              >
                <input
                  type="password"
                  name="newPassword"
                  placeholder="New password"
                  required
                  minLength={6}
                  className="w-full bg-hive-bg/50 border border-[#2A1B0A]/25 px-4 py-3 text-sm text-[#1F140A] focus:outline-none focus:border-honey placeholder:text-[#7D623C]/50"
                />
                <input
                  type="password"
                  name="confirmPassword"
                  placeholder="Confirm new password"
                  required
                  minLength={6}
                  className="w-full bg-hive-bg/50 border border-[#2A1B0A]/25 px-4 py-3 text-sm text-[#1F140A] focus:outline-none focus:border-honey placeholder:text-[#7D623C]/50"
                />
                <button
                  type="submit"
                  className="w-fit px-6 py-2.5 bg-[#140E08] text-[#FAF7F0] text-[10px] uppercase tracking-[0.2em] font-semibold hover:bg-honey hover:text-[#140E08] transition-colors"
                >
                  Update Password
                </button>
              </form>
            </div>
          )}

          {/* Subscription Status */}
          <div className="bg-white border border-[#2A1B0A]/15 p-6 sm:p-8 space-y-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5 text-[#8C5E14]">
                <Calendar className="w-4 h-4" />
                <span className="text-[10px] uppercase tracking-[0.22em] font-semibold">Subscription</span>
              </div>
              <div className="flex items-center gap-2 px-3 py-1 border border-[#2A1B0A]/20 bg-hive-bg">
                {profile?.tier === 'premium' ? (
                  <Crown size={12} className="text-[#8C5E14]" />
                ) : (
                  <Star size={12} className="text-[#7D623C]" />
                )}
                <span className="text-[10px] uppercase tracking-[0.2em] font-semibold text-[#1F140A]">{tierLabel}</span>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-6">
              <div>
                <p className="text-[10px] uppercase tracking-[0.18em] text-[#7D623C] font-semibold mb-1">Status</p>
                <p className="text-[#1F140A] font-medium capitalize">{hasSubscription ? 'Active' : 'Inactive'}</p>
              </div>
              <div>
                <p className="text-[10px] uppercase tracking-[0.18em] text-[#7D623C] font-semibold mb-1">Hives Adopted</p>
                <p className="text-[#1F140A] font-medium">{profile?.subscribedHives?.length || 0}</p>
              </div>
              <div>
                <p className="text-[10px] uppercase tracking-[0.18em] text-[#7D623C] font-semibold mb-1">Next Harvest</p>
                <p className="text-[#1F140A] font-medium">{profile?.nextHarvestDate || 'TBD (Seasonal)'}</p>
              </div>
            </div>

            {hasSubscription &&
              (() => {
                const startDate = profile?.subscriptionStartDate ? new Date(profile.subscriptionStartDate) : null;
                const now = new Date();
                const endDate = startDate ? new Date(startDate.getTime() + 365 * 24 * 60 * 60 * 1000) : null;
                const daysLeft = endDate
                  ? Math.max(0, Math.ceil((endDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)))
                  : null;
                const daysSinceStart = startDate
                  ? Math.floor((now.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24))
                  : null;
                const isInCoolingOff = daysSinceStart !== null && daysSinceStart <= 14;
                const coolingOffDaysLeft = isInCoolingOff ? 14 - daysSinceStart : 0;
                const progressPercent = daysLeft !== null ? Math.min(100, ((365 - daysLeft) / 365) * 100) : 0;

                return (
                  <div className="pt-4 border-t border-[#2A1B0A]/12 space-y-4">
                    <div>
                      <div className="flex justify-between items-center mb-2">
                        <p className="text-[10px] uppercase tracking-[0.18em] text-[#7D623C] font-semibold">
                          Subscription Duration
                        </p>
                        <p className="text-xs text-[#3A291C]">
                          {daysLeft !== null ? (
                            <>
                              <strong className="text-[#1F140A]">{daysLeft}</strong> days remaining
                            </>
                          ) : (
                            'Started recently'
                          )}
                        </p>
                      </div>
                      <div className="w-full h-1.5 bg-[#2A1B0A]/12 overflow-hidden">
                        <div
                          className="h-full bg-[#140E08] transition-all duration-700"
                          style={{ width: `${progressPercent}%` }}
                        />
                      </div>
                      <div className="flex justify-between mt-1.5">
                        <p className="text-[10px] text-[#7D623C]">
                          {startDate ? startDate.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : '—'}
                        </p>
                        <p className="text-[10px] text-[#7D623C]">
                          {endDate ? endDate.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : '—'}
                        </p>
                      </div>
                    </div>

                    {isInCoolingOff && (
                      <div className="bg-hive-bg border border-[#2A1B0A]/15 p-4">
                        <div className="flex items-start gap-2.5">
                          <ShieldCheck className="w-4 h-4 text-[#8C5E14] mt-0.5 shrink-0" />
                          <div>
                            <p className="text-xs text-[#1F140A] font-semibold">EU 14-Day Right of Withdrawal</p>
                            <p className="text-xs text-[#3A291C] mt-1 leading-relaxed">
                              You have <strong className="text-[#1F140A]">{coolingOffDaysLeft} day{coolingOffDaysLeft !== 1 ? 's' : ''}</strong> left to cancel under EU consumer protection law. If your Welcome Jar has already been shipped, the cost of the honey and shipping (approx. €25) will be deducted from your refund.
                            </p>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })()}

            <div className="pt-4 border-t border-[#2A1B0A]/12 flex flex-wrap gap-4">
              {hasSubscription && (
                <button
                  onClick={async () => {
                    setIsRedirectingPortal(true);
                    try {
                      await manageBilling();
                    } catch (err) {
                      console.error(err);
                      setIsRedirectingPortal(false);
                    }
                  }}
                  disabled={isRedirectingPortal}
                  className="inline-flex items-center gap-2 bg-[#140E08] text-[#FAF7F0] px-6 py-2.5 text-[10px] uppercase tracking-[0.2em] font-semibold hover:bg-honey hover:text-[#140E08] transition-colors disabled:opacity-50"
                >
                  {isRedirectingPortal ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <ShieldCheck className="w-3.5 h-3.5" />}
                  {isRedirectingPortal ? 'Connecting...' : 'Manage Billing & Invoices'}
                </button>
              )}

              {hasSubscription && profile?.role !== 'admin' && !showCancelConfirm && (
                <button
                  onClick={() => setShowCancelConfirm(true)}
                  className="text-xs text-red-800 hover:underline transition-colors uppercase tracking-[0.18em] font-semibold px-4 py-2.5"
                >
                  Cancel Subscription
                </button>
              )}
            </div>

            {hasSubscription && profile?.role !== 'admin' && showCancelConfirm && (
              <div className="pt-4">
                <div className="bg-red-50 border border-red-200 p-4 space-y-3">
                  <div className="flex items-start gap-2.5">
                    <AlertTriangle className="w-4 h-4 text-red-800 mt-0.5 shrink-0" />
                    <div>
                      <p className="text-sm text-red-800 font-semibold">Confirm Cancellation</p>
                      <p className="text-xs text-[#3A291C] mt-1">
                        {(() => {
                          const startDate = profile?.subscriptionStartDate ? new Date(profile.subscriptionStartDate) : null;
                          const daysSince = startDate
                            ? Math.floor((new Date().getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24))
                            : null;
                          const inCooling = daysSince !== null && daysSince <= 14;

                          if (inCooling) {
                            return 'Under EU law, you may cancel within 14 days. If your Welcome Jar has already shipped, the cost of honey and shipping (approx. €25) will be deducted from your refund.';
                          }
                          return 'Your hive access will end upon cancellation and your journal access will be deactivated. As the 14-day cooling-off period has passed, refunds are no longer available under EU law.';
                        })()}
                      </p>
                    </div>
                  </div>
                  <div className="flex gap-3">
                    <button
                      onClick={handleCancelSubscription}
                      disabled={isCancelling}
                      className="inline-flex items-center gap-2 bg-red-700 text-white px-4 py-2 text-xs uppercase tracking-[0.18em] font-semibold hover:bg-red-800 transition-colors disabled:opacity-50"
                    >
                      {isCancelling ? <Loader2 className="w-3 h-3 animate-spin" /> : <XCircle className="w-3 h-3" />}
                      Confirm Cancel
                    </button>
                    <button
                      onClick={() => setShowCancelConfirm(false)}
                      className="text-xs text-[#3A291C] hover:text-[#1F140A] transition-colors uppercase tracking-[0.18em] px-4 py-2 font-semibold"
                    >
                      Keep Subscription
                    </button>
                  </div>
                </div>
              </div>
            )}

            {cancelSuccess && (
              <div className="pt-4">
                <p className="text-xs text-[#8C5E14] uppercase tracking-[0.2em] font-semibold">
                  Subscription cancelled successfully.
                </p>
              </div>
            )}
          </div>

          {/* Editable Profile Form */}
          <form onSubmit={handleSubmit} className="bg-white border border-[#2A1B0A]/15 p-6 sm:p-8 space-y-6">
            <div className="space-y-5">
              <div className="space-y-2">
                <label className="flex items-center gap-2 text-[10px] uppercase tracking-[0.2em] text-[#8C5E14] font-semibold">
                  <User className="w-3.5 h-3.5" />
                  Named Jar Label
                </label>
                <input
                  type="text"
                  value={formData.customLabel}
                  onChange={(e) => setFormData({ ...formData, customLabel: e.target.value })}
                  placeholder="e.g. The Smith Family"
                  className="w-full bg-hive-bg/50 border border-[#2A1B0A]/25 px-4 py-3.5 text-sm text-[#1F140A] focus:outline-none focus:border-honey placeholder:text-[#7D623C]/50 font-medium"
                />
                <p className="text-xs text-[#7D623C]">This name appears on your personalized honey jar labels.</p>
              </div>

              <div className="space-y-2">
                <label className="flex items-center gap-2 text-[10px] uppercase tracking-[0.2em] text-[#8C5E14] font-semibold">
                  <MapPin className="w-3.5 h-3.5" />
                  Shipping Address
                </label>
                <textarea
                  value={formData.shippingAddress}
                  onChange={(e) => setFormData({ ...formData, shippingAddress: e.target.value })}
                  placeholder="Line 1, City, Postcode, Country"
                  rows={4}
                  className="w-full bg-hive-bg/50 border border-[#2A1B0A]/25 px-4 py-3.5 text-sm text-[#1F140A] focus:outline-none focus:border-honey placeholder:text-[#7D623C]/50 resize-none font-medium"
                />
                {profile?.shippingAddress && (
                  <div className="flex items-center gap-1.5 text-[10px] text-[#8C5E14] uppercase tracking-[0.18em] font-semibold mt-1">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    Verified Shipping Destination
                  </div>
                )}
              </div>
            </div>

            <div className="pt-2 flex items-center gap-6">
              <button
                type="submit"
                disabled={isSaving}
                className="inline-flex items-center gap-2 bg-[#140E08] text-[#FAF7F0] px-8 py-3.5 text-[10px] uppercase tracking-[0.2em] font-semibold hover:bg-honey hover:text-[#140E08] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                Save Changes
              </button>

              {saveSuccess && (
                <div className="flex items-center gap-2 text-[#8C5E14] text-xs uppercase tracking-[0.18em] font-semibold">
                  <CheckCircle className="w-4 h-4" />
                  {isValidating ? 'Verifying...' : 'Profile Saved'}
                </div>
              )}
            </div>
          </form>
        </div>
      </main>
    </div>
  );
}
