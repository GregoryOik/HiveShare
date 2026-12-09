import React, { useState } from 'react';
import { X, Check, ArrowRight, RotateCcw, Compass } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../lib/useLanguage';

interface HoneyConciergeModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function HoneyConciergeModal({ isOpen, onClose }: HoneyConciergeModalProps) {
  const { language } = useLanguage();
  const isEl = language === 'el';

  const [step, setStep] = useState<number>(1);
  const [flavorChoice, setFlavorChoice] = useState<string>('thyme');
  const [sweetnessChoice, setSweetnessChoice] = useState<string>('balanced');
  const [usageChoice, setUsageChoice] = useState<string>('yogurt');
  const [formatChoice, setFormatChoice] = useState<string>('jar');

  if (!isOpen) return null;

  const resetSelection = () => {
    setStep(1);
    setFlavorChoice('thyme');
    setSweetnessChoice('balanced');
    setUsageChoice('yogurt');
    setFormatChoice('jar');
  };

  const getRecommendation = () => {
    if (formatChoice === 'membership') {
      return {
        title: isEl ? 'Αναδοχή Κυψέλης Starter (2,5 kg Σοδειά)' : 'Starter Guardianship (2.5 kg Reserve)',
        subtitle: isEl ? 'Ετήσια σύνδεση με κυψέλη στη Μάνη · 3 εποχιακές παραδόσεις' : 'Named living colony sponsorship · 3 seasonal harvest deliveries',
        price: '€140 / yr',
        pricePerKg: '€56 / kg',
        link: '/membership',
        buttonText: isEl ? 'Υιοθεσία Κυψέλης' : 'Claim Guardianship',
        sensoryProfile: {
          intensity: 'High (8.5/10)',
          sweetness: 'Moderate & Natural',
          texture: 'Raw Crystalline / Liquid',
          aroma: 'Wild Thyme, Fir Pine & Blossom',
        },
        reason: isEl
          ? 'Για όσους εκτιμούν τη διαφάνεια προέλευσης και τις εποχιακές μεταβολές της ανθοφορίας, η αναδοχή κυψέλης συνδέει εσάς απευθείας με τον μελισσοκόμο Πέτρο Οικονομάκο στη Λακωνία με τιμή €56/kg.'
          : 'For patrons who value direct colony traceability and seasonal harvest progression, adopting a living hive links you directly with master apiarist Petros Oikonomakos and secures unblended harvests at €56/kg.',
        pairingTip: isEl
          ? 'Συνοδεύει παραδοσιακό στραγγιστό γιαούρτι, παλαιωμένη γραβιέρα και πρωινό προζυμένιο ψωμί.'
          : 'Serve over strained sheep yogurt, aged graviera cheese, and warm morning sourdough.',
      };
    }

    if (formatChoice === 'hamper') {
      return {
        title: isEl ? 'Συλλεκτικό Σετ Γευσιγνωσίας Πελοποννήσου' : 'Peloponnese Connoisseur Tasting Hamper',
        subtitle: isEl ? '3 Μονοποικιλιακά Μέλια + Εξαιρετικό Παρθένο Ελαιόλαδο + Ξύλινη Σπάτουλα' : '3 Single-Origin Honeys + Family Extra Virgin Olive Oil + Olive Wood Dipper',
        price: '€120',
        pricePerKg: '€96 / kg',
        link: '/buy-honey',
        buttonText: isEl ? 'Προβολή στην Κάβα' : 'Order Tasting Box',
        sensoryProfile: {
          intensity: 'Full Flight (Varied)',
          sweetness: 'Low to Rich Spectrum',
          texture: 'Trio Viscosity Flight',
          aroma: 'Cedar, Wild Thyme, Orange Blossom',
        },
        reason: isEl
          ? 'Πλήρης γευσιγνωσία τριών ελληνικών ποικιλιών (Άγριο Θυμάρι, Μαύρη Ελάτη, Αγριολούλουδα) μαζί με το μονοποικιλιακό εξαιρετικό παρθένο ελαιόλαδο της οικογένειας Οικονομάκου.'
          : 'A structured tasting flight pairing all three core Peloponnese terroirs (Wild Thyme, Arcadian Fir, and Mountain Wildflower) alongside Oikonomakos single-estate Extra Virgin Olive Oil.',
        pairingTip: isEl
          ? 'Κατάλληλο για πλατό τυριών, εορταστικά τραπέζια και επαγγελματικά δώρα.'
          : 'Well suited to artisanal cheese boards, formal dining, and corporate gifting.',
      };
    }

    if (flavorChoice === 'fir' || sweetnessChoice === 'low') {
      return {
        title: isEl ? 'Μέλι Ελάτης Μαινάλου (Grand Cru)' : 'Black Fir Honey (Grand Cru)',
        subtitle: isEl ? 'Ορεινή Αρκαδία · Υψόμετρο 1.150μ · Χαμηλή κρυστάλλωση' : 'Arcadian High Canopy · 1,150m · Non-crystallizing',
        price: '€52 (500g) / €88 (1kg)',
        pricePerKg: '€104 / kg',
        link: '/buy-honey',
        buttonText: isEl ? 'Επιλογή Μελιού Ελάτης' : 'Order Arcadian Fir',
        sensoryProfile: {
          intensity: 'Deep & Resinous (8/10)',
          sweetness: 'Low Glucose (Gentle)',
          texture: 'Dense Caramel Viscosity',
          aroma: 'Toasted Pine, Caramel, Cedar',
        },
        reason: isEl
          ? 'Το σπάνιο μέλι μαύρης ελάτης του Μαινάλου συνδυάζει χαμηλή φυσική περιεκτικότητα σε σάκχαρα με νότες καραμέλας και ξύλου, παραμένοντας παχύρρευστο χωρίς κρυστάλλωση.'
          : 'Harvested in the fir forests of Mount Mainalo, this rare honeydew carries low natural glucose and deep cedar-caramel notes with dense viscosity that stays fluid year-round.',
        pairingTip: isEl
          ? 'Συνδυάζεται με καρύδια, μαύρο ψωμί σίκαλης ή ωμό κατευθείαν από το βάζο.'
          : 'Pair with toasted walnuts, dark rye sourdough, or enjoy plain by the spoon.',
      };
    }

    if (flavorChoice === 'pine' || sweetnessChoice === 'malt') {
      return {
        title: isEl ? 'Ορεινό Πευκόμελο (Marchalina Honeydew)' : 'Highland Pine Honey (Marchalina)',
        subtitle: isEl ? 'Ορεινά Κωνοφόρα · 680μ Υψόμετρο · Πλούσιο σε Ιχνοστοιχεία' : 'Mountain Conifer Forest · 680m · Mineral Rich',
        price: '€52 (500g) / €88 (1kg)',
        pricePerKg: '€104 / kg',
        link: '/buy-honey',
        buttonText: isEl ? 'Επιλογή Πευκόμελου' : 'Order Pine Honey',
        sensoryProfile: {
          intensity: 'Malted & Earthy (7.5/10)',
          sweetness: 'Balanced Savory-Sweet',
          texture: 'Velvety Amber Viscosity',
          aroma: 'Pine Bark & Malted Grain',
        },
        reason: isEl
          ? 'Το πευκόμελο προτιμάται για τη βαθιά, γήινη γεύση βύνης και τη χαμηλότερη γλυκύτητα, με υψηλή φυσική περιεκτικότητα σε μαγνήσιο, κάλιο και ιχνοστοιχεία.'
          : 'Highland Pine honeydew offers malted depth and restrained sweetness, accompanied by elevated natural concentrations of trace minerals including potassium and magnesium.',
        pairingTip: isEl
          ? 'Ιδανικό σε ζεστό μαύρο τσάι, καπνιστά τυριά και φρυγανισμένο ψωμί με βούτυρο.'
          : 'Pairs cleanly with hot black tea, aged pecorino cheeses, and buttered rustic toast.',
      };
    }

    if (flavorChoice === 'flower' || sweetnessChoice === 'gentle') {
      return {
        title: isEl ? 'Αγριολούλουδα Ταϋγέτου & Άνθη' : 'Taygetos Wildflower & Blossom',
        subtitle: isEl ? 'Πρόποδες Σπάρτης · Υψόμετρο 310μ · Ανοιξιάτικη Ανθοφορία' : 'Spartan Foothills · 310m Elevation · Early Spring Multi-Floral',
        price: '€28 (250g) / €52 (500g)',
        pricePerKg: '€104 / kg',
        link: '/buy-honey',
        buttonText: isEl ? 'Επιλογή Ανθόμελου' : 'Order Wildflower Jar',
        sensoryProfile: {
          intensity: 'Delicate & Bright (6/10)',
          sweetness: 'Soft Floral',
          texture: 'Silky Creamy Spread',
          aroma: 'Spring Petals, Citrus Blossom',
        },
        reason: isEl
          ? 'Συλλέγεται νωρίς την άνοιξη στους ελαιώνες και τους πορτοκαλεώνες της Σπάρτης, προσφέροντας διακριτικό ανθικό άρωμα και κρεμώδη υφή χωρίς βαριές ρητινώδεις νότες.'
          : 'Extracted during early spring across the Spartan citrus and wildflower groves, offering mild floral aromatics and a light, smooth finish without heavy forest resins.',
        pairingTip: isEl
          ? 'Εξαιρετικό σε αφεψήματα χαμομηλιού, φρέσκο ανθότυρο ή ρικότα και φρέσκα φρούτα.'
          : 'Serve with fresh ricotta, white peaches, or chamomile herbal infusions.',
      };
    }

    return {
      title: isEl ? 'Άγριο Θυμάρι & Φασκόμηλο Μάνης' : 'Mani Wild Thyme & Mountain Sage',
      subtitle: isEl ? 'Λάγια Μάνης · Ακρωτήριο Ταίναρο · Κυρίαρχη Γύρη Θυμαριού' : 'Lagia, Cape Tenaro, Mani · High Thyme Pollen Dominance',
      price: '€28 (250g) / €52 (500g)',
      pricePerKg: '€112 / kg',
      link: '/buy-honey',
      buttonText: isEl ? 'Επιλογή Θυμαρίσιου' : 'Order Wild Thyme Jar',
      sensoryProfile: {
        intensity: 'Pungent & Robust (9.5/10)',
        sweetness: 'Intense Herbal Warmth',
        texture: 'Rich Amber Viscosity',
        aroma: 'Wild Thyme, Crushed Sage, Sea Salt',
      },
      reason: isEl
        ? 'Συλλέγεται στις ασβεστολιθικές πλαγιές γύρω από τη Λάγια και το Ταίναρο. Χαρακτηρίζεται από υψηλή συγκέντρωση γύρης Thymus capitatus, κεχριμπαρένιο χρώμα και έντονο βοτανικό τελείωμα.'
        : 'Harvested from rocky coastal limestone slopes around Lagia and Cape Tenaro, characterized by high Thymus capitatus pollen concentration, amber clarity, and an intense herbal finish.',
      pairingTip: isEl
        ? 'Κλασικός συνδυασμός με στραγγιστό πρόβειο γιαούρτι, καρύδια και παλαιωμένη γραβιέρα.'
        : 'Classic Greek pairing over thick sheep yogurt with walnuts or aged graviera.',
    };
  };

  const recommendation = getRecommendation();

  return (
    <div className="fixed inset-0 z-[300] flex items-center justify-center p-3 sm:p-6 overflow-hidden">
      <div className="fixed inset-0 bg-[#140E08]/75 backdrop-blur-sm" onClick={onClose} />

      <div className="relative z-10 w-full max-w-2xl max-h-[92dvh] flex flex-col bg-hive-bg text-[#1F140A] border border-[#2A1B0A]/20 shadow-2xl p-5 sm:p-8 animate-in fade-in zoom-in-95 duration-200 overflow-hidden">
        {/* Sticky Top Header & Progress Bar */}
        <div className="shrink-0 border-b border-[#2A1B0A]/12 pb-4">
          <div className="flex items-center justify-between mb-2.5">
            <div className="text-[10px] uppercase tracking-[0.25em] text-[#8C5E14] font-semibold flex items-center gap-2">
              <Compass size={13} className="text-honey shrink-0" />
              <span>{isEl ? 'Οδηγός Επιλογής Ποικιλίας' : 'Varietal Selection Guide'}</span>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="text-[#7D623C] hover:text-[#1F140A] p-1 transition-colors"
              aria-label="Close"
            >
              <X size={18} />
            </button>
          </div>

          <div className="flex items-center justify-between">
            <h3 className="font-display text-xl sm:text-2xl md:text-3xl text-[#1F140A] leading-tight">
              {step <= 4
                ? isEl
                  ? `Βήμα ${step} από 4: ${
                      step === 1
                        ? 'Αρωματικό Προφίλ'
                        : step === 2
                        ? 'Γλυκύτητα & Υφή'
                        : step === 3
                        ? 'Τρόπος Χρήσης'
                        : 'Μορφή Συσκευασίας'
                    }`
                  : `Step ${step} of 4: ${
                      step === 1
                        ? 'Botanical Terroir'
                        : step === 2
                        ? 'Sweetness & Viscosity'
                        : step === 3
                        ? 'Daily Usage'
                        : 'Format & Allocation'
                    }`
                : isEl
                ? 'Προτεινόμενη Σοδειά'
                : 'Recommended Harvest'}
            </h3>
            {step <= 4 && (
              <span className="text-[10px] uppercase tracking-[0.2em] text-[#8C5E14] font-semibold ml-2 shrink-0">
                {Math.round((step / 4) * 100)}%
              </span>
            )}
          </div>

          {step <= 4 && (
            <div className="w-full h-[2px] bg-[#2A1B0A]/10 mt-3 overflow-hidden">
              <div
                className="h-full bg-[#140E08] transition-all duration-300"
                style={{ width: `${(step / 4) * 100}%` }}
              />
            </div>
          )}
        </div>

        {/* Question 1 */}
        {step === 1 && (
          <div className="flex-1 flex flex-col justify-between overflow-hidden">
            <div className="flex-1 overflow-y-auto no-scrollbar py-4 space-y-4 pr-1">
              <p className="text-xs sm:text-sm text-[#3A291C]">
                {isEl
                  ? 'Ποιο βοτανικό και αρωματικό προφίλ προτιμάτε;'
                  : 'Which botanical and aromatic terroir matches your palate?'}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {[
                  {
                    id: 'thyme',
                    badge: 'Mani Coastal Slopes',
                    title: isEl ? 'Άγριο Θυμάρι & Βότανα' : 'Wild Thyme & Mountain Herbs',
                    desc: isEl ? 'Έντονο κεχριμπαρένιο μέλι με υψηλή συγκέντρωση γύρης.' : 'Pungent, amber nectar with pronounced herbal warmth.',
                  },
                  {
                    id: 'fir',
                    badge: 'Arcadian Highlands',
                    title: isEl ? 'Μαύρη Ελάτη Μαινάλου' : 'Arcadian Black Fir',
                    desc: isEl ? 'Παχύρρευστο, χαμηλή γλυκύτητα, νότες καραμέλας ξύλου.' : 'Dense viscosity, low glucose, toasted cedar finish.',
                  },
                  {
                    id: 'pine',
                    badge: 'Mountain Conifers',
                    title: isEl ? 'Ορεινό Πευκόμελο' : 'Highland Pine Honeydew',
                    desc: isEl ? 'Πλούσιο σε μέταλλα, ισορροπημένο, με νότες βύνης.' : 'Mineral-rich honeydew with balanced malted depth.',
                  },
                  {
                    id: 'flower',
                    badge: 'Spartan Valley',
                    title: isEl ? 'Αγριολούλουδα & Ανθός' : 'Wildflower & Citrus Blossom',
                    desc: isEl ? 'Απαλή γλυκύτητα με κρεμώδεις ανθικές νότες.' : 'Light multi-floral aromatics and silky finish.',
                  },
                ].map((opt) => {
                  const isSelected = flavorChoice === opt.id;
                  return (
                    <button
                      type="button"
                      key={opt.id}
                      onClick={() => setFlavorChoice(opt.id)}
                      className={`text-left p-4 border transition-colors ${
                        isSelected
                          ? 'bg-hive-panel/60 border-[#140E08] text-[#1F140A]'
                          : 'bg-white border-[#2A1B0A]/15 text-[#3A291C] hover:border-honey'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2.5">
                        <div className="flex-1 min-w-0">
                          <div className="text-[9px] uppercase tracking-[0.2em] text-[#8C5E14] font-semibold mb-1">{opt.badge}</div>
                          <div className="font-display text-lg text-[#1F140A] mb-1 leading-snug">{opt.title}</div>
                          <div className="text-xs text-[#3A291C] leading-relaxed">{opt.desc}</div>
                        </div>
                        <div
                          className={`w-4 h-4 border flex items-center justify-center shrink-0 mt-0.5 transition-colors ${
                            isSelected ? 'border-[#140E08] bg-[#140E08] text-[#FAF7F0]' : 'border-[#2A1B0A]/25 bg-white'
                          }`}
                        >
                          {isSelected && <Check size={10} strokeWidth={3} />}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="shrink-0 flex justify-end pt-4 border-t border-[#2A1B0A]/12 mt-auto">
              <button
                type="button"
                onClick={() => setStep(2)}
                className="w-full sm:w-auto px-6 py-3 bg-[#140E08] text-[#FAF7F0] hover:bg-honey hover:text-[#140E08] text-[10px] uppercase tracking-[0.2em] font-semibold flex items-center justify-center gap-2 transition-colors"
              >
                {isEl ? 'Επόμενο Βήμα' : 'Next Step'} <ArrowRight size={14} />
              </button>
            </div>
          </div>
        )}

        {/* Question 2 */}
        {step === 2 && (
          <div className="flex-1 flex flex-col justify-between overflow-hidden">
            <div className="flex-1 overflow-y-auto no-scrollbar py-4 space-y-4 pr-1">
              <p className="text-xs sm:text-sm text-[#3A291C]">
                {isEl
                  ? 'Ποια ένταση γλυκύτητας και υφή προτιμάτε;'
                  : 'What sweetness level and honey viscosity do you prefer?'}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {[
                  {
                    id: 'low',
                    badge: 'Low Glucose Profile',
                    title: isEl ? 'Χαμηλή Γλυκύτητα / Παχύρρευστο' : 'Low Sweetness / Dense',
                    desc: isEl ? 'Γήινες, ξυλώδεις νότες χωρίς έντονη ζαχαρώδη αίσθηση.' : 'Toasted wood notes, heavy viscosity, restrained sweetness.',
                  },
                  {
                    id: 'balanced',
                    badge: 'Classic Pungent',
                    title: isEl ? 'Έντονο & Αρωματικό' : 'Pungent & Herbal',
                    desc: isEl ? 'Παραδοσιακό ελληνικό προφίλ με βοτανική επίγευση.' : 'Traditional Greek intensity with lasting herbal warmth.',
                  },
                  {
                    id: 'gentle',
                    badge: 'Soft Floral',
                    title: isEl ? 'Απαλό & Κρεμώδες' : 'Delicate & Velvety',
                    desc: isEl ? 'Ελαφριά γλύκα που δεν καλύπτει τις λεπτές γεύσεις.' : 'Smooth melting sweetness with a bright floral finish.',
                  },
                  {
                    id: 'malt',
                    badge: 'Earthy Mineral',
                    title: isEl ? 'Ισορροπημένο & Μεταλλικό' : 'Balanced & Mineral',
                    desc: isEl ? 'Μέλι δάσους με ήπια φρουκτόζη και γεμάτο σώμα.' : 'Tree honeydew rich in trace minerals and low fructose.',
                  },
                ].map((opt) => {
                  const isSelected = sweetnessChoice === opt.id;
                  return (
                    <button
                      type="button"
                      key={opt.id}
                      onClick={() => setSweetnessChoice(opt.id)}
                      className={`text-left p-4 border transition-colors ${
                        isSelected
                          ? 'bg-hive-panel/60 border-[#140E08] text-[#1F140A]'
                          : 'bg-white border-[#2A1B0A]/15 text-[#3A291C] hover:border-honey'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2.5">
                        <div className="flex-1 min-w-0">
                          <div className="text-[9px] uppercase tracking-[0.2em] text-[#8C5E14] font-semibold mb-1">{opt.badge}</div>
                          <div className="font-display text-lg text-[#1F140A] mb-1 leading-snug">{opt.title}</div>
                          <div className="text-xs text-[#3A291C] leading-relaxed">{opt.desc}</div>
                        </div>
                        <div
                          className={`w-4 h-4 border flex items-center justify-center shrink-0 mt-0.5 transition-colors ${
                            isSelected ? 'border-[#140E08] bg-[#140E08] text-[#FAF7F0]' : 'border-[#2A1B0A]/25 bg-white'
                          }`}
                        >
                          {isSelected && <Check size={10} strokeWidth={3} />}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="shrink-0 flex items-center justify-between gap-3 pt-4 border-t border-[#2A1B0A]/12 mt-auto">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="px-4 py-2.5 border border-[#2A1B0A]/25 text-[#3A291C] hover:border-[#140E08] hover:text-[#1F140A] text-[10px] uppercase tracking-[0.2em] font-semibold transition-colors"
              >
                {isEl ? 'Πίσω' : 'Back'}
              </button>
              <button
                type="button"
                onClick={() => setStep(3)}
                className="px-6 py-2.5 bg-[#140E08] text-[#FAF7F0] hover:bg-honey hover:text-[#140E08] text-[10px] uppercase tracking-[0.2em] font-semibold flex items-center gap-2 transition-colors"
              >
                {isEl ? 'Επόμενο' : 'Next'} <ArrowRight size={14} />
              </button>
            </div>
          </div>
        )}

        {/* Question 3 */}
        {step === 3 && (
          <div className="flex-1 flex flex-col justify-between overflow-hidden">
            <div className="flex-1 overflow-y-auto no-scrollbar py-4 space-y-4 pr-1">
              <p className="text-xs sm:text-sm text-[#3A291C]">
                {isEl
                  ? 'Πώς απολαμβάνετε συχνότερα το μέλι;'
                  : 'How do you primarily use honey at table or in your kitchen?'}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {[
                  {
                    id: 'yogurt',
                    badge: 'Table & Cheese',
                    title: isEl ? 'Γιαούρτι, Τυριά & Ψωμί' : 'Greek Yogurt, Graviera & Sourdough',
                    desc: isEl ? 'Κλασικό πρωινό και πλατό παλαιωμένων τυριών.' : 'Served over strained sheep yogurt, aged cheeses & nuts.',
                  },
                  {
                    id: 'spoon',
                    badge: 'Daily Consumption',
                    title: isEl ? 'Κατευθείαν με το Κουτάλι' : 'Unadulterated by the Spoon',
                    desc: isEl ? 'Πρωινή κατανάλωση ωμού, ανεπεξέργαστου μελιού.' : 'Direct daily enjoyment preserving active raw enzymes.',
                  },
                  {
                    id: 'tea',
                    badge: 'Infusions',
                    title: isEl ? 'Τσάι Βουνού & Αφεψήματα' : 'Mountain Tea & Warm Infusions',
                    desc: isEl ? 'Φυσικό γλυκαντικό για βότανα και τσάι.' : 'Paired with dried mountain herbs and black tea.',
                  },
                  {
                    id: 'gourmet',
                    badge: 'Culinary & Gifting',
                    title: isEl ? 'Μαγειρική & Δώρα' : 'Culinary Finishing & Gifting',
                    desc: isEl ? 'Βινεγκρέτ, ψητά και προσεγμένα δώρα.' : 'Vinaigrettes, glazes, and seasonal gift hampers.',
                  },
                ].map((opt) => {
                  const isSelected = usageChoice === opt.id;
                  return (
                    <button
                      type="button"
                      key={opt.id}
                      onClick={() => setUsageChoice(opt.id)}
                      className={`text-left p-4 border transition-colors ${
                        isSelected
                          ? 'bg-hive-panel/60 border-[#140E08] text-[#1F140A]'
                          : 'bg-white border-[#2A1B0A]/15 text-[#3A291C] hover:border-honey'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2.5">
                        <div className="flex-1 min-w-0">
                          <div className="text-[9px] uppercase tracking-[0.2em] text-[#8C5E14] font-semibold mb-1">{opt.badge}</div>
                          <div className="font-display text-lg text-[#1F140A] mb-1 leading-snug">{opt.title}</div>
                          <div className="text-xs text-[#3A291C] leading-relaxed">{opt.desc}</div>
                        </div>
                        <div
                          className={`w-4 h-4 border flex items-center justify-center shrink-0 mt-0.5 transition-colors ${
                            isSelected ? 'border-[#140E08] bg-[#140E08] text-[#FAF7F0]' : 'border-[#2A1B0A]/25 bg-white'
                          }`}
                        >
                          {isSelected && <Check size={10} strokeWidth={3} />}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="shrink-0 flex items-center justify-between gap-3 pt-4 border-t border-[#2A1B0A]/12 mt-auto">
              <button
                type="button"
                onClick={() => setStep(2)}
                className="px-4 py-2.5 border border-[#2A1B0A]/25 text-[#3A291C] hover:border-[#140E08] hover:text-[#1F140A] text-[10px] uppercase tracking-[0.2em] font-semibold transition-colors"
              >
                {isEl ? 'Πίσω' : 'Back'}
              </button>
              <button
                type="button"
                onClick={() => setStep(4)}
                className="px-6 py-2.5 bg-[#140E08] text-[#FAF7F0] hover:bg-honey hover:text-[#140E08] text-[10px] uppercase tracking-[0.2em] font-semibold flex items-center gap-2 transition-colors"
              >
                {isEl ? 'Επόμενο' : 'Next'} <ArrowRight size={14} />
              </button>
            </div>
          </div>
        )}

        {/* Question 4 */}
        {step === 4 && (
          <div className="flex-1 flex flex-col justify-between overflow-hidden">
            <div className="flex-1 overflow-y-auto no-scrollbar py-4 space-y-4 pr-1">
              <p className="text-xs sm:text-sm text-[#3A291C]">
                {isEl
                  ? 'Ποια μορφή προτιμάτε;'
                  : 'Which format best suits your allocation needs?'}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {[
                  {
                    id: 'jar',
                    badge: 'Direct Lots',
                    title: isEl ? 'Μεμονωμένο Βάζο' : 'Single Glass Jar',
                    desc: isEl ? 'Αριθμημένο βάζο μίας σοδειάς (250g, 500g, 1kg).' : 'Acquire a standalone numbered jar (250g, 500g, 1kg).',
                  },
                  {
                    id: 'membership',
                    badge: 'Annual Allocation',
                    title: isEl ? 'Ετήσια Αναδοχή Κυψέλης' : 'Annual Hive Guardianship',
                    desc: isEl ? 'Σύνδεση με κυψέλη, ημερολόγιο και 3 παραδόσεις.' : 'Sponsor a living colony with telemetry & 3 seasonal harvests.',
                  },
                  {
                    id: 'hamper',
                    badge: 'Presentation Box',
                    title: isEl ? 'Σετ Δώρου με Ελαιόλαδο' : 'Tasting Trio & Olive Oil',
                    desc: isEl ? '3 ποικιλίες μελιού + ελαιόλαδο σε ξύλινο κουτί.' : 'Three raw honeys paired with estate olive oil.',
                  },
                ].map((opt) => {
                  const isSelected = formatChoice === opt.id;
                  return (
                    <button
                      type="button"
                      key={opt.id}
                      onClick={() => setFormatChoice(opt.id)}
                      className={`text-left p-4 border transition-colors ${
                        isSelected
                          ? 'bg-hive-panel/60 border-[#140E08] text-[#1F140A]'
                          : 'bg-white border-[#2A1B0A]/15 text-[#3A291C] hover:border-honey'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2.5">
                        <div className="flex-1 min-w-0">
                          <div className="text-[9px] uppercase tracking-[0.2em] text-[#8C5E14] font-semibold mb-1">{opt.badge}</div>
                          <div className="font-display text-lg text-[#1F140A] mb-1 leading-snug">{opt.title}</div>
                          <div className="text-xs text-[#3A291C] leading-relaxed">{opt.desc}</div>
                        </div>
                        <div
                          className={`w-4 h-4 border flex items-center justify-center shrink-0 mt-0.5 transition-colors ${
                            isSelected ? 'border-[#140E08] bg-[#140E08] text-[#FAF7F0]' : 'border-[#2A1B0A]/25 bg-white'
                          }`}
                        >
                          {isSelected && <Check size={10} strokeWidth={3} />}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="shrink-0 flex items-center justify-between gap-3 pt-4 border-t border-[#2A1B0A]/12 mt-auto">
              <button
                type="button"
                onClick={() => setStep(3)}
                className="px-4 py-2.5 border border-[#2A1B0A]/25 text-[#3A291C] hover:border-[#140E08] hover:text-[#1F140A] text-[10px] uppercase tracking-[0.2em] font-semibold transition-colors"
              >
                {isEl ? 'Πίσω' : 'Back'}
              </button>
              <button
                type="button"
                onClick={() => setStep(5)}
                className="px-6 py-2.5 bg-[#140E08] text-[#FAF7F0] hover:bg-honey hover:text-[#140E08] text-[10px] uppercase tracking-[0.2em] font-semibold flex items-center gap-2 transition-colors"
              >
                {isEl ? 'Προβολή Πρότασης' : 'View Recommendation'} <ArrowRight size={14} />
              </button>
            </div>
          </div>
        )}

        {/* Step 5: Recommendation */}
        {step === 5 && (
          <div className="flex-1 flex flex-col justify-between overflow-hidden animate-in fade-in duration-200">
            <div className="flex-1 overflow-y-auto no-scrollbar py-4 space-y-4 pr-1">
              <div className="bg-white border border-[#2A1B0A]/20 p-5 sm:p-7 space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 border-b border-[#2A1B0A]/12 pb-4">
                  <div>
                    <div className="text-[10px] uppercase tracking-[0.22em] text-[#8C5E14] font-semibold mb-1.5">
                      {isEl ? 'Προτεινόμενη Σοδειά' : 'Recommended Harvest'}
                    </div>
                    <h4 className="font-display text-2xl sm:text-3xl text-[#1F140A] leading-tight">
                      {recommendation.title}
                    </h4>
                    <div className="text-[#7D623C] text-xs uppercase tracking-[0.16em] font-medium mt-1">
                      {recommendation.subtitle}
                    </div>
                  </div>

                  <div className="text-left sm:text-right shrink-0">
                    <div className="font-display text-2xl text-[#1F140A]">{recommendation.price}</div>
                    <div className="text-[10px] uppercase tracking-[0.18em] text-[#8C5E14] font-semibold">
                      {recommendation.pricePerKg}
                    </div>
                  </div>
                </div>

                {recommendation.sensoryProfile && (
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-3.5 bg-hive-bg border border-[#2A1B0A]/12 text-xs">
                    <div>
                      <span className="text-[#8C5E14] font-semibold block uppercase tracking-[0.16em] text-[9px] mb-0.5">
                        {isEl ? 'Ένταση' : 'Intensity'}
                      </span>
                      <span className="text-[#1F140A] font-medium block">{recommendation.sensoryProfile.intensity}</span>
                    </div>
                    <div>
                      <span className="text-[#8C5E14] font-semibold block uppercase tracking-[0.16em] text-[9px] mb-0.5">
                        {isEl ? 'Γλυκύτητα' : 'Sweetness'}
                      </span>
                      <span className="text-[#1F140A] font-medium block">{recommendation.sensoryProfile.sweetness}</span>
                    </div>
                    <div>
                      <span className="text-[#8C5E14] font-semibold block uppercase tracking-[0.16em] text-[9px] mb-0.5">
                        {isEl ? 'Υφή' : 'Texture'}
                      </span>
                      <span className="text-[#1F140A] font-medium block">{recommendation.sensoryProfile.texture}</span>
                    </div>
                    <div>
                      <span className="text-[#8C5E14] font-semibold block uppercase tracking-[0.16em] text-[9px] mb-0.5">
                        {isEl ? 'Αρώματα' : 'Notes'}
                      </span>
                      <span className="text-[#1F140A] font-medium block" title={recommendation.sensoryProfile.aroma}>
                        {recommendation.sensoryProfile.aroma}
                      </span>
                    </div>
                  </div>
                )}

                <p className="text-xs sm:text-sm text-[#3A291C] leading-relaxed">
                  {recommendation.reason}
                </p>

                <div className="border-l-2 border-honey pl-3.5 text-xs text-[#3A291C]">
                  <span className="text-[#8C5E14] font-semibold text-[10px] uppercase tracking-[0.18em] block mb-1">
                    {isEl ? 'Πρόταση Σερβιρίσματος' : 'Culinary Pairing'}
                  </span>
                  {recommendation.pairingTip}
                </div>
              </div>
            </div>

            <div className="shrink-0 flex flex-col sm:flex-row items-center justify-between gap-3 pt-4 border-t border-[#2A1B0A]/12 mt-auto">
              <button
                type="button"
                onClick={resetSelection}
                className="text-[#7D623C] hover:text-[#1F140A] text-[10px] uppercase tracking-[0.2em] font-semibold flex items-center gap-1.5 transition-colors"
              >
                <RotateCcw size={13} /> {isEl ? 'Νέα Επιλογή' : 'Reset Selection'}
              </button>

              <div className="flex gap-2.5 w-full sm:w-auto">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2.5 border border-[#2A1B0A]/25 text-[#1F140A] hover:border-[#140E08] text-[10px] uppercase tracking-[0.2em] font-semibold transition-colors"
                >
                  {isEl ? 'Κλείσιμο' : 'Close'}
                </button>
                <Link
                  to={recommendation.link}
                  onClick={onClose}
                  className="flex-1 sm:flex-none px-6 py-2.5 bg-[#140E08] text-[#FAF7F0] hover:bg-honey hover:text-[#140E08] text-[10px] uppercase tracking-[0.2em] font-semibold flex items-center justify-center gap-2 transition-colors text-center"
                >
                  {recommendation.buttonText} <ArrowRight size={14} />
                </Link>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
