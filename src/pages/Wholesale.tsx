import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  Download,
  FileCheck2,
  FlaskConical,
  Globe,
  Menu,
  Package,
  ShieldCheck,
  Truck,
  X,
  Building2,
  Droplets,
  Microscope,
  Scale,
} from 'lucide-react';
import { collection, addDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { sendEmail, emailTemplates } from '../lib/email';
import { downloadSampleCOAPdf } from '../lib/generateSampleCOA';

type WholesaleLang = 'en' | 'el';
type InquiryMode = 'quote' | 'sample';

interface FormatRow {
  id: string;
  format: string;
  formatEl: string;
  target: string;
  targetEl: string;
  specs: string;
  specsEl: string;
  moq: string;
  moqEl: string;
}

const PACKAGING_FORMATS: FormatRow[] = [
  {
    id: 'Retail Jars',
    format: 'Retail Jars (Oikonomakos Brand)',
    formatEl: 'Λιανικά Βάζα (Brand Οικονομάκος)',
    target: 'Delicatessens, specialty grocers, organic shops (NL & GR)',
    targetEl: 'Delicatessen, καταστήματα βιολογικών & εκλεκτών τροφίμων (NL & GR)',
    specs: '250g, 450g, 900g glass jars; tamper-evident lid; multilingual EU-compliant label (EN/NL/GR) with EAN-13 barcode',
    specsEl: 'Γυάλινα βάζα 250g, 450g, 900g· πώμα ασφαλείας· πολύγλωσση ετικέτα ΕΕ (EN/NL/GR) με EAN-13 barcode',
    moq: '10 cases (120 jars)',
    moqEl: '10 κιβώτια (120 βάζα)',
  },
  {
    id: 'Private Label',
    format: 'Private Label / White Label',
    formatEl: 'Ιδιωτική Ετικέτα (Private Label)',
    target: 'Dutch boutique brands, hotel chains, gourmet gift companies',
    targetEl: 'Ευρωπαϊκά boutique brands, ξενοδοχειακοί όμιλοι, εταιρικά δώρα',
    specs: 'Your custom label applied to our jars; EU Directive 2024/1438 compliance check included',
    specsEl: 'Εφαρμογή της δικής σας ετικέτας στα βάζα μας· περιλαμβάνεται έλεγχος συμμόρφωσης ΕΕ 2024/1438',
    moq: '500 jars',
    moqEl: '500 βάζα',
  },
  {
    id: 'HoReCa Buckets',
    format: 'HoReCa / Foodservice Buckets',
    formatEl: 'Συσκευασίες HoReCa / Εστίασης',
    target: 'Hotels, bakeries, artisanal gelato & pastry labs',
    targetEl: 'Ξενοδοχεία, αρτοποιεία, εργαστήρια ζαχαροπλαστικής & gelato',
    specs: '3kg, 5kg, or 14kg food-grade BPA-free pails',
    specsEl: 'Δοχεία τροφίμων BPA-free 3kg, 5kg ή 14kg',
    moq: '60 kg',
    moqEl: '60 kg',
  },
  {
    id: 'Bulk Drums',
    format: 'Bulk Commercial Drums',
    formatEl: 'Χύμα Εμπορικά Βαρέλια',
    target: 'Packers, importers, food manufacturers',
    targetEl: 'Τυποποιητές, εισαγωγείς, βιομηχανίες τροφίμων',
    specs: '25kg jerrycans or 290kg food-grade steel drums',
    specsEl: 'Δοχεία 25kg ή μεταλλικά βαρέλια τροφίμων 290kg',
    moq: '300 kg',
    moqEl: '300 kg',
  },
];

const VARIETALS = [
  {
    id: 'Wild Thyme',
    name: 'Wild Mani Thyme',
    nameEl: 'Άγριο Θυμάρι Μάνης',
    botanical: 'Thymus capitatus',
    harvest: 'Summer Harvest · July',
    harvestEl: 'Θερινός Τρύγος · Ιούλιος',
    tasting: 'Intense herbal warmth, resinous Mediterranean thyme blossom, bright amber hue, and a long floral finish.',
    tastingEl: 'Έντονο βοτανικό άρωμα θυμαριού, κεχριμπαρένιο χρώμα, πλούσιο σώμα και μακρά επίγευση.',
    crystallization: 'Slow to medium natural crystallization (6–10 months); forms a fine, spreadable amber grain.',
    crystallizationEl: 'Αργή έως μέτρια φυσική κρυστάλλωση (6–10 μήνες) με λεπτόκοκκη υφή.',
  },
  {
    id: 'Wildflower / Blossom',
    name: 'Peloponnese Wildflower / Blossom',
    nameEl: 'Ανθόμελο Πελοποννήσου',
    botanical: 'Mountain Sage, Citrus & Spring Flora',
    harvest: 'Late Spring Harvest · May–June',
    harvestEl: 'Ανοιξιάτικος Τρύγος · Μάιος–Ιούνιος',
    tasting: 'Balanced floral sweetness with delicate notes of wild sage, orange blossom, and highland meadow herbs.',
    tastingEl: 'Ισορροπημένη ανθική γλυκύτητα με νότες φασκόμηλου, ανθών πορτοκαλιάς και ορεινής χλωρίδας.',
    crystallization: 'Moderate crystallization (3–6 months); naturally sets into a smooth, velvety light-gold cream.',
    crystallizationEl: 'Μέτρια κρυστάλλωση (3–6 μήνες) που δίνει απαλή, βελούδινη υφή.',
  },
  {
    id: 'Pine / Oak Honeydew',
    name: 'Highland Pine & Oak Honeydew',
    nameEl: 'Μέλι Πεύκου & Βελανιδιάς',
    botanical: 'Forest Honeydew · Mt. Mainalo & Taygetos',
    harvest: 'Autumn Harvest · Aug–Oct',
    harvestEl: 'Φθινοπωρινός Τρύγος · Αύγ–Οκτ',
    tasting: 'Deep mahogany tone, low sweetness, woody caramel depth, and elevated natural mineral content.',
    tastingEl: 'Σκούρο κεχριμπαρένιο χρώμα, χαμηλή γλυκύτητα, νότες ξύλου και καραμέλας με υψηλά ιχνοστοιχεία.',
    crystallization: 'Virtually non-crystallizing; stays fluid for 18+ months due to naturally low glucose ratio.',
    crystallizationEl: 'Πρακτικά δεν κρυσταλλώνει· παραμένει ρευστό για 18+ μήνες.',
  },
];

export default function Wholesale() {
  const [lang, setLang] = useState<WholesaleLang>('en');
  const isEl = lang === 'el';
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Inquiry Form State
  const [inquiryMode, setInquiryMode] = useState<InquiryMode>('quote');
  const [companyName, setCompanyName] = useState('');
  const [country, setCountry] = useState('Netherlands');
  const [contactName, setContactName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [vatNumber, setVatNumber] = useState('');
  const [businessType, setBusinessType] = useState('Retail / Delicatessen');
  const [estimatedVolume, setEstimatedVolume] = useState('Trial Pallet / 100–300 kg');
  const [incoterms, setIncoterms] = useState('DAP — Delivered to Warehouse');
  const [selectedVarietals, setSelectedVarietals] = useState<string[]>(['Wild Thyme']);
  const [selectedFormats, setSelectedFormats] = useState<string[]>(['Retail Jars']);
  const [notes, setNotes] = useState('');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const toggleSelection = (list: string[], setList: React.Dispatch<React.SetStateAction<string[]>>, value: string) => {
    setList(prev => (prev.includes(value) ? prev.filter(item => item !== value) : [...prev, value]));
  };

  const jumpToInquiry = (mode: InquiryMode, preselectFormat?: string) => {
    setInquiryMode(mode);
    if (preselectFormat && !selectedFormats.includes(preselectFormat)) {
      setSelectedFormats(prev => [...prev, preselectFormat]);
    }
    setSubmittedRef(null);
    const el = document.getElementById('inquiry');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);

    if (!companyName.trim() || !contactName.trim() || !email.trim()) {
      setSubmitError(isEl ? 'Παρακαλούμε συμπληρώστε τα υποχρεωτικά πεδία.' : 'Please complete all required company and contact fields.');
      return;
    }

    setIsSubmitting(true);
    const refCode = `B2B-${Date.now().toString().slice(-6)}`;

    const payload = {
      refCode,
      inquiryType: inquiryMode,
      companyName: companyName.trim(),
      country,
      contactName: contactName.trim(),
      email: email.trim(),
      phone: phone.trim(),
      vatNumber: vatNumber.trim(),
      businessType,
      estimatedVolume,
      incoterms,
      varietals: selectedVarietals,
      formats: selectedFormats,
      notes: notes.trim(),
      status: 'new',
      createdAt: new Date().toISOString(),
    };

    try {
      if (db) {
        try {
          await addDoc(collection(db, 'wholesale_inquiries'), payload);
        } catch (firestoreErr) {
          // Graceful fallback if Firestore rules haven't been redeployed yet
          console.warn('[Wholesale] Firestore collection write fallback:', firestoreErr);
        }
      }

      await Promise.all([
        sendEmail(emailTemplates.wholesaleInquiryAlert(payload)),
        sendEmail(emailTemplates.wholesaleInquiryConfirmation(email.trim(), contactName.trim(), companyName.trim(), inquiryMode)),
      ]);

      setSubmittedRef(refCode);
    } catch (err: any) {
      console.error('[Wholesale] Submission error:', err);
      setSubmitError(err?.message || 'Unable to submit inquiry. Please email info@oikonomakos.gr directly.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div id="top" className="min-h-screen bg-hive-bg text-[#2A1B0A] font-sans selection:bg-honey selection:text-white flex flex-col">
      {/* ── Navigation ── */}
      <nav className="sticky top-0 z-50 bg-hive-bg/95 backdrop-blur-md border-b border-honey/15">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 sm:h-20 flex items-center justify-between gap-4">
          <a href="#top" className="flex items-center gap-3 min-w-0">
            <div className="w-8 h-8 rounded-full bg-[#140E08] border border-honey/50 flex items-center justify-center shrink-0">
              <span className="font-display text-sm font-semibold text-honey">O</span>
            </div>
            <div className="min-w-0">
              <div className="font-display text-lg sm:text-xl tracking-wide text-[#2A1B0A] leading-none truncate">
                OIKONOMAKOS <span className="text-honey italic">Wholesale</span>
              </div>
              <div className="text-[8px] sm:text-[9px] uppercase tracking-[0.25em] text-[#8B6B3F] font-semibold mt-0.5 truncate">
                {isEl ? 'Εμπορική Πύλη B2B · Λακωνία' : 'B2B Trade & Export · Laconia, Greece'}
              </div>
            </div>
          </a>

          {/* Desktop Links */}
          <div className="hidden lg:flex items-center gap-7 text-[11px] uppercase tracking-[0.18em] font-semibold text-[#2A1B0A]/80">
            <a href="#catalog" className="hover:text-honey transition-colors">{isEl ? 'Συσκευασίες & MOQ' : 'Catalog & MOQs'}</a>
            <a href="#quality" className="hover:text-honey transition-colors">{isEl ? 'Εργαστήριο & COA' : 'Lab & COA'}</a>
            <a href="#logistics" className="hover:text-honey transition-colors">{isEl ? 'Logistics & ΕΕ' : 'Logistics & EU Trade'}</a>
            <a href="#inquiry" className="hover:text-honey transition-colors">{isEl ? 'Αίτηση Προσφοράς' : 'Trade Inquiry'}</a>
          </div>

          {/* Desktop CTAs */}
          <div className="hidden md:flex items-center gap-3 shrink-0">
            <button
              onClick={() => setLang(prev => (prev === 'en' ? 'el' : 'en'))}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-full border border-honey/30 bg-honey/10 text-honey hover:bg-honey hover:text-[#140E08] text-[10px] font-bold uppercase tracking-widest transition-all"
              title="Switch Language"
            >
              <Globe size={12} /> {isEl ? 'EN' : 'ΕΛ'}
            </button>
            <button
              onClick={() => jumpToInquiry('sample')}
              className="px-4 py-2.5 border border-honey/40 text-[#2A1B0A] hover:border-honey hover:bg-hive-panel text-[10px] uppercase tracking-[0.18em] font-bold rounded-[2px] transition-all"
            >
              {isEl ? 'Κουτί Δειγμάτων' : 'Request Sample Kit'}
            </button>
            <button
              onClick={() => jumpToInquiry('quote')}
              className="px-4 py-2.5 bg-[#140E08] text-honey hover:bg-honey hover:text-[#140E08] text-[10px] uppercase tracking-[0.18em] font-bold rounded-[2px] transition-all"
            >
              {isEl ? 'Τιμοκατάλογος B2B' : 'Request Price List'}
            </button>
          </div>

          {/* Mobile Controls */}
          <div className="flex md:hidden items-center gap-2">
            <button
              onClick={() => setLang(prev => (prev === 'en' ? 'el' : 'en'))}
              className="flex items-center gap-1 px-2.5 py-1 rounded-full border border-honey/30 bg-honey/10 text-honey text-[10px] font-bold uppercase"
            >
              <Globe size={11} /> {isEl ? 'EN' : 'ΕΛ'}
            </button>
            <button
              onClick={() => setMobileMenuOpen(prev => !prev)}
              className="p-2 text-[#2A1B0A] hover:text-honey transition-colors"
              aria-label="Toggle navigation"
            >
              {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-honey/15 bg-hive-bg px-4 py-5 space-y-4">
            <div className="grid grid-cols-2 gap-3 text-xs uppercase tracking-wider font-semibold">
              <a href="#catalog" onClick={() => setMobileMenuOpen(false)} className="py-2 border-b border-honey/10">
                {isEl ? 'Συσκευασίες & MOQ' : 'Catalog & MOQs'}
              </a>
              <a href="#quality" onClick={() => setMobileMenuOpen(false)} className="py-2 border-b border-honey/10">
                {isEl ? 'Εργαστήριο & COA' : 'Lab & COA'}
              </a>
              <a href="#logistics" onClick={() => setMobileMenuOpen(false)} className="py-2 border-b border-honey/10">
                {isEl ? 'Logistics & ΕΕ' : 'Logistics & EU Trade'}
              </a>
              <a href="#inquiry" onClick={() => setMobileMenuOpen(false)} className="py-2 border-b border-honey/10">
                {isEl ? 'Αίτηση Προσφοράς' : 'Trade Inquiry'}
              </a>
            </div>
            <div className="flex flex-col gap-2.5 pt-2">
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  jumpToInquiry('quote');
                }}
                className="w-full py-3 bg-[#140E08] text-honey text-[11px] uppercase tracking-[0.18em] font-bold rounded-[2px]"
              >
                {isEl ? 'Αίτηση Τιμοκαταλόγου & MOQ' : 'Request Trade Price List & MOQs'}
              </button>
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  jumpToInquiry('sample');
                }}
                className="w-full py-3 border border-honey/40 text-[#2A1B0A] text-[11px] uppercase tracking-[0.18em] font-bold rounded-[2px]"
              >
                {isEl ? 'Παραγγελία B2B Sample Box (€39)' : 'Order a B2B Sample Box (€39)'}
              </button>
            </div>
          </div>
        )}
      </nav>

      {/* ── A. Above the Fold (Hero Section) ── */}
      <section className="relative border-b border-honey/20 bg-gradient-to-b from-hive-bg to-hive-panel/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-14 sm:py-20 lg:py-24 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2.5 px-3 py-1.5 bg-honey/10 border border-honey/30 rounded-[2px] text-[10px] uppercase tracking-[0.22em] font-bold text-[#9E6000]">
              <span>{isEl ? 'Απευθείας από Παραγωγό · Λακωνία' : 'Direct Producer Supply · 10 Metric Tons Annual Capacity'}</span>
            </div>

            <h1 className="font-display text-4xl sm:text-5xl lg:text-[3.65rem] leading-[1.06] font-light text-[#2A1B0A]">
              {isEl ? (
                <>
                  Μονοποικιλιακό Ελληνικό Μέλι Θυμαριού & Ανθέων —{' '}
                  <span className="italic text-honey">Απευθείας από τη Λακωνία</span>
                </>
              ) : (
                <>
                  Single-Origin Greek Thyme &amp; Blossom Honey —{' '}
                  <span className="italic text-honey">Direct from Laconia Producers</span>
                </>
              )}
            </h1>

            <p className="text-sm sm:text-base lg:text-lg text-[#3D2B1F] leading-relaxed max-w-2xl font-light">
              {isEl
                ? 'Εργαστηριακά πιστοποιημένο αγνό μέλι σε γυάλινα βάζα λιανικής, ιδιωτική ετικέτα (Private Label) ή χύμα δοχεία εστίασης και βαρέλια. Πλήρης ιχνηλασιμότητα ΕΕ και ενδοκοινοτική τιμολόγηση VIES 0% ΦΠΑ.'
                : 'Lab-verified raw honey available in retail-ready glass jars, private label, or bulk foodservice drums. Full EU traceability and intra-community VAT invoicing.'}
            </p>

            {/* Primary CTAs */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5 pt-2">
              <button
                onClick={() => jumpToInquiry('quote')}
                className="px-7 py-4 bg-[#140E08] text-honey hover:bg-honey hover:text-[#140E08] text-xs uppercase tracking-[0.2em] font-bold rounded-[2px] transition-all flex items-center justify-center gap-2.5 shadow-md"
              >
                <span>{isEl ? 'Αίτηση Τιμοκαταλόγου & MOQ' : 'Request Trade Price List & MOQs'}</span>
                <ArrowRight size={15} />
              </button>
              <button
                onClick={() => jumpToInquiry('sample')}
                className="px-7 py-4 bg-white border border-honey/50 text-[#2A1B0A] hover:border-honey hover:bg-hive-panel text-xs uppercase tracking-[0.2em] font-bold rounded-[2px] transition-all flex items-center justify-center gap-2.5"
              >
                <Package size={15} className="text-honey" />
                <span>{isEl ? 'Παραγγελία B2B Sample Box' : 'Order a B2B Sample Box'}</span>
              </button>
            </div>
          </div>

          {/* Right Editorial Trade Summary Card */}
          <div className="lg:col-span-5">
            <div className="bg-[#140E08] text-[#FFFDF5] border border-honey/30 rounded-[2px] p-6 sm:p-8 shadow-2xl space-y-6">
              <div className="aspect-[16/10] w-full overflow-hidden rounded-[2px] border border-honey/20 relative">
                <img
                  src="/mani_landscape.png"
                  alt="Oikonomakos Apiaries in Laconia, Greece"
                  className="w-full h-full object-cover opacity-85"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#140E08] via-transparent to-transparent" />
                <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between text-[10px] uppercase tracking-widest text-honey font-bold">
                  <span>Sparta &amp; Mani, Laconia</span>
                  <span>Harvest 2026</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 pt-1">
                <div className="border-l border-honey/40 pl-3">
                  <div className="text-[9px] uppercase tracking-widest text-white/50 font-semibold">
                    {isEl ? 'Ετήσια Παραγωγή' : 'Annual Capacity'}
                  </div>
                  <div className="font-display text-2xl text-honey mt-0.5">10 Metric Tons</div>
                </div>
                <div className="border-l border-honey/40 pl-3">
                  <div className="text-[9px] uppercase tracking-widest text-white/50 font-semibold">
                    {isEl ? 'Μεταφορά GR → NL' : 'Transit GR → NL'}
                  </div>
                  <div className="font-display text-2xl text-white mt-0.5">5–7 Days</div>
                </div>
                <div className="border-l border-honey/40 pl-3">
                  <div className="text-[9px] uppercase tracking-widest text-white/50 font-semibold">
                    {isEl ? 'Ενδοκοινοτικός ΦΠΑ' : 'EU VIES VAT'}
                  </div>
                  <div className="font-display text-2xl text-white mt-0.5">0% Reverse</div>
                </div>
                <div className="border-l border-honey/40 pl-3">
                  <div className="text-[9px] uppercase tracking-widest text-white/50 font-semibold">
                    {isEl ? 'Στάνταρ Υγρασίας' : 'Batch Moisture'}
                  </div>
                  <div className="font-display text-2xl text-honey mt-0.5">&lt; 17.5%</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Trust Strip */}
        <div className="bg-[#140E08] text-[#FFFDF5] border-t border-honey/20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6 text-[11px] uppercase tracking-[0.16em] font-semibold">
            <div className="flex items-center gap-2.5 text-white/90">
              <ShieldCheck size={15} className="text-honey shrink-0" />
              <span>{isEl ? '100% Ελληνικό Μονοποικιλιακό (Λακωνία)' : '100% Greek Single-Origin (Laconia)'}</span>
            </div>
            <div className="flex items-center gap-2.5 text-white/90">
              <FileCheck2 size={15} className="text-honey shrink-0" />
              <span>{isEl ? 'Πιστοποιητικό COA ISO ανά Παρτίδα' : 'ISO-Accredited Lab COA per Batch'}</span>
            </div>
            <div className="flex items-center gap-2.5 text-white/90">
              <Scale size={15} className="text-honey shrink-0" />
              <span>{isEl ? '30+ Χρόνια Μελισσοκομική Παράδοση' : '30+ Years Apiculture Heritage'}</span>
            </div>
            <div className="flex items-center gap-2.5 text-white/90">
              <Building2 size={15} className="text-honey shrink-0" />
              <span>{isEl ? 'Εγγεγραμμένο στο EU VIES / myDATA' : 'EU VIES Registered'}</span>
            </div>
          </div>
        </div>
      </section>

      {/* ── B. Product Catalog & Packaging Formats ── */}
      <section id="catalog" className="py-16 sm:py-24 max-w-7xl mx-auto px-4 sm:px-6 w-full">
        <div className="max-w-3xl mb-12 space-y-3">
          <div className="text-[10px] uppercase tracking-[0.28em] text-[#9E6000] font-bold">
            {isEl ? 'Εμπορικός Κατάλογος & MOQ' : 'Product Catalog & Packaging Formats'}
          </div>
          <h2 className="font-display text-3xl sm:text-4xl md:text-5xl font-light text-[#2A1B0A]">
            {isEl ? 'Μορφές Συσκευασίας & Ελάχιστες Ποσότητες' : 'Structured Formats from Retail Shelf to Industrial Drum'}
          </h2>
          <p className="text-sm sm:text-base text-[#3D2B1F] font-light">
            {isEl
              ? 'Σαφείς προδιαγραφές συσκευασίας και MOQ για διανομείς, delicatessen, ξενοδοχεία και εταιρείες ιδιωτικής ετικέτας.'
              : 'Transparent SKUs, packaging specifications, and Minimum Order Quantities (MOQs) tailored for European retail, HoReCa, private label, and industrial packers.'}
          </p>
        </div>

        {/* Desktop Table */}
        <div className="hidden md:block bg-white border border-honey/25 rounded-[2px] shadow-sm overflow-hidden mb-14">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#140E08] text-honey text-[10px] uppercase tracking-[0.2em] font-bold">
                <th className="py-4 px-6">{isEl ? 'Μορφή / SKU' : 'Format'}</th>
                <th className="py-4 px-6">{isEl ? 'Απευθύνεται σε' : 'Target Buyer'}</th>
                <th className="py-4 px-6">{isEl ? 'Προδιαγραφές Συσκευασίας' : 'Packaging Specs'}</th>
                <th className="py-4 px-6 whitespace-nowrap">{isEl ? 'Προτεινόμενο MOQ' : 'Suggested MOQ'}</th>
                <th className="py-4 px-6 text-right">{isEl ? 'Ενέργεια' : 'Trade Action'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-honey/15 text-sm">
              {PACKAGING_FORMATS.map((row) => (
                <tr key={row.id} className="hover:bg-hive-panel/40 transition-colors">
                  <td className="py-5 px-6 font-display text-xl text-[#2A1B0A] font-medium align-top">
                    {isEl ? row.formatEl : row.format}
                  </td>
                  <td className="py-5 px-6 text-[#3D2B1F] align-top leading-relaxed">
                    {isEl ? row.targetEl : row.target}
                  </td>
                  <td className="py-5 px-6 text-[#3D2B1F] align-top leading-relaxed">
                    {isEl ? row.specsEl : row.specs}
                  </td>
                  <td className="py-5 px-6 font-bold text-[#9E6000] whitespace-nowrap align-top">
                    {isEl ? row.moqEl : row.moq}
                  </td>
                  <td className="py-5 px-6 text-right align-top">
                    <button
                      onClick={() => jumpToInquiry('quote', row.id)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-honey/40 hover:bg-honey hover:text-[#140E08] text-[10px] uppercase tracking-wider font-bold rounded-[2px] transition-all whitespace-nowrap"
                    >
                      {isEl ? 'Αίτηση Προσφοράς' : 'Request Quote'} <ArrowRight size={12} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Mobile Format Cards */}
        <div className="md:hidden space-y-4 mb-12">
          {PACKAGING_FORMATS.map((row) => (
            <div key={row.id} className="bg-white border border-honey/25 rounded-[2px] p-5 space-y-3 shadow-xs">
              <div className="flex items-start justify-between gap-3 border-b border-honey/15 pb-3">
                <h3 className="font-display text-2xl text-[#2A1B0A] leading-tight">
                  {isEl ? row.formatEl : row.format}
                </h3>
                <span className="shrink-0 px-2.5 py-1 bg-honey/15 text-[#9E6000] text-[10px] font-bold uppercase tracking-wider rounded-[2px]">
                  MOQ: {isEl ? row.moqEl : row.moq}
                </span>
              </div>
              <div className="space-y-2 text-xs text-[#3D2B1F]">
                <div>
                  <span className="text-[10px] uppercase tracking-wider text-[#8B6B3F] font-bold block">
                    {isEl ? 'Αγοραστές' : 'Target Buyer'}
                  </span>
                  {isEl ? row.targetEl : row.target}
                </div>
                <div>
                  <span className="text-[10px] uppercase tracking-wider text-[#8B6B3F] font-bold block">
                    {isEl ? 'Προδιαγραφές' : 'Packaging Specs'}
                  </span>
                  {isEl ? row.specsEl : row.specs}
                </div>
              </div>
              <button
                onClick={() => jumpToInquiry('quote', row.id)}
                className="w-full py-2.5 border border-honey/40 text-[#2A1B0A] hover:bg-honey text-[10px] uppercase tracking-widest font-bold rounded-[2px] transition-all"
              >
                {isEl ? 'Αίτηση Προσφοράς' : 'Request Wholesale Quote'}
              </button>
            </div>
          ))}
        </div>

        {/* Single-Origin Varietals */}
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 border-b border-honey/20 pb-4">
            <div>
              <div className="text-[10px] uppercase tracking-[0.25em] text-[#9E6000] font-bold">
                {isEl ? 'Διαθέσιμες Ποικιλίες Σοδειάς' : 'Single-Origin Varietal Profiles'}
              </div>
              <h3 className="font-display text-2xl sm:text-3xl text-[#2A1B0A] font-light mt-1">
                {isEl ? 'Γευστικά Χαρακτηριστικά, Τρύγος & Κρυστάλλωση' : 'Tasting Notes, Harvest Windows & Crystallization Behavior'}
              </h3>
            </div>
            <button
              onClick={() => jumpToInquiry('sample')}
              className="text-xs uppercase tracking-widest font-bold text-honey hover:text-[#2A1B0A] transition-colors flex items-center gap-1.5"
            >
              {isEl ? 'Δοκιμάστε και τις 3 ποικιλίες στο Sample Box' : 'Taste all 3 varietals in our Sample Box'} <ArrowRight size={13} />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {VARIETALS.map((v) => (
              <div key={v.id} className="bg-hive-panel/60 border border-honey/25 rounded-[2px] p-6 sm:p-7 flex flex-col justify-between space-y-5">
                <div className="space-y-3">
                  <div className="text-[9px] uppercase tracking-[0.2em] text-[#9E6000] font-bold">
                    {isEl ? v.harvestEl : v.harvest}
                  </div>
                  <div>
                    <h4 className="font-display text-2xl text-[#2A1B0A]">{isEl ? v.nameEl : v.name}</h4>
                    <div className="text-xs italic text-[#8B6B3F] mt-0.5">{v.botanical}</div>
                  </div>
                  <div className="pt-2 border-t border-honey/15 space-y-2.5 text-xs sm:text-sm text-[#3D2B1F] leading-relaxed">
                    <p>
                      <strong className="text-[#2A1B0A] uppercase text-[10px] tracking-wider block mb-0.5">
                        {isEl ? 'Γευστικό Προφίλ' : 'Tasting Notes'}
                      </strong>
                      {isEl ? v.tastingEl : v.tasting}
                    </p>
                    <p>
                      <strong className="text-[#2A1B0A] uppercase text-[10px] tracking-wider block mb-0.5">
                        {isEl ? 'Συμπεριφορά Κρυστάλλωσης' : 'Crystallization Behavior'}
                      </strong>
                      {isEl ? v.crystallizationEl : v.crystallization}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── C. Quality Assurance & Lab Specifications ── */}
      <section id="quality" className="bg-[#140E08] text-[#FFFDF5] py-16 sm:py-24 border-y border-honey/25">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-12">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 border-b border-honey/20 pb-8">
            <div className="max-w-2xl space-y-3">
              <div className="text-[10px] uppercase tracking-[0.3em] text-honey font-bold">
                {isEl ? 'Ποιοτικός Έλεγχος & Εργαστηριακές Προδιαγραφές' : 'Quality Assurance & Lab Specifications'}
              </div>
              <h2 className="font-display text-3xl sm:text-4xl md:text-5xl font-light text-white">
                {isEl
                  ? 'Εργαστηριακά Τεκμηριωμένη Καθαρότητα σε Κάθε Παρτίδα'
                  : 'Analytical Proof Behind Every Commercial Batch'}
              </h2>
              <p className="text-sm sm:text-base text-white/75 font-light leading-relaxed">
                {isEl
                  ? 'Κάθε εξαγόμενη παρτίδα συνοδεύεται από επίσημο Πιστοποιητικό Ανάλυσης (COA) διαπιστευμένου εργαστηρίου ISO/IEC 17025.'
                  : 'Every pallet and drum lot ships with a lot-specific Certificate of Analysis (COA) verifying low moisture, unheated enzymatic integrity, pollen origin, and zero residues.'}
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 shrink-0">
              <button
                onClick={downloadSampleCOAPdf}
                className="px-6 py-3.5 bg-honey text-[#140E08] hover:bg-white text-xs uppercase tracking-[0.18em] font-bold rounded-[2px] transition-all flex items-center justify-center gap-2"
              >
                <Download size={15} />
                <span>{isEl ? 'Λήψη Δείγματος COA (PDF)' : 'Download Sample COA (PDF)'}</span>
              </button>
              <Link
                to="/verify"
                className="px-6 py-3.5 border border-honey/40 text-honey hover:bg-honey/10 text-xs uppercase tracking-[0.18em] font-bold rounded-[2px] transition-all flex items-center justify-center gap-2"
              >
                <FileCheck2 size={15} />
                <span>{isEl ? 'Επαλήθευση Παρτίδας' : 'Live Batch Lookup'}</span>
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <div className="bg-[#1D150D] border border-honey/25 p-6 rounded-[2px] space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-[10px] uppercase tracking-widest text-honey font-bold">
                  {isEl ? 'Περιεκτικότητα Υγρασίας' : 'Moisture Content'}
                </span>
                <Droplets size={16} className="text-honey" />
              </div>
              <div className="font-display text-4xl text-white">&lt; 17.5%</div>
              <p className="text-xs text-white/70 leading-relaxed">
                {isEl
                  ? 'Σημαντικά χαμηλότερη από το νόμιμο όριο του 20% της ΕΕ, εξασφαλίζοντας σταθερότητα στο ράφι χωρίς ζύμωση.'
                  : 'Well below the 20% EU legal limit, preventing fermentation and ensuring long-term shelf stability.'}
              </p>
            </div>

            <div className="bg-[#1D150D] border border-honey/25 p-6 rounded-[2px] space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-[10px] uppercase tracking-widest text-honey font-bold">
                  HMF (Hydroxymethylfurfural)
                </span>
                <FlaskConical size={16} className="text-honey" />
              </div>
              <div className="font-display text-4xl text-white">&lt; 10 mg/kg</div>
              <p className="text-xs text-white/70 leading-relaxed">
                {isEl
                  ? 'Το ανώτατο όριο ΕΕ είναι 40 mg/kg. Αποδεικνύει ωμή εξαγωγή εν ψυχρώ χωρίς θερμική επεξεργασία.'
                  : 'EU maximum is 40 mg/kg. Confirms cold-extracted, unheated handling from comb to drum.'}
              </p>
            </div>

            <div className="bg-[#1D150D] border border-honey/25 p-6 rounded-[2px] space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-[10px] uppercase tracking-widest text-honey font-bold">
                  {isEl ? 'Δραστικότητα Διαστάσης' : 'Diastase Activity'}
                </span>
                <Microscope size={16} className="text-honey" />
              </div>
              <div className="font-display text-4xl text-white">&gt; 15 Schade</div>
              <p className="text-xs text-white/70 leading-relaxed">
                {isEl
                  ? 'Υψηλή ενζυμική δραστικότητα (ελάχιστο ΕΕ: 8 Schade), επιβεβαιώνοντας ζωντανά φυσικά ένζυμα.'
                  : 'Exceeds the 8 Schade EU baseline—verifies active, intact natural enzymes.'}
              </p>
            </div>

            <div className="bg-[#1D150D] border border-honey/25 p-6 rounded-[2px] space-y-2.5 md:col-span-1 lg:col-span-1">
              <div className="text-[10px] uppercase tracking-widest text-honey font-bold">
                {isEl ? 'Γυρεοσκοπικός Έλεγχος' : 'Pollen & Botanical Verification'}
              </div>
              <div className="font-display text-2xl text-white">Thymus capitatus</div>
              <p className="text-xs text-white/70 leading-relaxed">
                {isEl
                  ? 'Μελισσοπαλυνολογική ανάλυση που επιβεβαιώνει κυρίαρχη συγκέντρωση γυρεόκοκκων θυμαριού στις παρτίδες Μάνης.'
                  : 'Melissopalynological microscopy confirming dominant Thymus capitatus pollen counts for single-origin thyme lots.'}
              </p>
            </div>

            <div className="bg-[#1D150D] border border-honey/25 p-6 rounded-[2px] space-y-2.5 md:col-span-1 lg:col-span-2">
              <div className="text-[10px] uppercase tracking-widest text-honey font-bold">
                {isEl ? 'Έλεγχος Καταλοίπων & Νοθείας' : 'Residue & Purity Screening (LC-MS/MS & NMR/IRMS)'}
              </div>
              <div className="font-display text-2xl text-white">
                {isEl ? 'Μηδενικά Αντιβιοτικά & Ακαρεοκτόνα' : 'Zero Antibiotics, Zero Acaricide Residues, Zero Syrup Adulteration'}
              </div>
              <p className="text-xs text-white/70 leading-relaxed">
                {isEl
                  ? 'Πλήρης απουσία αντιβιοτικών και υπολειμμάτων φαρμάκων. Δυνατότητα πρόσθετης ανάλυσης NMR / EA-IRMS για μεγάλους εισαγωγείς.'
                  : 'Screened free of antibiotics and synthetic acaricide residues. Full NMR and EA-IRMS authenticity profiling available for contract & importer buyers to guarantee zero exogenous sugar syrups.'}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ── D. Logistics, Shipping & Trade Terms (Greece & Netherlands) ── */}
      <section id="logistics" className="py-16 sm:py-24 max-w-7xl mx-auto px-4 sm:px-6 w-full space-y-12">
        <div className="max-w-3xl space-y-3">
          <div className="text-[10px] uppercase tracking-[0.28em] text-[#9E6000] font-bold">
            {isEl ? 'Logistics, Αποστολές & Όροι Εμπορίου' : 'Logistics, Shipping & Trade Terms (Greece & Netherlands)'}
          </div>
          <h2 className="font-display text-3xl sm:text-4xl md:text-5xl font-light text-[#2A1B0A]">
            {isEl
              ? 'Απρόσκοπτη Ενδοκοινοτική Διακίνηση προς Ολλανδία & ΕΕ'
              : 'Seamless Intra-Community Freight from Sparta to Rotterdam & Amsterdam'}
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white border border-honey/25 p-6 sm:p-8 rounded-[2px] space-y-3 shadow-xs">
            <div className="flex items-center gap-2.5 text-honey">
              <Building2 size={18} />
              <span className="text-[10px] uppercase tracking-widest font-bold text-[#9E6000]">
                {isEl ? 'Ενδοκοινοτικό Εμπόριο ΕΕ (0% ΦΠΑ)' : 'EU Intra-Community Trade (0% VAT)'}
              </span>
            </div>
            <h3 className="font-display text-2xl text-[#2A1B0A]">
              {isEl ? 'Τιμολόγηση myDATA & Reverse Charge' : 'Valid myDATA Invoices & VIES 0% VAT'}
            </h3>
            <p className="text-sm text-[#3D2B1F] leading-relaxed font-light">
              {isEl
                ? 'Εκδίδουμε έγκυρα ενδοκοινοτικά τιμολόγια μέσω myDATA. Ευρωπαίοι και Ολλανδοί αγοραστές με ενεργό ΑΦΜ στο σύστημα VIES τιμολογούνται με 0% ΦΠΑ (αντιστροφή επιβάρυνσης).'
                : 'We issue compliant EU commercial invoices via Greek myDATA. Dutch and EU buyers with an active VIES-verified VAT number are billed at 0% VAT (intra-community reverse charge).'}
            </p>
          </div>

          <div className="bg-white border border-honey/25 p-6 sm:p-8 rounded-[2px] space-y-3 shadow-xs">
            <div className="flex items-center gap-2.5 text-honey">
              <Truck size={18} />
              <span className="text-[10px] uppercase tracking-widest font-bold text-[#9E6000]">
                {isEl ? 'Παλετοποίηση & Χρόνος Μεταφοράς' : 'Palletization & Transit'}
              </span>
            </div>
            <h3 className="font-display text-2xl text-[#2A1B0A]">
              {isEl ? 'Ευρωπαλέτες (120 × 80 cm) · 5–7 Εργάσιμες' : 'Euro-Pallets (120 × 80 cm) · 5–7 Business Days'}
            </h3>
            <p className="text-sm text-[#3D2B1F] leading-relaxed font-light">
              {isEl
                ? 'Οι παραγγελίες αποστέλλονται σε τυποποιημένες ευρωπαλέτες με προστατευτικά γωνιών και φιλμ συσκευασίας μέσω οδικής μεταφοράς (groupage/LTL) από Σπάρτη/Πειραιά προς Ολλανδία σε 5–7 εργάσιμες ημέρες.'
                : 'Orders ship on standard Euro-pallets (120 × 80 cm), shrink-wrapped with reinforced corner protectors, via temperature-monitored road freight (groupage/LTL) from Greece to the Netherlands in 5–7 business days.'}
            </p>
          </div>

          <div className="bg-white border border-honey/25 p-6 sm:p-8 rounded-[2px] space-y-3 shadow-xs">
            <div className="flex items-center gap-2.5 text-honey">
              <Globe size={18} />
              <span className="text-[10px] uppercase tracking-widest font-bold text-[#9E6000]">
                Incoterms 2020
              </span>
            </div>
            <h3 className="font-display text-2xl text-[#2A1B0A]">EXW Greece &amp; DAP Warehouse</h3>
            <p className="text-sm text-[#3D2B1F] leading-relaxed font-light">
              {isEl
                ? 'Ευέλικτοι όροι παράδοσης: EXW (Ex Works Σπάρτη / Πειραιάς) για μεταφορικές της επιλογής σας, ή DAP (Delivered at Place) απευθείας στην αποθήκη σας στην Ολλανδία ή την Ελλάδα.'
                : 'Choose EXW (Ex Works Sparta/Piraeus, Greece) if you manage your own freight forwarder, or DAP (Delivered at Place) delivered directly to your Dutch or European warehouse dock.'}
            </p>
          </div>

          <div className="bg-hive-panel border border-honey/40 p-6 sm:p-8 rounded-[2px] space-y-4 shadow-xs">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5 text-honey">
                <Package size={18} />
                <span className="text-[10px] uppercase tracking-widest font-bold text-[#9E6000]">
                  {isEl ? 'Πολιτική Δειγμάτων B2B' : 'B2B Sample Kit Policy'}
                </span>
              </div>
              <span className="px-2.5 py-0.5 bg-[#140E08] text-honey text-[10px] font-bold uppercase tracking-wider rounded-[2px]">
                €39 · Credited Back
              </span>
            </div>
            <h3 className="font-display text-2xl text-[#2A1B0A]">
              {isEl ? 'Δοκιμάστε σε 48 Ώρες (DHL/UPS Express)' : 'Evaluate All 3 Varietals in 48 Hours'}
            </h3>
            <p className="text-sm text-[#3D2B1F] leading-relaxed font-light">
              {isEl
                ? 'Αποστέλλουμε το πλήρες B2B Sample Kit (3 × 250g βάζα Θυμαριού, Ανθέων & Πεύκου + έντυπα COA) με DHL/UPS Express σε 48 ώρες (€39). Το ποσό πιστώνεται 100% στην πρώτη σας χονδρική παραγγελία.'
                : 'Paid B2B Sample Kit (€39 via DHL/UPS Express to NL & EU) includes 3 × 250g tasting jars (Thyme, Blossom, Pine) plus printed COA documentation—100% credited back on your first wholesale order.'}
            </p>
            <button
              onClick={() => jumpToInquiry('sample')}
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#140E08] text-honey hover:bg-honey hover:text-[#140E08] text-[10px] uppercase tracking-widest font-bold rounded-[2px] transition-all"
            >
              {isEl ? 'Παραγγελία Sample Kit (€39)' : 'Order Sample Kit (€39)'} <ArrowRight size={13} />
            </button>
          </div>
        </div>

        {/* EU Labeling & Compliance Strip */}
        <div className="bg-hive-panel/50 border border-honey/25 p-6 sm:p-8 rounded-[2px] grid grid-cols-1 md:grid-cols-3 gap-6 text-xs text-[#3D2B1F]">
          <div className="space-y-1.5">
            <div className="text-[10px] uppercase tracking-widest text-[#9E6000] font-bold">
              {isEl ? 'Οδηγία ΕΕ 2024/1438' : 'EU Directive 2024/1438 Labeling'}
            </div>
            <p className="leading-relaxed">
              {isEl
                ? 'Σαφής αναγραφή «Origin: Greece» στο κύριο οπτικό πεδίο, κωδικός παρτίδας LOT, ανάλωση κατά προτίμηση πριν από και στοιχεία παραγωγού.'
                : 'Retail labels display "Origin: Greece" in the principal field of vision, batch LOT number, best-before date, net weight, and operator address.'}
            </p>
          </div>
          <div className="space-y-1.5">
            <div className="text-[10px] uppercase tracking-widest text-[#9E6000] font-bold">
              {isEl ? 'GS1 Barcodes (EAN-13)' : 'Retail Barcode Integration'}
            </div>
            <p className="leading-relaxed">
              {isEl
                ? 'Έτοιμοι κωδικοί GS1 EAN-13 ανά μέγεθος βάζου (250g, 450g, 900g) για άμεση ένταξη σε συστήματα λιανικής και αποθήκες.'
                : 'GS1 EAN-13 barcode formatting per SKU size (250g, 450g, 900g) ready for Dutch & European supermarket and specialty distributor POS systems.'}
            </p>
          </div>
          <div className="space-y-1.5">
            <div className="text-[10px] uppercase tracking-widest text-[#9E6000] font-bold">
              {isEl ? 'Υγειονομική Τυποποίηση & HACCP' : 'Certified Bottling & HACCP Traceability'}
            </div>
            <p className="leading-relaxed">
              {isEl
                ? 'Τυποποίηση σε εγκεκριμένη μονάδα με πλήρες αρχείο HACCP που συνδέει κάθε κωδικό LOT με τον αντίστοιχο τρύγο.'
                : 'Every B2B jar and drum is bottled in an EU-registered facility with documented HACCP logs linking each LOT code back to the specific apiary harvest.'}
            </p>
          </div>
        </div>
      </section>

      {/* ── E. Wholesale Inquiry & Onboarding Form ── */}
      <section id="inquiry" className="py-16 sm:py-24 bg-[#FAF6EC] border-t border-honey/20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6">
          <div className="text-center max-w-2xl mx-auto mb-10 space-y-3">
            <div className="text-[10px] uppercase tracking-[0.3em] text-[#9E6000] font-bold">
              {isEl ? 'Έντυπο Εμπορικής Συνεργασίας B2B' : 'Wholesale Inquiry & Buyer Onboarding'}
            </div>
            <h2 className="font-display text-3xl sm:text-4xl md:text-5xl font-light text-[#2A1B0A]">
              {inquiryMode === 'sample'
                ? isEl ? 'Αίτηση B2B Sample Box (€39)' : 'Order Your B2B Sample Kit'
                : isEl ? 'Αίτηση Τιμοκαταλόγου & Προσφοράς' : 'Request Trade Price List & Quote'}
            </h2>
            <p className="text-sm text-[#3D2B1F] font-light">
              {isEl
                ? 'Συμπληρώστε τα στοιχεία της επιχείρησής σας και θα λάβετε αναλυτικό τιμοκατάλογο, MOQ και διαθέσιμα COA εντός 1 εργάσιμης ημέρας.'
                : 'Provide your company profile and volume requirements below. Our export desk responds with pro-forma pricing, MOQs, and batch COAs within 1 business day.'}
            </p>
          </div>

          <div className="bg-white border border-honey/30 rounded-[2px] shadow-lg overflow-hidden">
            {/* Mode Switcher */}
            <div className="grid grid-cols-2 border-b border-honey/20 bg-[#140E08]">
              <button
                type="button"
                onClick={() => setInquiryMode('quote')}
                className={`py-4 px-4 text-[10px] sm:text-xs uppercase tracking-[0.18em] font-bold transition-all ${
                  inquiryMode === 'quote' ? 'bg-honey text-[#140E08]' : 'text-white/70 hover:text-white'
                }`}
              >
                {isEl ? 'Τιμοκατάλογος & Προσφορά B2B' : 'Wholesale Price List / Quote'}
              </button>
              <button
                type="button"
                onClick={() => setInquiryMode('sample')}
                className={`py-4 px-4 text-[10px] sm:text-xs uppercase tracking-[0.18em] font-bold transition-all ${
                  inquiryMode === 'sample' ? 'bg-honey text-[#140E08]' : 'text-white/70 hover:text-white'
                }`}
              >
                {isEl ? 'B2B Sample Kit (€39 DHL/UPS)' : 'Order Sample Kit (€39 Express)'}
              </button>
            </div>

            {submittedRef ? (
              <div className="p-8 sm:p-12 text-center space-y-5">
                <div className="w-14 h-14 rounded-full bg-honey/15 border border-honey/40 flex items-center justify-center mx-auto text-honey">
                  <CheckCircle2 size={28} />
                </div>
                <div className="space-y-2">
                  <div className="text-[10px] uppercase tracking-[0.25em] text-[#9E6000] font-bold">
                    Reference: {submittedRef}
                  </div>
                  <h3 className="font-display text-3xl text-[#2A1B0A]">
                    {isEl ? 'Το Αίτημά σας Καταχωρήθηκε' : 'Trade Request Received'}
                  </h3>
                  <p className="text-sm text-[#3D2B1F] max-w-md mx-auto leading-relaxed">
                    {inquiryMode === 'sample'
                      ? isEl
                        ? `Ευχαριστούμε, ${contactName}. Θα αποστείλουμε σύνδεσμο πληρωμής (€39) και στοιχεία αποστολής DHL/UPS στο ${email} εντός 24 ωρών.`
                        : `Thank you, ${contactName}. Our export desk will send your €39 DHL/UPS Sample Box payment link and dispatch confirmation to ${email} within 1 business day.`
                      : isEl
                        ? `Ευχαριστούμε, ${contactName}. Το τμήμα εξαγωγών μας θα αποστείλει τον τιμοκατάλογο B2B και τα σχετικά COA στο ${email} εντός 24 ωρών.`
                        : `Thank you, ${contactName}. Our trade desk is preparing your tailored wholesale quote and batch COAs for ${companyName} and will reply to ${email} within 1 business day.`}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setSubmittedRef(null)}
                  className="px-6 py-2.5 border border-honey/40 text-xs uppercase tracking-widest font-bold text-[#2A1B0A] hover:bg-hive-panel rounded-[2px] transition-all"
                >
                  {isEl ? 'Νέα Αίτηση' : 'Submit Another Request'}
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="p-6 sm:p-10 space-y-6">
                {submitError && (
                  <div className="p-3.5 bg-red-50 border border-red-200 text-red-700 text-xs rounded-[2px]">
                    {submitError}
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label className="block text-[10px] uppercase tracking-widest text-[#8B6B3F] font-bold mb-1.5">
                      {isEl ? 'Επωνυμία Εταιρείας *' : 'Company Name *'}
                    </label>
                    <input
                      type="text"
                      required
                      value={companyName}
                      onChange={(e) => setCompanyName(e.target.value)}
                      placeholder="e.g., Van der Berg Delicatessen B.V."
                      className="w-full border border-honey/30 bg-hive-bg/40 px-4 py-3 text-sm text-[#2A1B0A] focus:outline-none focus:border-honey rounded-[2px]"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] uppercase tracking-widest text-[#8B6B3F] font-bold mb-1.5">
                      {isEl ? 'Χώρα *' : 'Country *'}
                    </label>
                    <select
                      value={country}
                      onChange={(e) => setCountry(e.target.value)}
                      className="w-full border border-honey/30 bg-hive-bg/40 px-4 py-3 text-sm text-[#2A1B0A] focus:outline-none focus:border-honey rounded-[2px]"
                    >
                      <option value="Netherlands">Netherlands</option>
                      <option value="Greece">Greece</option>
                      <option value="Germany">Germany</option>
                      <option value="Belgium">Belgium</option>
                      <option value="France">France</option>
                      <option value="United Kingdom">United Kingdom</option>
                      <option value="Other EU">Other EU Member State</option>
                      <option value="Other International">Other International</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[10px] uppercase tracking-widest text-[#8B6B3F] font-bold mb-1.5">
                      {isEl ? 'Ονοματεπώνυμο Υπευθύνου *' : 'Contact Name *'}
                    </label>
                    <input
                      type="text"
                      required
                      value={contactName}
                      onChange={(e) => setContactName(e.target.value)}
                      placeholder="Full name"
                      className="w-full border border-honey/30 bg-hive-bg/40 px-4 py-3 text-sm text-[#2A1B0A] focus:outline-none focus:border-honey rounded-[2px]"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] uppercase tracking-widest text-[#8B6B3F] font-bold mb-1.5">
                      {isEl ? 'Εταιρικό Email *' : 'Business Email *'}
                    </label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="procurement@company.nl"
                      className="w-full border border-honey/30 bg-hive-bg/40 px-4 py-3 text-sm text-[#2A1B0A] focus:outline-none focus:border-honey rounded-[2px]"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] uppercase tracking-widest text-[#8B6B3F] font-bold mb-1.5">
                      {isEl ? 'ΑΦΜ ΕΕ / VIES (Προαιρετικό τώρα)' : 'EU VAT Number (Optional at inquiry stage)'}
                    </label>
                    <input
                      type="text"
                      value={vatNumber}
                      onChange={(e) => setVatNumber(e.target.value)}
                      placeholder="e.g., NL812345678B01 (Required for 0% VAT invoice)"
                      className="w-full border border-honey/30 bg-hive-bg/40 px-4 py-3 text-sm text-[#2A1B0A] focus:outline-none focus:border-honey rounded-[2px]"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] uppercase tracking-widest text-[#8B6B3F] font-bold mb-1.5">
                      {isEl ? 'Τηλέφωνο / WhatsApp' : 'Phone / WhatsApp (Optional)'}
                    </label>
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+31 20 ..."
                      className="w-full border border-honey/30 bg-hive-bg/40 px-4 py-3 text-sm text-[#2A1B0A] focus:outline-none focus:border-honey rounded-[2px]"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] uppercase tracking-widest text-[#8B6B3F] font-bold mb-1.5">
                      {isEl ? 'Τύπος Επιχείρησης *' : 'Business Type *'}
                    </label>
                    <select
                      value={businessType}
                      onChange={(e) => setBusinessType(e.target.value)}
                      className="w-full border border-honey/30 bg-hive-bg/40 px-4 py-3 text-sm text-[#2A1B0A] focus:outline-none focus:border-honey rounded-[2px]"
                    >
                      <option value="Retail / Delicatessen">Retail / Delicatessen</option>
                      <option value="Distributor / Importer">Distributor / Importer</option>
                      <option value="HoReCa">HoReCa (Hotel / Bakery / Restaurant)</option>
                      <option value="Private Label">Private Label / Boutique Brand</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[10px] uppercase tracking-widest text-[#8B6B3F] font-bold mb-1.5">
                      {isEl ? 'Εκτιμώμενος Όγκος *' : 'Estimated Volume *'}
                    </label>
                    <select
                      value={estimatedVolume}
                      onChange={(e) => setEstimatedVolume(e.target.value)}
                      className="w-full border border-honey/30 bg-hive-bg/40 px-4 py-3 text-sm text-[#2A1B0A] focus:outline-none focus:border-honey rounded-[2px]"
                    >
                      <option value="Trial Pallet / 100–300 kg">Trial Pallet / 100–300 kg</option>
                      <option value="300 kg – 1 Ton">300 kg – 1 Ton</option>
                      <option value="1+ Ton Annual Contract">1+ Ton Annual Contract</option>
                    </select>
                  </div>
                </div>

                {/* Varietals & Formats */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
                  <div className="space-y-2.5">
                    <div className="text-[10px] uppercase tracking-widest text-[#8B6B3F] font-bold">
                      {isEl ? 'Ποικιλίες Ενδιαφέροντος' : 'Varietal Interest'}
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {['Wild Thyme', 'Wildflower / Blossom', 'Pine / Oak Honeydew'].map((item) => {
                        const active = selectedVarietals.includes(item);
                        return (
                          <button
                            key={item}
                            type="button"
                            onClick={() => toggleSelection(selectedVarietals, setSelectedVarietals, item)}
                            className={`px-3 py-2 text-xs font-medium rounded-[2px] border transition-all ${
                              active
                                ? 'bg-[#140E08] text-honey border-[#140E08]'
                                : 'bg-white text-[#2A1B0A] border-honey/30 hover:border-honey'
                            }`}
                          >
                            {item}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="space-y-2.5">
                    <div className="text-[10px] uppercase tracking-widest text-[#8B6B3F] font-bold">
                      {isEl ? 'Μορφή Συσκευασίας' : 'Packaging Format Interest'}
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {['Retail Jars', 'Private Label', 'HoReCa Buckets', 'Bulk Drums'].map((item) => {
                        const active = selectedFormats.includes(item);
                        return (
                          <button
                            key={item}
                            type="button"
                            onClick={() => toggleSelection(selectedFormats, setSelectedFormats, item)}
                            className={`px-3 py-2 text-xs font-medium rounded-[2px] border transition-all ${
                              active
                                ? 'bg-[#140E08] text-honey border-[#140E08]'
                                : 'bg-white text-[#2A1B0A] border-honey/30 hover:border-honey'
                            }`}
                          >
                            {item}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label className="block text-[10px] uppercase tracking-widest text-[#8B6B3F] font-bold mb-1.5">
                      {isEl ? 'Προτιμώμενο Incoterm' : 'Preferred Incoterms'}
                    </label>
                    <select
                      value={incoterms}
                      onChange={(e) => setIncoterms(e.target.value)}
                      className="w-full border border-honey/30 bg-hive-bg/40 px-4 py-3 text-sm text-[#2A1B0A] focus:outline-none focus:border-honey rounded-[2px]"
                    >
                      <option value="DAP — Delivered to Warehouse">DAP — Delivered to Warehouse</option>
                      <option value="EXW — Ex Works Greece">EXW — Ex Works Greece</option>
                      <option value="To Be Discussed">To Be Discussed</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[10px] uppercase tracking-widest text-[#8B6B3F] font-bold mb-1.5">
                      {inquiryMode === 'sample'
                        ? isEl ? 'Διεύθυνση Αποστολής Δειγμάτων' : 'Sample Delivery Address / Notes'
                        : isEl ? 'Σημειώσεις / Χρονοδιάγραμμα' : 'Additional Notes / Timeline'}
                    </label>
                    <input
                      type="text"
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder={
                        inquiryMode === 'sample'
                          ? 'Street, postal code, city for DHL/UPS Express'
                          : 'Target delivery window, jar sizes, or custom label specs'
                      }
                      className="w-full border border-honey/30 bg-hive-bg/40 px-4 py-3 text-sm text-[#2A1B0A] focus:outline-none focus:border-honey rounded-[2px]"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-4 bg-[#140E08] text-honey hover:bg-honey hover:text-[#140E08] disabled:opacity-50 text-xs uppercase tracking-[0.2em] font-bold rounded-[2px] transition-all flex items-center justify-center gap-2.5"
                >
                  <span>
                    {isSubmitting
                      ? isEl ? 'Αποστολή Αιτήματος...' : 'Submitting Request...'
                      : inquiryMode === 'sample'
                        ? isEl ? 'Υποβολή Αιτήματος Sample Box (€39)' : 'Submit Sample Box Request (€39 Express)'
                        : isEl ? 'Αποστολή Αιτήματος Τιμοκαταλόγου B2B' : 'Request Wholesale Price List & Quote'}
                  </span>
                  <ArrowRight size={15} />
                </button>
              </form>
            )}
          </div>
        </div>
      </section>

      {/* ── B2B Footer ── */}
      <footer className="bg-[#0A0704] text-[#E8DFD1]/70 py-14 px-4 sm:px-6 border-t border-honey/20 mt-auto">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6 text-[10px] uppercase tracking-[0.22em]">
          <div className="text-center md:text-left">
            <div className="font-display text-xl text-white normal-case tracking-wide">
              Oikonomakos <span className="text-honey italic">Wholesale</span>
            </div>
            <div className="text-white/40 mt-1">
              Sparta, Laconia, Peloponnese, Greece · EU VIES Registered
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-6">
            <a href="https://oikonomakos.gr" className="hover:text-honey transition-colors">
              oikonomakos.gr (B2C)
            </a>
            <span className="text-honey/25">·</span>
            <Link to="/verify" className="hover:text-honey transition-colors">
              {isEl ? 'Έλεγχος Παρτίδας' : 'Verify Batch'}
            </Link>
            <span className="text-honey/25">·</span>
            <Link to="/privacy" className="hover:text-honey transition-colors">
              {isEl ? 'Απόρρητο' : 'Privacy'}
            </Link>
            <span className="text-honey/25">·</span>
            <a href="mailto:info@oikonomakos.gr" className="hover:text-honey transition-colors">
              info@oikonomakos.gr
            </a>
          </div>

          <div className="text-white/40 text-center md:text-right">
            © 2026 Oikonomakos Apiaries · Greece
          </div>
        </div>
      </footer>
    </div>
  );
}
