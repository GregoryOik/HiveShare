import React, { useState, useEffect } from 'react';
import { Loader2, Check, AlertTriangle, LogOut, ArrowRight, ShoppingCart, Crown, Star, Award, ShieldCheck } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../lib/useAuth';
import { useLanguage } from '../lib/useLanguage';
import { db } from '../lib/firebase';
import { collection, addDoc, onSnapshot, doc } from 'firebase/firestore';
import Footer from '../components/Footer';

interface CartPlan {
  id: 'starter' | 'premium' | 'corporate';
  name: string;
  price: number;
}

const STARTER_PRICE_ID = 'price_1TDaerEhPXKoQqYJKuvCxiBR';
const PREMIUM_PRICE_ID = 'price_1TDafLEhPXKoQqYJa9nt3rEy';
const OIL_PRICE_ID = 'price_1TDanWEhPXKoQqYJY2gq1Fj0';

export default function Membership() {
  const location = useLocation() as { state?: { tier?: string } };
  const { user, logout } = useAuth();
  const { language } = useLanguage();
  const isEl = language === 'el';

  const [cartPlan, setCartPlan] = useState<CartPlan | null>(null);
  const [hasOliveOil, setHasOliveOil] = useState(false);
  const [isRedirecting, setIsRedirecting] = useState(false);
  const [errorStatus, setErrorStatus] = useState<string | null>(null);
  const [certName, setCertName] = useState('');
  const [isGift, setIsGift] = useState(false);

  useEffect(() => {
    if (location.state?.tier && !cartPlan) {
      const tierId = location.state.tier;
      if (tierId === 'starter') {
        setCartPlan({ id: 'starter', name: isEl ? 'Βασική Αναδοχή' : 'Starter Guardianship', price: 140 });
      } else if (tierId === 'premium') {
        setCartPlan({ id: 'premium', name: isEl ? 'Επίτιμος Προστάτης' : 'Premium Patron', price: 340 });
      }
      window.history.replaceState({}, document.title);
    }
  }, [location.state, cartPlan, isEl]);

  const cartTotal = (cartPlan?.price || 0) + (hasOliveOil ? 18 : 0);

  const handleCheckout = async () => {
    if (!user || !cartPlan) return;

    setIsRedirecting(true);
    setErrorStatus(null);

    try {
      const priceId = cartPlan.id === 'premium' ? PREMIUM_PRICE_ID : STARTER_PRICE_ID;
      const line_items = [{ price: priceId, quantity: 1 }];
      if (hasOliveOil) line_items.push({ price: OIL_PRICE_ID, quantity: 1 });

      const docRef = await addDoc(collection(db, 'customers', user.uid, 'checkout_sessions'), {
        line_items,
        success_url: `${window.location.origin}/success?tier=${cartPlan.id}&is_gift=${isGift}&session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: window.location.origin + '/membership',
        allow_promotion_codes: true,
        metadata: {
          tier: cartPlan.id,
          hasOliveOil: hasOliveOil.toString(),
          isGift: isGift.toString(),
        },
      });

      const timeout = setTimeout(() => {
        setIsRedirecting(false);
        setErrorStatus('The Stripe checkout session timed out. Please try again.');
      }, 15000);

      onSnapshot(doc(db, 'customers', user.uid, 'checkout_sessions', docRef.id), (snap) => {
        const data = snap.data();
        if (data?.url) {
          clearTimeout(timeout);
          window.location.assign(data.url);
        } else if (data?.error) {
          clearTimeout(timeout);
          setIsRedirecting(false);
          setErrorStatus(data.error.message || 'Error from Stripe Checkout.');
        }
      });
    } catch (err: any) {
      console.error('Checkout error:', err);
      setIsRedirecting(false);
      setErrorStatus(err.message || 'Failed to initiate checkout.');
    }
  };

  const CertificatePreview = ({ name, tier }: { name: string; tier: string }) => (
    <div className="relative aspect-[1.414/1] w-full bg-[#FCF8F1] border-[6px] sm:border-[12px] border-[#C8860A] p-3 sm:p-8 text-[#1A1208] shadow-lg overflow-hidden">
      <div className="absolute top-2 left-2 w-8 h-8 border-t-2 border-l-2 border-[#C8860A]/30" />
      <div className="absolute top-2 right-2 w-8 h-8 border-t-2 border-r-2 border-[#C8860A]/30" />
      <div className="absolute bottom-2 left-2 w-8 h-8 border-b-2 border-l-2 border-[#C8860A]/30" />
      <div className="absolute bottom-2 right-2 w-8 h-8 border-b-2 border-r-2 border-[#C8860A]/30" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 opacity-[0.03] pointer-events-none">
        <Award size={240} strokeWidth={1} />
      </div>
      <div className="h-full border border-[#C8860A]/25 flex flex-col items-center justify-center text-center p-3 sm:p-6 bg-white/60">
        <div className="text-[8px] sm:text-[10px] uppercase tracking-[0.3em] sm:tracking-[0.4em] mb-2 sm:mb-4 text-[#8C5E14] font-semibold">
          Certificate of Guardianship
        </div>
        <div className="w-10 sm:w-12 h-[1px] bg-[#C8860A]/30 mb-3 sm:mb-6" />
        <div className="font-display text-xs sm:text-sm mb-1 sm:mb-2">This official record affirms that</div>
        <div className="font-display text-xl sm:text-3xl md:text-4xl mb-2 sm:mb-4 text-[#1A1208] border-b border-[#C8860A]/25 min-w-[160px] sm:min-w-[200px] px-2 sm:px-4 pb-1">
          {name || 'Your Name Here'}
        </div>
        <div className="font-display text-xs sm:text-sm mb-3 sm:mb-6">is dedicated guardian of a honey bee colony in</div>
        <div className="text-sm sm:text-lg font-display uppercase tracking-[0.15em] sm:tracking-[0.2em] text-[#8C5E14] mb-4 sm:mb-8">
          Lagia, Mani · Greece
        </div>
        <div className="grid grid-cols-2 w-full gap-4 sm:gap-8 pt-3 sm:pt-6 border-t border-[#C8860A]/15">
          <div className="text-left">
            <div className="text-[7px] sm:text-[8px] uppercase tracking-widest text-black/45 mb-0.5 sm:mb-1">Membership Tier</div>
            <div className="text-[9px] sm:text-[10px] font-bold uppercase">{tier}</div>
          </div>
          <div className="text-right">
            <div className="text-[7px] sm:text-[8px] uppercase tracking-widest text-black/45 mb-0.5 sm:mb-1">Issue Date</div>
            <div className="text-[9px] sm:text-[10px] font-bold uppercase">{new Date().getFullYear()} Season</div>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-hive-bg text-[#3A291C] font-body selection:bg-honey selection:text-[#140E08] flex flex-col">
      <header className="border-b border-[#2A1B0A]/12 bg-hive-bg/95 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 sm:h-20 flex items-center justify-between gap-4">
          <Link to="/" className="font-display text-xl sm:text-2xl tracking-wide text-[#1F140A]">
            Oikonomakos{' '}
            <span className="font-body text-[10px] uppercase tracking-[0.22em] text-[#8C5E14] font-semibold ml-1.5">
              · Guardianship
            </span>
          </Link>
          <div className="flex items-center gap-4 sm:gap-6">
            <div className="hidden sm:flex flex-col items-end">
              <span className="text-[9px] uppercase tracking-[0.2em] text-[#7D623C] font-semibold">Secure Checkout</span>
              <span className="text-xs text-[#1F140A] font-medium">{user?.email}</span>
            </div>
            {user ? (
              <button
                type="button"
                onClick={logout}
                className="text-[10px] uppercase tracking-[0.2em] font-semibold text-[#7D623C] hover:text-[#1F140A] transition-colors flex items-center gap-1.5 p-1"
              >
                <LogOut className="w-3.5 h-3.5" /> <span className="hidden sm:inline">Sign Out</span>
              </button>
            ) : (
              <Link
                to="/login"
                className="text-[10px] uppercase tracking-[0.2em] font-semibold text-[#1F140A] hover:text-honey transition-colors border border-[#2A1B0A]/25 px-3 py-1.5"
              >
                Sign In
              </Link>
            )}
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 pt-8 sm:pt-12 md:pt-16 pb-16 sm:pb-24 flex-1 w-full">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 sm:gap-12 lg:gap-16">
          <div className="md:col-span-12 lg:col-span-7 space-y-8 sm:space-y-12">
            <div className="space-y-3 sm:space-y-4">
              <div className="flex items-center gap-3 text-[#8C5E14]">
                <div className="w-6 h-6 border border-[#2A1B0A]/25 bg-white flex items-center justify-center text-[10px] font-semibold text-[#1F140A]">
                  02
                </div>
                <span className="text-[10px] uppercase tracking-[0.26em] font-semibold">
                  {isEl ? 'Επιλογή Επιπέδου Αναδοχής' : 'Select Your Guardianship Level'}
                </span>
              </div>
              <h1 className="font-display text-3xl sm:text-4xl md:text-5xl text-[#1F140A]">
                {isEl ? 'Επιλογή Αναδοχής Κυψέλης' : 'Choose Your Colony Allocation'}
              </h1>
              <p className="text-xs sm:text-sm text-[#3A291C] max-w-lg leading-relaxed">
                {isEl
                  ? 'Επιλέξτε το επίπεδο αναδοχής που ταιριάζει στη σχέση σας με τα μελισσοκομεία της Λακωνίας.'
                  : "Select the guardianship tier that matches your annual honey allocation and Laconia colony stewardship."}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
              {[
                {
                  id: 'starter',
                  name: isEl ? 'Βασική Αναδοχή' : 'Starter Guardianship',
                  price: 140,
                  desc: isEl
                    ? '2,5 kg αγνό μέλι (€56/kg). Πρόσβαση σε τηλεμετρία και 3 εποχιακές παραδόσεις.'
                    : '2.5 kg raw honey (€56/kg). Track hive telemetry and receive 3 seasonal deliveries.',
                  icon: Star,
                },
                {
                  id: 'premium',
                  name: isEl ? 'Επίτιμος Προστάτης' : 'Premium Patron',
                  price: 340,
                  desc: isEl
                    ? '5 kg αγνό μέλι (€68/kg). Αποκλειστική επώνυμη κυψέλη, προσωποποιημένες ετικέτες, επίσημο πιστοποιητικό και πρόσκληση στη Μάνη.'
                    : '5 kg raw honey (€68/kg). Dedicated named hive, custom labels, framed certificate, and Mani apiary visit invitation.',
                  icon: Crown,
                },
              ].map((plan) => (
                <button
                  type="button"
                  key={plan.id}
                  onClick={() => setCartPlan({ id: plan.id as any, name: plan.name, price: plan.price })}
                  className={`relative p-6 sm:p-8 text-left border transition-colors ${
                    cartPlan?.id === plan.id
                      ? 'bg-hive-panel/50 border-[#140E08]'
                      : 'bg-white border-[#2A1B0A]/15 hover:border-honey'
                  }`}
                >
                  <div className="flex justify-between items-start mb-6 sm:mb-8">
                    <div
                      className={`p-2.5 border ${
                        cartPlan?.id === plan.id
                          ? 'bg-[#140E08] text-honey border-[#140E08]'
                          : 'bg-hive-bg text-[#7D623C] border-[#2A1B0A]/15'
                      }`}
                    >
                      <plan.icon size={18} />
                    </div>
                    <div className="text-right">
                      <div className="text-[9px] uppercase tracking-[0.2em] text-[#7D623C] font-semibold mb-1">
                        {isEl ? 'Ετήσια' : 'Yearly'}
                      </div>
                      <div className="text-2xl sm:text-3xl font-display text-[#1F140A]">€{plan.price}</div>
                    </div>
                  </div>
                  <div>
                    <h3 className="text-xl font-display text-[#1F140A] mb-2">{plan.name}</h3>
                    <p className="text-xs text-[#3A291C] leading-relaxed">{plan.desc}</p>
                  </div>
                  {cartPlan?.id === plan.id && <div className="absolute bottom-0 left-0 right-0 h-1 bg-[#140E08]" />}
                </button>
              ))}
            </div>

            <div className="pt-6 sm:pt-8 border-t border-[#2A1B0A]/12 space-y-3 sm:space-y-4">
              <div className="text-[10px] uppercase tracking-[0.25em] text-[#7D623C] font-semibold">
                {isEl ? 'Πρόσθετες Επιλογές' : 'Optional Estate Additions'}
              </div>
              <button
                type="button"
                onClick={() => setHasOliveOil(!hasOliveOil)}
                className={`w-full flex items-center justify-between p-4 sm:p-5 border transition-colors ${
                  hasOliveOil ? 'bg-hive-panel/50 border-[#140E08]' : 'bg-white border-[#2A1B0A]/15 hover:border-honey'
                }`}
              >
                <div className="flex items-center gap-3.5">
                  <div
                    className={`w-5 h-5 border flex items-center justify-center transition-colors ${
                      hasOliveOil ? 'bg-[#140E08] border-[#140E08] text-[#FAF7F0]' : 'border-[#2A1B0A]/30 bg-white'
                    }`}
                  >
                    {hasOliveOil && <Check size={12} />}
                  </div>
                  <div className="text-left">
                    <p className="text-xs sm:text-sm text-[#1F140A] font-medium">
                      {isEl ? 'Εξαιρετικό Παρθένο Ελαιόλαδο Λακωνίας (500ml)' : 'Laconian Extra Virgin Olive Oil (500ml)'}
                    </p>
                    <p className="text-[10px] uppercase tracking-[0.18em] text-[#8C5E14] font-semibold mt-0.5">+ €18.00</p>
                  </div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setIsGift(!isGift)}
                className={`w-full flex items-center justify-between p-4 sm:p-5 border transition-colors ${
                  isGift ? 'bg-hive-panel/50 border-[#140E08]' : 'bg-white border-[#2A1B0A]/15 hover:border-honey'
                }`}
              >
                <div className="flex items-center gap-3.5">
                  <div
                    className={`w-5 h-5 border flex items-center justify-center transition-colors ${
                      isGift ? 'bg-[#140E08] border-[#140E08] text-[#FAF7F0]' : 'border-[#2A1B0A]/30 bg-white'
                    }`}
                  >
                    {isGift && <Check size={12} />}
                  </div>
                  <div className="text-left">
                    <p className="text-xs sm:text-sm text-[#1F140A] font-medium">
                      {isEl ? 'Αγορά ως Δώρο' : 'Register as a Gift Guardianship'}
                    </p>
                    <p className="text-[10px] uppercase tracking-[0.18em] text-[#7D623C] mt-0.5">
                      {isEl ? 'Περιλαμβάνει Κάρτα Αναδοχής' : 'Includes Personalized Dedication Record'}
                    </p>
                  </div>
                </div>
              </button>
            </div>

            {cartPlan?.id === 'premium' && (
              <div className="pt-6 sm:pt-8 border-t border-[#2A1B0A]/12 animate-in fade-in duration-300 space-y-4">
                <div className="bg-white border border-[#2A1B0A]/15 p-5 sm:p-6 space-y-4">
                  <div>
                    <div className="text-[10px] uppercase tracking-[0.2em] text-[#8C5E14] font-semibold mb-1">
                      {isEl ? 'Προσωποποίηση Επίτιμου Προστάτη' : 'Premium Patron Personalization'}
                    </div>
                    <p className="text-xs text-[#3A291C]">
                      {isEl
                        ? 'Πληκτρολογήστε το όνομα που θα αναγράφεται στο πιστοποιητικό και τις ετικέτες βάζων.'
                        : 'Personalize the name inscribed on your framed certificate and jar labels.'}
                    </p>
                  </div>
                  <div className="relative">
                    <input
                      type="text"
                      value={certName}
                      onChange={(e) => setCertName(e.target.value)}
                      placeholder={isEl ? 'π.χ. Δημήτριος Βασιλείου' : 'Full name for certificate'}
                      className="w-full bg-hive-bg/50 border border-[#2A1B0A]/25 px-4 pb-3 pt-6 text-base sm:text-sm text-[#1F140A] focus:outline-none focus:border-honey"
                    />
                    <label className="absolute top-2 left-4 text-[9px] uppercase tracking-[0.2em] text-[#8C5E14] font-semibold">
                      {isEl ? 'Όνομα Αναδόχου' : 'Recipient Name'}
                    </label>
                  </div>

                  <div className="pt-2">
                    <CertificatePreview name={certName} tier={cartPlan.name} />
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="md:col-span-12 lg:col-span-5 space-y-6 sm:space-y-8">
            <div className="p-6 sm:p-8 md:p-10 bg-white border border-[#2A1B0A]/15 static lg:sticky lg:top-28">
              <div className="text-[10px] uppercase tracking-[0.25em] text-[#8C5E14] font-semibold mb-6 sm:mb-8 flex items-center gap-2.5">
                <ShoppingCart size={13} /> {isEl ? 'Σύνοψη Παραγγελίας' : 'Order Summary'}
              </div>

              <div className="space-y-5 sm:space-y-6 mb-8">
                {!cartPlan ? (
                  <div className="py-10 text-center border border-dashed border-[#2A1B0A]/20">
                    <p className="text-xs text-[#7D623C]">
                      {isEl ? 'Επιλέξτε ένα επίπεδο αναδοχής για να συνεχίσετε' : 'Select a guardianship plan to continue'}
                    </p>
                  </div>
                ) : (
                  <>
                    <div className="flex justify-between text-sm">
                      <div className="flex flex-col gap-1">
                        <span className="text-[#1F140A] font-medium">{cartPlan.name}</span>
                        <span className="text-[10px] uppercase tracking-[0.18em] text-[#7D623C]">
                          {isEl ? 'Ετήσια Συνδρομή' : 'Annual Guardianship'}
                        </span>
                      </div>
                      <span className="text-[#1F140A] font-medium">€{cartPlan.price}.00</span>
                    </div>

                    {hasOliveOil && (
                      <div className="flex justify-between text-sm">
                        <span className="text-[#1F140A] font-medium">
                          {isEl ? 'Ελαιόλαδο Λακωνίας (500ml)' : 'Laconian Olive Oil (500ml)'}
                        </span>
                        <span className="text-[#1F140A] font-medium">€18.00</span>
                      </div>
                    )}

                    <div className="flex justify-between text-xs text-[#8C5E14] font-semibold">
                      <span>{isEl ? 'Δωρεάν Αποστολή στην Ε.Ε.' : 'Free EU Shipping'}</span>
                      <span>€0.00</span>
                    </div>

                    <div className="h-[1px] bg-[#2A1B0A]/12" />

                    <div className="flex justify-between items-end">
                      <div className="text-[10px] uppercase tracking-[0.24em] text-[#7D623C] font-semibold">
                        {isEl ? 'Σύνολο' : 'Total'}
                      </div>
                      <div className="text-4xl font-display text-[#1F140A]">€{cartTotal.toFixed(2)}</div>
                    </div>

                    {errorStatus && (
                      <div className="p-4 bg-red-50 border border-red-200 text-red-800 text-xs flex gap-2">
                        <AlertTriangle size={14} className="shrink-0 mt-0.5" />
                        <p>{errorStatus}</p>
                      </div>
                    )}

                    <button
                      type="button"
                      onClick={handleCheckout}
                      disabled={isRedirecting}
                      className={`w-full py-4 text-xs uppercase tracking-[0.22em] font-semibold transition-colors flex items-center justify-center gap-3 ${
                        !isRedirecting
                          ? 'bg-[#140E08] text-[#FAF7F0] hover:bg-honey hover:text-[#140E08]'
                          : 'bg-[#140E08]/45 text-[#FAF7F0] cursor-not-allowed'
                      }`}
                    >
                      {isRedirecting ? (
                        <Loader2 size={16} className="animate-spin" />
                      ) : (
                        <>
                          {isEl ? 'Ολοκλήρωση Αναδοχής' : 'Complete Adoption'} <ArrowRight size={15} />
                        </>
                      )}
                    </button>
                  </>
                )}
              </div>

              <div className="flex items-center justify-center gap-2 text-[10px] text-[#7D623C] uppercase tracking-[0.2em]">
                <ShieldCheck size={14} /> {isEl ? 'Ασφαλής Πληρωμή μέσω Stripe' : 'Secure Stripe Payment'}
              </div>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
