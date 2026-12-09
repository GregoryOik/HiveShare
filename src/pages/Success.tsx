import React, { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { CheckCircle, ArrowRight, Package, Award, Star, Compass } from 'lucide-react';
import { useAuth } from '../lib/useAuth';
import { db } from '../lib/firebase';
import { doc, updateDoc, arrayUnion, collection, query, where, getDocs } from 'firebase/firestore';
import CertificateModal from '../components/CertificateModal';
import Footer from '../components/Footer';

export default function Success() {
  const [searchParams] = useSearchParams();
  const { user, profile } = useAuth();
  const [isFulfilling, setIsFulfilling] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [claimedId, setClaimedId] = useState<string | null>(null);
  const [hasAttempted, setHasAttempted] = useState(false);
  const [showCertModal, setShowCertModal] = useState(false);
  const tier = searchParams.get('tier') || 'starter';
  const isGift = searchParams.get('is_gift') === 'true';

  const [giftSaved, setGiftSaved] = useState(false);
  const [giftData, setGiftData] = useState({ recipientName: '', customMessage: '' });

  const handleSaveGift = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !claimedId) return;
    try {
      await updateDoc(doc(db, 'hives', claimedId), {
        'metadata.isGift': true,
        'metadata.giftRecipient': giftData.recipientName,
        'metadata.giftMessage': giftData.customMessage,
        'metadata.giftPurchasedBy': user.uid,
      });
      setGiftSaved(true);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    if (!user || hasAttempted) return;
    const fulfill = async () => {
      setHasAttempted(true);
      try {
        const q = query(collection(db, 'hives'), where('status', '==', 'available'));
        const snap = await getDocs(q);
        if (snap.empty) {
          setError('No hives available. Our beekeeper will manually assign one soon.');
          setIsFulfilling(false);
          return;
        }
        const hiveId = snap.docs[0].id;
        setClaimedId(hiveId);
        await updateDoc(doc(db, 'hives', hiveId), {
          status: 'occupied',
          sponsorId: user.uid,
          sponsorEmail: user.email,
          tier: tier,
          assignedAt: new Date().toISOString(),
          'metadata.isGift': isGift,
        });
        await updateDoc(doc(db, 'users', user.uid), {
          isSubscribed: true,
          subscriptionTier: tier,
          currentHiveId: hiveId,
          subscribedHives: arrayUnion(hiveId),
          lastSubscriptionAt: new Date().toISOString(),
        });

        const { sendEmail, emailTemplates } = await import('../lib/email');
        if (user.email) {
          const tierDisplayName =
            tier === 'premium' ? 'Premium Patron' : tier === 'corporate' ? 'Corporate Sanctum' : 'Starter Guardianship';
          const recipientName = profile?.fullName || user.displayName || 'Guardian';
          const shippingStr = profile?.shippingAddress
            ? `${profile.shippingAddress}${profile.city ? `, ${profile.city}` : ''}${profile.country ? `, ${profile.country}` : ''}`
            : 'Pending address entry in portal';

          sendEmail(emailTemplates.welcome(user.email, recipientName, tierDisplayName, hiveId)).catch(console.error);
          sendEmail(emailTemplates.assignment(user.email, hiveId, 'Mani, Peloponnese')).catch(console.error);
          sendEmail(emailTemplates.adminNewGuardianAlert(recipientName, user.email, tierDisplayName, shippingStr)).catch(
            console.error
          );
        }

        setIsFulfilling(false);
      } catch (err: any) {
        setError(err.message);
        setIsFulfilling(false);
      }
    };
    fulfill();
  }, [user, profile, tier, hasAttempted, isGift]);

  return (
    <div className="min-h-screen bg-hive-bg text-[#1F140A] flex flex-col font-body selection:bg-honey selection:text-[#140E08]">
      <header className="border-b border-[#2A1B0A]/12 bg-hive-bg/95 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 h-16 sm:h-20 flex items-center justify-between">
          <Link to="/" className="font-display text-xl sm:text-2xl tracking-wide text-[#1F140A]">
            Oikonomakos{' '}
            <span className="font-body text-[10px] uppercase tracking-[0.22em] text-[#8C5E14] font-semibold ml-1.5">
              · Guardianship
            </span>
          </Link>
        </div>
      </header>

      <main className="flex-1 max-w-4xl mx-auto px-5 sm:px-6 pt-12 pb-20 w-full text-center">
        <div className="space-y-10">
          <div className="bg-white border border-[#2A1B0A]/15 p-8 sm:p-14 space-y-8">
            <div className="w-14 h-14 border border-[#2A1B0A]/15 bg-hive-bg flex items-center justify-center mx-auto">
              <CheckCircle className="w-7 h-7 text-[#8C5E14]" />
            </div>

            <div className="space-y-3">
              <h2 className="text-[10px] uppercase tracking-[0.3em] text-[#8C5E14] font-semibold">
                Official Guardianship Registration
              </h2>
              <h1 className="font-display text-4xl sm:text-6xl text-[#1F140A] tracking-tight leading-none">
                Guardian Confirmed
              </h1>
            </div>

            <div className="pt-6 border-t border-[#2A1B0A]/12 max-w-lg mx-auto">
              <p className="text-sm text-[#3A291C] leading-relaxed">
                Your guardianship is now active. Your patronage sustains an active colony of native Greek honey bees in Laconia and secures your seasonal harvests.
              </p>
            </div>

            {!isFulfilling && !error && (
              <div className="pt-6 border-t border-[#2A1B0A]/12 grid grid-cols-1 sm:grid-cols-3 gap-6 text-center max-w-xl mx-auto">
                <div>
                  <span className="text-[9px] uppercase tracking-[0.2em] text-[#7D623C] font-semibold block mb-1">
                    Hive Number
                  </span>
                  <span className="text-xl font-display text-[#1F140A]">#{claimedId}</span>
                </div>
                <div className="sm:border-x sm:border-[#2A1B0A]/12">
                  <span className="text-[9px] uppercase tracking-[0.2em] text-[#7D623C] font-semibold block mb-1">
                    Apiary Region
                  </span>
                  <span className="text-xl font-display text-[#1F140A]">Peloponnese</span>
                </div>
                <div>
                  <span className="text-[9px] uppercase tracking-[0.2em] text-[#7D623C] font-semibold block mb-1">
                    Status
                  </span>
                  <span className="text-xl font-display text-[#8C5E14]">Active</span>
                </div>
              </div>
            )}

            {error && (
              <div className="p-4 bg-hive-bg border border-[#8C5E14]/35 text-xs text-[#3A291C] max-w-md mx-auto">
                {error}
              </div>
            )}
          </div>

          <div className="max-w-xl mx-auto space-y-8">
            {isGift && !isFulfilling && !error && (
              <div className="bg-white border border-[#2A1B0A]/15 p-7 text-left space-y-5">
                <div className="flex items-center gap-2.5 text-[#8C5E14]">
                  <Star size={16} />
                  <span className="text-[10px] uppercase tracking-[0.24em] font-semibold">Personalize Gift Dedication</span>
                </div>
                {!giftSaved ? (
                  <form onSubmit={handleSaveGift} className="space-y-4">
                    <input
                      type="text"
                      placeholder="Recipient's Name"
                      required
                      value={giftData.recipientName}
                      onChange={(e) => setGiftData({ ...giftData, recipientName: e.target.value })}
                      className="w-full bg-hive-bg/50 border border-[#2A1B0A]/25 px-4 py-3 text-sm text-[#1F140A] focus:border-honey outline-none"
                    />
                    <textarea
                      placeholder="Dedication message (optional)"
                      rows={3}
                      value={giftData.customMessage}
                      onChange={(e) => setGiftData({ ...giftData, customMessage: e.target.value })}
                      className="w-full bg-hive-bg/50 border border-[#2A1B0A]/25 px-4 py-3 text-sm text-[#1F140A] focus:border-honey outline-none resize-none"
                    />
                    <button
                      type="submit"
                      className="w-full py-3.5 bg-[#140E08] text-[#FAF7F0] text-[10px] uppercase font-semibold tracking-[0.2em] hover:bg-honey hover:text-[#140E08] transition-colors"
                    >
                      Save Gift Dedication
                    </button>
                  </form>
                ) : (
                  <div className="py-6 text-center bg-hive-bg border border-[#2A1B0A]/15">
                    <CheckCircle className="w-6 h-6 text-[#8C5E14] mx-auto mb-2" />
                    <p className="text-[10px] uppercase font-semibold text-[#1F140A] tracking-[0.2em]">
                      Gift Dedication Saved
                    </p>
                  </div>
                )}
              </div>
            )}

            {!isFulfilling && !error && (
              <div className="space-y-10">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-left">
                  <div className="flex items-start gap-3.5 p-5 bg-white border border-[#2A1B0A]/12">
                    <Package size={20} className="text-[#8C5E14] shrink-0 mt-0.5" />
                    <div>
                      <p className="text-[10px] uppercase tracking-[0.2em] text-[#8C5E14] font-semibold">Harvest Package</p>
                      <p className="text-xs text-[#3A291C] mt-1">Welcome jar ships within 3–5 business days.</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3.5 p-5 bg-white border border-[#2A1B0A]/12">
                    <Compass size={20} className="text-[#8C5E14] shrink-0 mt-0.5" />
                    <div>
                      <p className="text-[10px] uppercase tracking-[0.2em] text-[#8C5E14] font-semibold">Apiary Journal</p>
                      <p className="text-xs text-[#3A291C] mt-1">Colony sensor telemetry is active in your dashboard.</p>
                    </div>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                  <button
                    type="button"
                    onClick={() => setShowCertModal(true)}
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 bg-white border border-[#2A1B0A]/25 text-[#1F140A] hover:border-[#140E08] px-8 py-4 text-[10px] uppercase tracking-[0.2em] font-semibold transition-colors"
                  >
                    <Award size={16} /> View &amp; Print Certificate
                  </button>
                  <Link
                    to="/dashboard"
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-3 bg-[#140E08] text-[#FAF7F0] px-10 py-4 text-[10px] uppercase tracking-[0.2em] font-semibold hover:bg-honey hover:text-[#140E08] transition-colors"
                  >
                    Open Apiary Journal <ArrowRight size={16} />
                  </Link>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>

      <CertificateModal
        isOpen={showCertModal}
        onClose={() => setShowCertModal(false)}
        guardianName={profile?.fullName || user?.displayName || user?.email?.split('@')[0] || 'Valued Guardian'}
        tierName={tier === 'premium' ? 'Premium Patron' : 'Starter Guardianship'}
        hiveId={claimedId || '04'}
      />

      <Footer />
    </div>
  );
}
