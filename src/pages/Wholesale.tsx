import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Menu, X } from 'lucide-react';
import { collection, addDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { sendEmail, emailTemplates } from '../lib/email';
import { downloadSampleCOAPdf } from '../lib/generateSampleCOA';

type Lang = 'en' | 'el';
type InquiryMode = 'quote' | 'sample';

const t = (isEl: boolean, en: string, el: string) => (isEl ? el : en);

const FORMATS = [
  {
    num: '01',
    id: 'Retail Jars',
    en: {
      name: 'Retail Jars (Oikonomakos Brand)',
      buyer: 'Delicatessens, specialty grocers, organic shops (NL & GR)',
      spec: '250g, 450g, 900g glass jars; tamper-evident lid; multilingual EU-compliant label (EN/NL/GR) with EAN-13 barcode',
      moq: '10 cases (120 jars)',
    },
    el: {
      name: 'Βάζα Λιανικής (Brand Οικονομάκος)',
      buyer: 'Delicatessen, καταστήματα βιολογικών & εκλεκτών τροφίμων (NL & GR)',
      spec: 'Γυάλινα βάζα 250g, 450g, 900g· πώμα ασφαλείας· πολύγλωσση ετικέτα ΕΕ (EN/NL/GR) με EAN-13 barcode',
      moq: '10 κιβώτια (120 βάζα)',
    },
  },
  {
    num: '02',
    id: 'Private Label',
    en: {
      name: 'Private Label / White Label',
      buyer: 'Dutch boutique brands, hotel chains, gourmet gift companies',
      spec: 'Your custom label applied to our jars; EU Directive 2024/1438 compliance check included',
      moq: '500 jars',
    },
    el: {
      name: 'Ιδιωτική Ετικέτα (Private Label)',
      buyer: 'Boutique brands, ξενοδοχειακοί όμιλοι, εταιρείες εταιρικών δώρων',
      spec: 'Εφαρμογή της δικής σας ετικέτας στα βάζα μας· περιλαμβάνεται έλεγχος συμμόρφωσης ΕΕ 2024/1438',
      moq: '500 βάζα',
    },
  },
  {
    num: '03',
    id: 'HoReCa Buckets',
    en: {
      name: 'HoReCa / Foodservice Buckets',
      buyer: 'Hotels, bakeries, artisanal gelato & pastry labs',
      spec: '3kg, 5kg, or 14kg food-grade BPA-free pails',
      moq: '60 kg',
    },
    el: {
      name: 'Συσκευασίες HoReCa / Εστίασης',
      buyer: 'Ξενοδοχεία, αρτοποιεία, εργαστήρια ζαχαροπλαστικής & gelato',
      spec: 'Δοχεία τροφίμων BPA-free 3kg, 5kg ή 14kg',
      moq: '60 kg',
    },
  },
  {
    num: '04',
    id: 'Bulk Drums',
    en: {
      name: 'Bulk Commercial Drums',
      buyer: 'Packers, importers, food manufacturers',
      spec: '25kg jerrycans or 290kg food-grade steel drums',
      moq: '300 kg',
    },
    el: {
      name: 'Χύμα Εμπορικά Βαρέλια',
      buyer: 'Τυποποιητές, εισαγωγείς, βιομηχανίες τροφίμων',
      spec: 'Δοχεία 25kg ή μεταλλικά βαρέλια τροφίμων 290kg',
      moq: '300 kg',
    },
  },
];

const VARIETALS = [
  {
    id: 'Wild Thyme',
    swatch: '#C8860A',
    en: {
      name: 'Wild Mani Thyme',
      botanical: 'Thymus capitatus',
      harvest: 'Summer Harvest · July',
      notes: 'Resinous thyme blossom, warm herbal intensity, bright amber hue, and a lingering floral finish.',
      cryst: 'Slow to medium natural crystallization (6–10 months); settles into a fine, spreadable amber grain.',
    },
    el: {
      name: 'Άγριο Θυμάρι Μάνης',
      botanical: 'Thymus capitatus',
      harvest: 'Θερινός Τρύγος · Ιούλιος',
      notes: 'Έντονο βοτανικό άρωμα θυμαριού, κεχριμπαρένιο χρώμα, πλούσιο σώμα και μακρά επίγευση.',
      cryst: 'Αργή έως μέτρια φυσική κρυστάλλωση (6–10 μήνες) με λεπτόκοκκη υφή.',
    },
  },
  {
    id: 'Wildflower / Blossom',
    swatch: '#D9A438',
    en: {
      name: 'Peloponnese Wildflower / Blossom',
      botanical: 'Mountain Sage, Citrus & Spring Flora',
      harvest: 'Late Spring Harvest · May–June',
      notes: 'Balanced floral sweetness with delicate notes of wild sage, orange blossom, and highland meadow herbs.',
      cryst: 'Moderate crystallization (3–6 months); naturally sets into a smooth, velvety light-gold cream.',
    },
    el: {
      name: 'Ανθόμελο Πελοποννήσου',
      botanical: 'Φασκόμηλο, Εσπεριδοειδή & Ανοιξιάτικη Χλωρίδα',
      harvest: 'Ανοιξιάτικος Τρύγος · Μάιος–Ιούνιος',
      notes: 'Ισορροπημένη ανθική γλυκύτητα με νότες φασκόμηλου, ανθών πορτοκαλιάς και ορεινής χλωρίδας.',
      cryst: 'Μέτρια κρυστάλλωση (3–6 μήνες) που δίνει απαλή, βελούδινη υφή.',
    },
  },
  {
    id: 'Pine / Oak Honeydew',
    swatch: '#5B3614',
    en: {
      name: 'Highland Pine & Oak Honeydew',
      botanical: 'Forest Honeydew · Mt. Mainalo & Taygetos',
      harvest: 'Autumn Harvest · Aug–Oct',
      notes: 'Deep mahogany tone, low sweetness, woody caramel depth, and elevated natural mineral content.',
      cryst: 'Virtually non-crystallizing; remains fluid for 18+ months due to a naturally low glucose ratio.',
    },
    el: {
      name: 'Μέλι Πεύκου & Βελανιδιάς',
      botanical: 'Μελίτωμα Δάσους · Μαίναλο & Ταΰγετος',
      harvest: 'Φθινοπωρινός Τρύγος · Αύγ–Οκτ',
      notes: 'Σκούρο κεχριμπαρένιο χρώμα, χαμηλή γλυκύτητα, νότες ξύλου και καραμέλας με υψηλά ιχνοστοιχεία.',
      cryst: 'Πρακτικά δεν κρυσταλλώνει· παραμένει ρευστό για 18+ μήνες.',
    },
  },
];

export default function Wholesale() {
  const [lang, setLang] = useState<Lang>('en');
  const isEl = lang === 'el';
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [mode, setMode] = useState<InquiryMode>('quote');
  const [companyName, setCompanyName] = useState('');
  const [country, setCountry] = useState('Netherlands');
  const [contactName, setContactName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [vatNumber, setVatNumber] = useState('');
  const [businessType, setBusinessType] = useState('Retail / Delicatessen');
  const [estimatedVolume, setEstimatedVolume] = useState('Trial Pallet / 100–300 kg');
  const [incoterms, setIncoterms] = useState('DAP — Delivered to Warehouse');
  const [varietals, setVarietals] = useState<string[]>(['Wild Thyme']);
  const [formats, setFormats] = useState<string[]>(['Retail Jars']);
  const [notes, setNotes] = useState('');

  const [busy, setBusy] = useState(false);
  const [ref, setRef] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    document.body.style.overflow = mobileMenuOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileMenuOpen]);

  const toggleSelection = (
    list: string[],
    setList: React.Dispatch<React.SetStateAction<string[]>>,
    value: string
  ) => {
    setList(prev => (prev.includes(value) ? prev.filter(item => item !== value) : [...prev, value]));
  };

  const goInquiry = (targetMode: InquiryMode, preselectFormat?: string) => {
    setMode(targetMode);
    if (preselectFormat) {
      setFormats(prev => (prev.includes(preselectFormat) ? prev : [...prev, preselectFormat]));
    }
    setRef(null);
    setMobileMenuOpen(false);
    document.getElementById('inquiry')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!companyName.trim() || !contactName.trim() || !email.trim()) {
      setError(
        t(
          isEl,
          'Please complete all required company and contact fields.',
          'Παρακαλούμε συμπληρώστε τα υποχρεωτικά πεδία εταιρείας και επικοινωνίας.'
        )
      );
      return;
    }

    setBusy(true);
    const refCode = `B2B-${Date.now().toString().slice(-6)}`;
    const payload = {
      refCode,
      inquiryType: mode,
      companyName: companyName.trim(),
      country,
      contactName: contactName.trim(),
      email: email.trim(),
      phone: phone.trim(),
      vatNumber: vatNumber.trim(),
      businessType,
      estimatedVolume,
      incoterms,
      varietals,
      formats,
      notes: notes.trim(),
      status: 'new',
      createdAt: new Date().toISOString(),
    };

    try {
      if (db) {
        try {
          await addDoc(collection(db, 'wholesale_inquiries'), payload);
        } catch (firestoreErr) {
          console.warn('[Wholesale] Firestore write skipped:', firestoreErr);
        }
      }

      await Promise.all([
        sendEmail(emailTemplates.wholesaleInquiryAlert(payload)),
        sendEmail(
          emailTemplates.wholesaleInquiryConfirmation(
            email.trim(),
            contactName.trim(),
            companyName.trim(),
            mode
          )
        ),
      ]);

      setRef(refCode);
    } catch (err: any) {
      setError(err?.message || 'Unable to submit inquiry. Please email info@oikonomakos.gr.');
    } finally {
      setBusy(false);
    }
  };

  const inputClass =
    'w-full border border-honey/30 bg-hive-bg/50 px-4 py-3 text-sm text-[#2A1B0A] placeholder:text-[#2A1B0A]/35 focus:outline-none focus:border-honey rounded-[2px] transition-colors';
  const labelClass =
    'block text-[10px] uppercase tracking-[0.2em] text-[#8B6B3F] font-semibold mb-1.5';

  return (
    <div id="top" className="min-h-screen bg-hive-bg text-[#2A1B0A] font-sans selection:bg-honey selection:text-white flex flex-col">
      {/* ── Sticky Luxury Header ── */}
      <header className="sticky top-0 z-50 bg-hive-bg/95 backdrop-blur-md border-b border-honey/20">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 h-16 sm:h-20 flex items-center justify-between gap-4">
          <a href="#top" className="min-w-0">
            <div className="font-display text-2xl sm:text-[1.7rem] tracking-wide text-[#2A1B0A] leading-none">
              Oikonomakos <span className="font-body text-[10px] uppercase tracking-[0.24em] text-[#8C5E14] font-semibold ml-1.5">· Wholesale</span>
            </div>
            <div className="text-[9px] uppercase tracking-[0.25em] text-[#8B6B3F] font-semibold mt-1 truncate">
              {t(isEl, 'Laconia, Greece · B2B Export', 'Λακωνία, Ελλάδα · Εξαγωγές B2B')}
            </div>
          </a>

          {/* Desktop Editorial Navigation */}
          <nav className="hidden lg:flex items-center gap-8 text-[11px] uppercase tracking-[0.2em] font-medium text-[#2A1B0A]/80">
            <a href="#catalog" className="hover:text-honey transition-colors">
              {t(isEl, 'Catalog & MOQs', 'Κατάλογος & MOQ')}
            </a>
            <a href="#quality" className="hover:text-honey transition-colors">
              {t(isEl, 'Lab & COA', 'Εργαστήριο & COA')}
            </a>
            <a href="#logistics" className="hover:text-honey transition-colors">
              {t(isEl, 'Logistics & EU Trade', 'Logistics & ΕΕ')}
            </a>
            <a href="#inquiry" className="hover:text-honey transition-colors">
              {t(isEl, 'Trade Inquiry', 'Αίτηση Προσφοράς')}
            </a>
          </nav>

          {/* Desktop Controls */}
          <div className="hidden md:flex items-center gap-3 shrink-0">
            <div className="flex border border-honey/30 rounded-[2px] overflow-hidden text-[10px] uppercase tracking-widest font-semibold">
              <button
                type="button"
                onClick={() => setLang('en')}
                className={`px-2.5 py-1.5 transition-colors ${
                  !isEl ? 'bg-[#140E08] text-honey' : 'bg-transparent text-[#2A1B0A]/70 hover:text-[#2A1B0A]'
                }`}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => setLang('el')}
                className={`px-2.5 py-1.5 border-l border-honey/30 transition-colors ${
                  isEl ? 'bg-[#140E08] text-honey' : 'bg-transparent text-[#2A1B0A]/70 hover:text-[#2A1B0A]'
                }`}
              >
                ΕΛ
              </button>
            </div>

            <button
              type="button"
              onClick={() => goInquiry('sample')}
              className="px-4 py-2.5 border border-[#2A1B0A]/30 text-[#2A1B0A] hover:border-honey hover:bg-hive-panel text-[10px] uppercase tracking-[0.18em] font-semibold rounded-[2px] transition-colors"
            >
              {t(isEl, 'Sample Kit', 'Δείγματα')}
            </button>
            <button
              type="button"
              onClick={() => goInquiry('quote')}
              className="px-5 py-2.5 bg-[#140E08] text-honey hover:bg-honey hover:text-[#140E08] text-[10px] uppercase tracking-[0.18em] font-semibold rounded-[2px] transition-colors"
            >
              {t(isEl, 'Request Price List', 'Τιμοκατάλογος B2B')}
            </button>
          </div>

          {/* Mobile Controls */}
          <div className="flex md:hidden items-center gap-3">
            <div className="flex border border-honey/30 rounded-[2px] overflow-hidden text-[10px] uppercase tracking-widest font-semibold">
              <button
                type="button"
                onClick={() => setLang('en')}
                className={`px-2 py-1 ${!isEl ? 'bg-[#140E08] text-honey' : 'text-[#2A1B0A]/70'}`}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => setLang('el')}
                className={`px-2 py-1 border-l border-honey/30 ${isEl ? 'bg-[#140E08] text-honey' : 'text-[#2A1B0A]/70'}`}
              >
                ΕΛ
              </button>
            </div>
            <button
              type="button"
              onClick={() => setMobileMenuOpen(prev => !prev)}
              className="p-2 text-[#2A1B0A] hover:text-honey transition-colors"
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden fixed inset-x-0 top-16 bottom-0 bg-hive-bg z-40 border-t border-honey/20 px-5 py-8 flex flex-col justify-between overflow-y-auto">
            <div className="space-y-1">
              <div className="text-[10px] uppercase tracking-[0.25em] text-[#8B6B3F] font-semibold pb-3 border-b border-honey/15">
                {t(isEl, 'Trade Portal', 'Εμπορική Πύλη')}
              </div>
              {[
                ['#catalog', t(isEl, '01 · Catalog & MOQs', '01 · Κατάλογος & MOQ')],
                ['#quality', t(isEl, '02 · Lab & COA', '02 · Εργαστήριο & COA')],
                ['#logistics', t(isEl, '03 · Logistics & EU Trade', '03 · Logistics & ΕΕ')],
                ['#inquiry', t(isEl, '04 · Trade Inquiry', '04 · Αίτηση Προσφοράς')],
              ].map(([href, label]) => (
                <a
                  key={href}
                  href={href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="block font-display text-2xl text-[#2A1B0A] hover:text-honey py-3 border-b border-honey/10 transition-colors"
                >
                  {label}
                </a>
              ))}
            </div>

            <div className="space-y-3 pt-8">
              <button
                type="button"
                onClick={() => goInquiry('quote')}
                className="w-full py-3.5 bg-[#140E08] text-honey text-[11px] uppercase tracking-[0.2em] font-semibold rounded-[2px]"
              >
                {t(isEl, 'Request Trade Price List & MOQs', 'Αίτηση Τιμοκαταλόγου & MOQ')}
              </button>
              <button
                type="button"
                onClick={() => goInquiry('sample')}
                className="w-full py-3.5 border border-[#2A1B0A]/30 text-[#2A1B0A] text-[11px] uppercase tracking-[0.2em] font-semibold rounded-[2px]"
              >
                {t(isEl, 'Order a B2B Sample Box (€39)', 'Παραγγελία B2B Sample Box (€39)')}
              </button>
              <div className="pt-2 text-center text-[10px] uppercase tracking-[0.2em] text-[#8B6B3F]">
                info@oikonomakos.gr · Sparta, Laconia
              </div>
            </div>
          </div>
        )}
      </header>

      <main className="flex-1">
        {/* ── A. Split-Screen Editorial Hero ── */}
        <section className="grid grid-cols-1 lg:grid-cols-12 lg:min-h-[calc(100vh-8.5rem)] border-b border-honey/20">
          {/* Left Column (Warm Ivory) */}
          <div className="lg:col-span-6 bg-hive-bg px-5 sm:px-10 lg:px-14 xl:px-20 py-14 sm:py-20 flex flex-col justify-between">
            <div className="max-w-xl">
              <div className="w-12 h-[1px] bg-honey mb-6" />
              <div className="text-[10px] uppercase tracking-[0.26em] text-[#9E6000] font-semibold mb-5">
                {t(isEl, 'Laconia, Greece · 10 Metric Tons Annual Capacity', 'Λακωνία, Ελλάδα · Ετήσια Δυναμικότητα 10 Τόνοι')}
              </div>

              <h1 className="font-display text-4xl sm:text-5xl xl:text-[3.75rem] leading-[1.06] font-light text-[#1F140A]">
                {t(isEl,
                  'Single-Origin Greek Thyme & Blossom Honey, Direct from Laconia Producers',
                  'Μονοποικιλιακό Ελληνικό Μέλι Θυμαριού & Ανθέων, Απευθείας από τη Λακωνία')}
              </h1>

              <p className="mt-6 text-sm sm:text-base text-[#3D2B1F] leading-relaxed font-light max-w-lg">
                {t(isEl,
                  'Lab-verified raw honey available in retail-ready glass jars, private label, or bulk foodservice drums. Full EU traceability and intra-community VAT invoicing.',
                  'Εργαστηριακά ελεγμένο αγνό μέλι σε γυάλινα βάζα λιανικής, ιδιωτική ετικέτα ή χύμα βαρέλια εστίασης. Πλήρης ιχνηλασιμότητα ΕΕ και ενδοκοινοτική τιμολόγηση.')}
              </p>

              <div className="mt-8 flex flex-col sm:flex-row gap-3.5">
                <button
                  type="button"
                  onClick={() => goInquiry('quote')}
                  className="px-7 py-4 bg-[#140E08] text-honey hover:bg-honey hover:text-[#140E08] text-[11px] uppercase tracking-[0.2em] font-semibold rounded-[2px] transition-colors inline-flex items-center justify-center gap-2.5"
                >
                  <span>{t(isEl, 'Request Trade Price List & MOQs', 'Αίτηση Τιμοκαταλόγου & MOQ')}</span>
                  <ArrowRight size={14} />
                </button>
                <button
                  type="button"
                  onClick={() => goInquiry('sample')}
                  className="px-7 py-4 border border-[#2A1B0A]/35 text-[#2A1B0A] hover:border-honey hover:bg-hive-panel text-[11px] uppercase tracking-[0.2em] font-semibold rounded-[2px] transition-colors inline-flex items-center justify-center"
                >
                  {t(isEl, 'Order a B2B Sample Box', 'Παραγγελία B2B Sample Box')}
                </button>
              </div>
            </div>

            {/* Bottom Editorial Metrics Bar */}
            <div className="border-t border-honey/20 pt-6 mt-12 grid grid-cols-3 gap-6 max-w-xl">
              <div>
                <div className="font-display text-3xl sm:text-4xl text-[#2A1B0A] font-light">10t</div>
                <div className="text-[9px] uppercase tracking-[0.2em] text-[#8B6B3F] font-semibold mt-1">
                  {t(isEl, 'Ετήσια Δυναμικότητα', 'Annual Capacity')}
                </div>
              </div>
              <div className="border-l border-honey/20 pl-5">
                <div className="font-display text-3xl sm:text-4xl text-[#2A1B0A] font-light">5–7d</div>
                <div className="text-[9px] uppercase tracking-[0.2em] text-[#8B6B3F] font-semibold mt-1">
                  {t(isEl, 'Μεταφορά GR → NL', 'Transit GR → NL')}
                </div>
              </div>
              <div className="border-l border-honey/20 pl-5">
                <div className="font-display text-3xl sm:text-4xl text-honey font-light">0%</div>
                <div className="text-[9px] uppercase tracking-[0.2em] text-[#8B6B3F] font-semibold mt-1">
                  {t(isEl, 'Ενδοκοινοτικός ΦΠΑ', 'EU VIES VAT')}
                </div>
              </div>
            </div>
          </div>

          {/* Right Column (Full-Bleed Photography & Docked Dossier) */}
          <div className="lg:col-span-6 relative min-h-[380px] lg:min-h-full bg-[#140E08] lg:border-l border-t lg:border-t-0 border-honey/20 overflow-hidden">
            <img
              src="/mani_landscape.png"
              alt="Oikonomakos nomadic apiaries in Laconia mountains"
              className="absolute inset-0 w-full h-full object-cover opacity-85"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#140E08] via-[#140E08]/35 to-[#140E08]/60" />

            {/* Top-left Architectural Provenance Callout */}
            <div className="relative z-10 p-6 sm:p-10">
              <div className="border-l-2 border-honey pl-4">
                <div className="text-[9px] uppercase tracking-[0.25em] text-honey font-semibold">
                  {t(isEl, 'Παραγωγική Μονάδα', 'Producer Estate')}
                </div>
                <div className="font-display text-2xl sm:text-3xl text-white mt-0.5">
                  {t(isEl, 'Σπάρτη & Μάνη, Λακωνία', 'Sparta & Mani, Laconia')}
                </div>
                <div className="text-[10px] uppercase tracking-[0.18em] text-white/65 mt-1">
                  36°50′N · Harvest 2026
                </div>
              </div>
            </div>

            {/* Bottom-Docked Export Readiness Dossier */}
            <div className="relative z-10 mt-28 sm:mt-48 lg:mt-0 lg:absolute lg:bottom-8 lg:left-8 lg:right-8 p-5 sm:p-0">
              <div className="bg-[#140E08]/92 backdrop-blur-md border border-honey/30 p-5 sm:p-6">
                <div className="flex items-center justify-between border-b border-honey/20 pb-3 mb-4 text-[10px] uppercase tracking-[0.22em] text-honey font-semibold">
                  <span>{t(isEl, 'Ετοιμότητα Εξαγωγής ΕΕ', 'EU Export Readiness')}</span>
                  <span className="text-white/55">myDATA · VIES</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs text-white/90">
                  <div>
                    <div className="text-[9px] uppercase tracking-[0.18em] text-white/50 mb-1">
                      {t(isEl, 'Προέλευση', 'Origin')}
                    </div>
                    <div className="font-medium">Greece (EU 2024/1438)</div>
                  </div>
                  <div className="sm:border-l sm:border-honey/20 sm:pl-4">
                    <div className="text-[9px] uppercase tracking-[0.18em] text-white/50 mb-1">
                      {t(isEl, 'Συσκευασία', 'Packaging')}
                    </div>
                    <div className="font-medium">Jars, Pails &amp; 290kg Drums</div>
                  </div>
                  <div className="sm:border-l sm:border-honey/20 sm:pl-4">
                    <div className="text-[9px] uppercase tracking-[0.18em] text-white/50 mb-1">
                      {t(isEl, 'Πιστοποίηση', 'COA')}
                    </div>
                    <div className="font-medium">ISO/IEC 17025 per Lot</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ── Trust Strip ── */}
        <div className="bg-[#140E08] text-[#FFFDF5] border-b border-honey/25">
          <div className="max-w-7xl mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-honey/20">
            {[
              t(isEl, '100% Greek Single-Origin (Laconia)', '100% Ελληνικό Μονοποικιλιακό (Λακωνία)'),
              t(isEl, 'ISO-Accredited Lab COA per Batch', 'COA Διαπιστευμένου Εργαστηρίου ανά Παρτίδα'),
              t(isEl, '30+ Years Apiculture Heritage', '30+ Χρόνια Μελισσοκομικής Παράδοσης'),
              t(isEl, 'EU VIES Registered', 'Εγγεγραμμένοι στο EU VIES'),
            ].map((item) => (
              <div
                key={item}
                className="px-5 sm:px-6 py-4 text-[10px] uppercase tracking-[0.2em] text-white/90 font-medium text-center lg:text-left"
              >
                {item}
              </div>
            ))}
          </div>
        </div>

        {/* ── B. Product Catalog & Packaging Formats ── */}
        <section id="catalog" className="py-20 sm:py-28 max-w-7xl mx-auto px-5 sm:px-8">
          <div className="max-w-3xl mb-12">
            <div className="w-10 h-[1px] bg-honey mb-5" />
            <div className="text-[10px] uppercase tracking-[0.26em] text-[#9E6000] font-semibold mb-3">
              {t(isEl, '01 · Packaging Formats & Minimums', '01 · Μορφές Συσκευασίας & MOQ')}
            </div>
            <h2 className="font-display text-3xl sm:text-4xl md:text-5xl font-light text-[#2A1B0A] leading-[1.1]">
              {t(isEl, 'From Retail Shelf to Commercial Drum', 'Από το Ράφι Λιανικής έως το Βαρέλι 290kg')}
            </h2>
            <p className="mt-4 text-sm sm:text-base text-[#3D2B1F] font-light leading-relaxed">
              {t(isEl,
                'Exact SKU specifications and Minimum Order Quantities (MOQs) for European specialty retail, HoReCa, private label, and industrial packers.',
                'Αναλυτικές προδιαγραφές συσκευασίας και ελάχιστες ποσότητες παραγγελίας (MOQ) για λιανική, εστίαση, ιδιωτική ετικέτα και βιομηχανία.')}
            </p>
          </div>

          {/* Architectural Ledger Table */}
          <div className="border border-honey/25 bg-white shadow-xs mb-16">
            <div className="hidden md:grid grid-cols-12 gap-6 bg-[#140E08] text-honey px-6 py-4 text-[10px] uppercase tracking-[0.22em] font-semibold">
              <div className="col-span-3">{t(isEl, 'Format', 'Μορφή / SKU')}</div>
              <div className="col-span-3">{t(isEl, 'Target Buyer', 'Απευθύνεται σε')}</div>
              <div className="col-span-3">{t(isEl, 'Packaging Specs', 'Προδιαγραφές')}</div>
              <div className="col-span-2">{t(isEl, 'Suggested MOQ', 'MOQ')}</div>
              <div className="col-span-1 text-right">{t(isEl, 'Action', 'Αίτημα')}</div>
            </div>

            <div className="divide-y divide-honey/15">
              {FORMATS.map((row) => {
                const c = isEl ? row.el : row.en;
                return (
                  <div
                    key={row.id}
                    className="grid grid-cols-1 md:grid-cols-12 gap-x-6 gap-y-3 px-5 sm:px-6 py-6 hover:bg-hive-panel/50 transition-colors items-start"
                  >
                    <div className="md:col-span-3">
                      <span className="text-[10px] tracking-[0.2em] text-[#9E6000] font-semibold block mb-1">
                        {row.num}
                      </span>
                      <div className="font-display text-xl sm:text-2xl text-[#2A1B0A] leading-snug">
                        {c.name}
                      </div>
                    </div>

                    <div className="md:col-span-3 text-sm text-[#3D2B1F] leading-relaxed">
                      <span className="md:hidden block text-[9px] uppercase tracking-[0.2em] text-[#8B6B3F] font-semibold mb-1">
                        {t(isEl, 'Target Buyer', 'Απευθύνεται σε')}
                      </span>
                      {c.buyer}
                    </div>

                    <div className="md:col-span-3 text-sm text-[#3D2B1F] leading-relaxed">
                      <span className="md:hidden block text-[9px] uppercase tracking-[0.2em] text-[#8B6B3F] font-semibold mb-1">
                        {t(isEl, 'Packaging Specs', 'Προδιαγραφές')}
                      </span>
                      {c.spec}
                    </div>

                    <div className="md:col-span-2 text-sm font-semibold text-[#9E6000]">
                      <span className="md:hidden block text-[9px] uppercase tracking-[0.2em] text-[#8B6B3F] font-semibold mb-1">
                        {t(isEl, 'Suggested MOQ', 'Προτεινόμενο MOQ')}
                      </span>
                      {c.moq}
                    </div>

                    <div className="md:col-span-1 md:text-right pt-1 md:pt-0">
                      <button
                        type="button"
                        onClick={() => goInquiry('quote', row.id)}
                        className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.16em] font-semibold text-[#2A1B0A] hover:text-honey border-b border-honey/40 hover:border-honey pb-0.5 transition-colors whitespace-nowrap"
                      >
                        <span>{t(isEl, 'Quote', 'Προσφορά')}</span>
                        <ArrowRight size={13} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Varietal Profiles */}
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <div className="text-[10px] uppercase tracking-[0.24em] text-[#9E6000] font-semibold">
                  {t(isEl, 'Single-Origin Varietal Profiles', 'Προφίλ Μονοποικιλιακών Σοδειών')}
                </div>
                <h3 className="font-display text-2xl sm:text-3xl text-[#2A1B0A] font-light mt-1">
                  {t(isEl, 'Tasting Notes, Harvest Windows & Crystallization', 'Γεύση, Περίοδος Τρύγου & Κρυστάλλωση')}
                </h3>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 border border-honey/25 divide-y md:divide-y-0 md:divide-x divide-honey/20 bg-hive-panel/50">
              {VARIETALS.map((v) => {
                const c = isEl ? v.el : v.en;
                return (
                  <div key={v.id} className="flex flex-col">
                    <div className="h-1.5 w-full" style={{ backgroundColor: v.swatch }} />
                    <div className="p-6 sm:p-8 flex-1 flex flex-col justify-between space-y-6">
                      <div>
                        <div className="text-[9px] uppercase tracking-[0.22em] text-[#9E6000] font-semibold">
                          {c.harvest}
                        </div>
                        <h4 className="font-display text-2xl sm:text-[1.7rem] text-[#2A1B0A] mt-2 leading-tight">
                          {c.name}
                        </h4>
                        <div className="text-xs italic text-[#8B6B3F] mt-1">{c.botanical}</div>
                      </div>

                      <div className="space-y-4 border-t border-honey/15 pt-5 text-sm text-[#3D2B1F] leading-relaxed">
                        <div>
                          <div className="text-[9px] uppercase tracking-[0.2em] text-[#8B6B3F] font-semibold mb-1">
                            {t(isEl, 'Tasting Notes', 'Γευστικό Προφίλ')}
                          </div>
                          <p>{c.notes}</p>
                        </div>
                        <div>
                          <div className="text-[9px] uppercase tracking-[0.2em] text-[#8B6B3F] font-semibold mb-1">
                            {t(isEl, 'Crystallization Behavior', 'Κρυστάλλωση')}
                          </div>
                          <p>{c.cryst}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Raw Honey Tasting Strip */}
            <div className="border border-honey/25 bg-white p-5 sm:p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5">
              <div className="flex items-center gap-4">
                <img
                  src="/raw_honey.png"
                  alt="Raw single-origin Greek honey"
                  className="w-16 h-16 object-cover border border-honey/25 shrink-0"
                />
                <div>
                  <div className="text-[10px] uppercase tracking-[0.22em] text-[#9E6000] font-semibold">
                    {t(isEl, 'Επιλογή Δειγματοληψίας', 'Buyer Evaluation')}
                  </div>
                  <p className="font-display text-xl text-[#2A1B0A] mt-0.5">
                    {t(isEl,
                      'Evaluate all three 2026 varietals in 48 hours via DHL/UPS Express.',
                      'Δοκιμάστε και τις τρεις ποικιλίες σοδειάς 2026 σε 48 ώρες με DHL/UPS Express.')}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => goInquiry('sample')}
                className="shrink-0 px-5 py-3 border border-[#2A1B0A] text-[#2A1B0A] hover:bg-[#140E08] hover:text-honey text-[10px] uppercase tracking-[0.2em] font-semibold rounded-[2px] transition-colors inline-flex items-center gap-2"
              >
                <span>{t(isEl, 'Order Sample Box (€39)', 'Παραγγελία Sample Box (€39)')}</span>
                <ArrowRight size={13} />
              </button>
            </div>
          </div>
        </section>

        {/* ── C. Quality Assurance & Laboratory Specifications ── */}
        <section id="quality" className="bg-[#140E08] text-[#FFFDF5] py-20 sm:py-28 border-y border-honey/25">
          <div className="max-w-7xl mx-auto px-5 sm:px-8 space-y-12">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 border-b border-honey/20 pb-8">
              <div className="max-w-2xl">
                <div className="w-10 h-[1px] bg-honey mb-5" />
                <div className="text-[10px] uppercase tracking-[0.28em] text-honey font-semibold mb-3">
                  {t(isEl, '02 · Analytical Moat & Laboratory Standards', '02 · Εργαστηριακές Προδιαγραφές & COA')}
                </div>
                <h2 className="font-display text-3xl sm:text-4xl md:text-5xl font-light text-white leading-[1.1]">
                  {t(isEl,
                    'Lot-Specific ISO Verification on Every Commercial Shipment',
                    'Εργαστηριακή Τεκμηρίωση ISO σε Κάθε Εμπορική Αποστολή')}
                </h2>
                <p className="mt-4 text-sm sm:text-base text-white/70 font-light leading-relaxed">
                  {t(isEl,
                    'Every pallet and drum batch is accompanied by an accredited Certificate of Analysis (COA) verifying moisture, HMF, diastase activity, botanical pollen profile, and zero residues.',
                    'Κάθε παλέτα και βαρέλι συνοδεύεται από Πιστοποιητικό Ανάλυσης (COA) διαπιστευμένου εργαστηρίου για υγρασία, HMF, διαστάση, γύρη και απουσία καταλοίπων.')}
                </p>
              </div>

              <div className="flex flex-col sm:flex-row gap-3 shrink-0">
                <button
                  type="button"
                  onClick={downloadSampleCOAPdf}
                  className="px-6 py-3.5 bg-honey text-[#140E08] hover:bg-white text-[11px] uppercase tracking-[0.18em] font-semibold rounded-[2px] transition-colors inline-flex items-center justify-center gap-2"
                >
                  <span>{t(isEl, 'Download Sample COA (PDF)', 'Λήψη Δείγματος COA (PDF)')}</span>
                  <ArrowRight size={14} />
                </button>
                <Link
                  to="/verify"
                  className="px-6 py-3.5 border border-honey/40 text-honey hover:bg-honey/10 text-[11px] uppercase tracking-[0.18em] font-semibold rounded-[2px] transition-colors inline-flex items-center justify-center"
                >
                  {t(isEl, 'Verify Live Batch', 'Έλεγχος Παρτίδας')}
                </Link>
              </div>
            </div>

            {/* Precision Analytical Grid */}
            <div className="border border-honey/25">
              {/* Top 3 Hero Metrics */}
              <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-honey/20 bg-[#1B130B]">
                <div className="p-7 sm:p-9 space-y-3">
                  <div className="text-[10px] uppercase tracking-[0.22em] text-honey font-semibold">
                    {t(isEl, 'Moisture Content', 'Περιεκτικότητα Υγρασίας')}
                  </div>
                  <div className="font-display text-4xl sm:text-5xl text-white font-light">
                    &lt; 17.5%
                  </div>
                  <div className="text-[11px] uppercase tracking-[0.16em] text-white/50">
                    {t(isEl, 'EU Legal Limit: ≤ 20.0%', 'Νόμιμο Όριο ΕΕ: ≤ 20,0%')}
                  </div>
                  <p className="text-sm text-white/70 font-light leading-relaxed pt-2 border-t border-honey/15">
                    {t(isEl,
                      'Harvested only when naturally capped in the comb, preventing fermentation and guaranteeing long-term shelf stability.',
                      'Τρυγείται μόνο σε πλήρη ωρίμανση και σφράγιση της κηρήθρας, αποτρέποντας τη ζύμωση.')}
                  </p>
                </div>

                <div className="p-7 sm:p-9 space-y-3">
                  <div className="text-[10px] uppercase tracking-[0.22em] text-honey font-semibold">
                    HMF (Hydroxymethylfurfural)
                  </div>
                  <div className="font-display text-4xl sm:text-5xl text-white font-light">
                    &lt; 10 mg/kg
                  </div>
                  <div className="text-[11px] uppercase tracking-[0.16em] text-white/50">
                    {t(isEl, 'EU Legal Limit: ≤ 40 mg/kg', 'Νόμιμο Όριο ΕΕ: ≤ 40 mg/kg')}
                  </div>
                  <p className="text-sm text-white/70 font-light leading-relaxed pt-2 border-t border-honey/15">
                    {t(isEl,
                      'Proves raw, unheated cold-spun extraction and temperature-controlled storage from hive to drum.',
                      'Αποδεικνύει ωμή εξαγωγή εν ψυχρώ χωρίς θερμική επεξεργασία από την κυψέλη έως το βαρέλι.')}
                  </p>
                </div>

                <div className="p-7 sm:p-9 space-y-3">
                  <div className="text-[10px] uppercase tracking-[0.22em] text-honey font-semibold">
                    {t(isEl, 'Diastase Activity', 'Δραστικότητα Διαστάσης')}
                  </div>
                  <div className="font-display text-4xl sm:text-5xl text-white font-light">
                    &gt; 15 Schade
                  </div>
                  <div className="text-[11px] uppercase tracking-[0.16em] text-white/50">
                    {t(isEl, 'EU Baseline: ≥ 8 Schade', 'Ελάχιστο Όριο ΕΕ: ≥ 8 Schade')}
                  </div>
                  <p className="text-sm text-white/70 font-light leading-relaxed pt-2 border-t border-honey/15">
                    {t(isEl,
                      'Nearly double the European statutory baseline, confirming living natural enzymes remain intact.',
                      'Σχεδόν διπλάσια τιμή από το ελάχιστο όριο της ΕΕ, επιβεβαιώνοντας ζωντανά φυσικά ένζυμα.')}
                  </p>
                </div>
              </div>

              {/* Bottom 2 Verification Rows */}
              <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-honey/20 border-t border-honey/20 bg-[#16100A]">
                <div className="p-7 sm:p-9 space-y-2.5">
                  <div className="text-[10px] uppercase tracking-[0.22em] text-honey font-semibold">
                    {t(isEl, 'Pollen & Botanical Verification', 'Γυρεοσκοπική & Βοτανική Επαλήθευση')}
                  </div>
                  <div className="font-display text-2xl text-white">
                    {t(isEl, 'Melissopalynological Analysis · Thymus capitatus', 'Μελισσοπαλυνολογική Ανάλυση · Thymus capitatus')}
                  </div>
                  <p className="text-sm text-white/70 font-light leading-relaxed">
                    {t(isEl,
                      'Microscopic pollen counts verify dominant Thymus capitatus profiles for our Mani thyme batches, substantiating single-origin declarations.',
                      'Η μικροσκοπική ανάλυση γυρεοκόκκων επιβεβαιώνει κυρίαρχη συμμετοχή θυμαριού στις παρτίδες Μάνης.')}
                  </p>
                </div>

                <div className="p-7 sm:p-9 space-y-2.5">
                  <div className="text-[10px] uppercase tracking-[0.22em] text-honey font-semibold">
                    {t(isEl, 'Residue & Purity Screening', 'Έλεγχος Καταλοίπων & Αυθεντικότητας')}
                  </div>
                  <div className="font-display text-2xl text-white">
                    {t(isEl, 'Zero Antibiotics · Zero Acaricides · NMR / IRMS Option', 'Μηδενικά Αντιβιοτικά · Ακαρεοκτόνα · Δυνατότητα NMR / IRMS')}
                  </div>
                  <p className="text-sm text-white/70 font-light leading-relaxed">
                    {t(isEl,
                      'LC-MS/MS residue screening confirms zero antibiotics or synthetic acaricides. NMR and EA-IRMS authenticity profiling available for contract buyers to guarantee zero sugar-syrup adulteration.',
                      'Έλεγχος LC-MS/MS για μηδενικά αντιβιοτικά και φάρμακα. Δυνατότητα NMR / EA-IRMS για μεγάλους αγοραστές που επιβεβαιώνει την απουσία σιροπιών.')}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ── D. Logistics, EU Trade Terms & Sample Box ── */}
        <section id="logistics" className="py-20 sm:py-28 max-w-7xl mx-auto px-5 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
            {/* Left: Numbered Trade Dossier */}
            <div className="lg:col-span-7">
              <div className="w-10 h-[1px] bg-honey mb-5" />
              <div className="text-[10px] uppercase tracking-[0.26em] text-[#9E6000] font-semibold mb-3">
                {t(isEl, '03 · Logistics, Shipping & Trade Terms', '03 · Logistics, Μεταφορές & Όροι Εμπορίου')}
              </div>
              <h2 className="font-display text-3xl sm:text-4xl md:text-5xl font-light text-[#2A1B0A] leading-[1.1] mb-10">
                {t(isEl,
                  'Sparta & Piraeus to Rotterdam & Amsterdam',
                  'Από τη Σπάρτη & τον Πειραιά προς Ολλανδία & ΕΕ')}
              </h2>

              <div className="border-t border-honey/25 divide-y divide-honey/20">
                {[
                  {
                    num: '01',
                    title: t(isEl, 'EU Intra-Community Trade (0% VAT)', 'Ενδοκοινοτικό Εμπόριο ΕΕ (0% ΦΠΑ)'),
                    body: t(
                      isEl,
                      'We issue compliant EU invoices through Greek myDATA. Dutch and EU buyers registered in the VIES VAT system are billed at 0% VAT under the intra-community reverse-charge mechanism.',
                      'Εκδίδουμε έγκυρα τιμολόγια ΕΕ μέσω myDATA. Ευρωπαίοι και Ολλανδοί αγοραστές με ενεργό ΑΦΜ VIES τιμολογούνται με 0% ΦΠΑ (αντιστροφή επιβάρυνσης).'
                    ),
                  },
                  {
                    num: '02',
                    title: t(isEl, 'Palletization & Transit (5–7 Business Days)', 'Παλετοποίηση & Μεταφορά (5–7 Εργάσιμες)'),
                    body: t(
                      isEl,
                      'Shipments depart on standard Euro-pallets (120 × 80 cm), shrink-wrapped with reinforced corner protectors via road freight (groupage/LTL) from Greece to the Netherlands in 5–7 business days.',
                      'Οι αποστολές γίνονται σε ευρωπαλέτες (120 × 80 cm), με φιλμ και προστατευτικά γωνιών μέσω οδικής μεταφοράς (groupage/LTL) προς Ολλανδία σε 5–7 εργάσιμες ημέρες.'
                    ),
                  },
                  {
                    num: '03',
                    title: 'Incoterms 2020 · EXW & DAP',
                    body: t(
                      isEl,
                      'Choose EXW (Ex Works Sparta/Piraeus, Greece) for collection by your nominated forwarder, or DAP (Delivered at Place) delivered directly to your Dutch or European warehouse door.',
                      'Επιλέξτε EXW (Ex Works Σπάρτη/Πειραιάς) με δική σας μεταφορική ή DAP (Delivered at Place) με παράδοση απευθείας στην αποθήκη σας.'
                    ),
                  },
                  {
                    num: '04',
                    title: t(isEl, 'Directive (EU) 2024/1438 & GS1 Barcodes', 'Οδηγία (ΕΕ) 2024/1438 & GS1 Barcodes'),
                    body: t(
                      isEl,
                      'Retail labels clearly state “Origin: Greece” in the principal field of vision alongside LOT number, best-before date, net weight, storage instructions, operator address, and GS1 Greece EAN-13 barcodes.',
                      'Οι ετικέτες αναγράφουν «Origin: Greece» στο κύριο οπτικό πεδίο, αριθμό LOT, ημερομηνία λήξης, καθαρό βάρος, στοιχεία παραγωγού και κωδικούς GS1 EAN-13.'
                    ),
                  },
                  {
                    num: '05',
                    title: t(isEl, 'Registered Bottling & HACCP Traceability', 'Εγκεκριμένη Τυποποίηση & Ιχνηλασιμότητα HACCP'),
                    body: t(
                      isEl,
                      'All B2B retail jars and commercial drums are packed in an EU-registered hygienic bottling facility with documented HACCP logs tracing every LOT code back to its exact apiary harvest.',
                      'Η τυποποίηση γίνεται σε εγκεκριμένη υγειονομικά μονάδα με τεκμηριωμένο σύστημα HACCP που συνδέει κάθε LOT με τον αντίστοιχο τρύγο.'
                    ),
                  },
                ].map((item) => (
                  <div key={item.num} className="py-6 grid grid-cols-1 sm:grid-cols-12 gap-3 sm:gap-6">
                    <div className="sm:col-span-4">
                      <span className="text-[10px] tracking-[0.2em] text-[#9E6000] font-semibold block mb-1">
                        {item.num}
                      </span>
                      <h3 className="font-display text-xl sm:text-2xl text-[#2A1B0A] leading-snug">
                        {item.title}
                      </h3>
                    </div>
                    <p className="sm:col-span-8 text-sm text-[#3D2B1F] font-light leading-relaxed">
                      {item.body}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Right: Sticky B2B Sample Kit Dossier Card */}
            <div className="lg:col-span-5 lg:sticky lg:top-28">
              <div className="bg-[#140E08] text-[#FFFDF5] border border-honey/35 shadow-2xl overflow-hidden">
                <div className="aspect-[16/10] w-full overflow-hidden border-b border-honey/25 relative">
                  <img
                    src="/honey_hero.png"
                    alt="Oikonomakos raw Greek honey B2B evaluation kit"
                    className="w-full h-full object-cover opacity-90"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#140E08] via-transparent to-transparent" />
                  <div className="absolute bottom-3 left-5 text-[10px] uppercase tracking-[0.22em] text-honey font-semibold">
                    DHL / UPS Express · 48h Transit
                  </div>
                </div>

                <div className="p-6 sm:p-8 space-y-5">
                  <div>
                    <div className="text-[10px] uppercase tracking-[0.24em] text-honey font-semibold">
                      {t(isEl, 'Πολιτική Δειγμάτων B2B', 'B2B Evaluation Kit')}
                    </div>
                    <h3 className="font-display text-3xl text-white mt-1 leading-tight">
                      {t(isEl, 'Taste All 3 Varietals in 48 Hours', 'Δοκιμάστε και τις 3 Ποικιλίες σε 48 Ώρες')}
                    </h3>
                  </div>

                  <div className="flex items-baseline justify-between border-y border-honey/20 py-4">
                    <div>
                      <span className="font-display text-4xl text-honey">€39</span>
                      <span className="text-xs text-white/60 ml-2 uppercase tracking-wider">
                        {t(isEl, 'Συμπεριλ. Express NL/ΕΕ', 'Express to NL & EU')}
                      </span>
                    </div>
                    <span className="text-[10px] uppercase tracking-[0.16em] text-honey font-semibold">
                      {t(isEl, 'Πιστώνεται 100%', '100% Credited Back')}
                    </span>
                  </div>

                  <ul className="space-y-2.5 text-sm text-white/80 font-light">
                    <li className="flex gap-2.5">
                      <span className="text-honey">—</span>
                      <span>{t(isEl, '3 × 250g γυάλινα βάζα (Θυμάρι, Ανθόμελο, Πεύκο)', '3 × 250g glass jars (Thyme, Wildflower, Pine/Oak)')}</span>
                    </li>
                    <li className="flex gap-2.5">
                      <span className="text-honey">—</span>
                      <span>{t(isEl, 'Έντυπο COA παρτίδας & τιμοκατάλογος χονδρικής', 'Printed ISO sample COA & seasonal wholesale price sheet')}</span>
                    </li>
                    <li className="flex gap-2.5">
                      <span className="text-honey">—</span>
                      <span>{t(isEl, 'Πλήρης έκπτωση στην 1η εμπορική παραγγελία', 'Credited in full against your first wholesale order')}</span>
                    </li>
                  </ul>

                  <button
                    type="button"
                    onClick={() => goInquiry('sample')}
                    className="w-full py-4 bg-honey text-[#140E08] hover:bg-white text-[11px] uppercase tracking-[0.2em] font-semibold rounded-[2px] transition-colors inline-flex items-center justify-center gap-2"
                  >
                    <span>{t(isEl, 'Order Sample Kit (€39)', 'Παραγγελία Sample Kit (€39)')}</span>
                    <ArrowRight size={14} />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ── E. Wholesale Inquiry & Buyer Onboarding ── */}
        <section id="inquiry" className="bg-hive-panel/70 border-t border-honey/20 py-20 sm:py-28">
          <div className="max-w-7xl mx-auto px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
            {/* Left Sidebar: Producer & Export Desk */}
            <div className="lg:col-span-4 space-y-6">
              <div>
                <div className="w-10 h-[1px] bg-honey mb-5" />
                <div className="text-[10px] uppercase tracking-[0.26em] text-[#9E6000] font-semibold mb-3">
                  {t(isEl, '04 · Direct Export Desk', '04 · Τμήμα Εξαγωγών B2B')}
                </div>
                <h2 className="font-display text-3xl sm:text-4xl font-light text-[#2A1B0A] leading-[1.1]">
                  {t(isEl, 'Start a Trade Conversation', 'Αίτηση Τιμοκαταλόγου & Συνεργασίας')}
                </h2>
                <p className="mt-4 text-sm text-[#3D2B1F] font-light leading-relaxed">
                  {t(isEl,
                    'Share your company profile and volume requirements. We return tailored pricing, pallet freight estimates, and lot COAs within one business day.',
                    'Συμπληρώστε τα στοιχεία της επιχείρησης και τον όγκο σας. Απαντάμε με τιμοκατάλογο, μεταφορικό κόστος και COA εντός μίας εργάσιμης ημέρας.')}
                </p>
              </div>

              <div className="border border-honey/25 bg-white p-3">
                <img
                  src="/beekeeper.png"
                  alt="Petros Oikonomakos, Master Beekeeper in Laconia"
                  className="w-full aspect-[4/3] object-cover"
                />
                <div className="pt-3 pb-1 px-1 text-[10px] uppercase tracking-[0.18em] text-[#8B6B3F] font-semibold">
                  Petros Oikonomakos · Master Beekeeper · Laconia
                </div>
              </div>

              <dl className="border-t border-honey/25 divide-y divide-honey/15 text-xs">
                {[
                  [t(isEl, 'Χρόνος Απόκρισης', 'Response SLA'), t(isEl, 'Εντός 1 εργάσιμης', 'Within 1 business day')],
                  [t(isEl, 'Απευθείας Email', 'Direct Email'), 'info@oikonomakos.gr'],
                  [t(isEl, 'Τιμολόγηση', 'Invoicing'), 'myDATA / EU VIES (0% VAT)'],
                  [t(isEl, 'Έδρα Παραγωγής', 'Origin'), 'Sparta & Mani, Greece'],
                ].map(([k, v]) => (
                  <div key={k} className="py-3 flex justify-between gap-4">
                    <dt className="uppercase tracking-[0.16em] text-[#8B6B3F] font-semibold">{k}</dt>
                    <dd className="text-[#2A1B0A] font-medium text-right">{v}</dd>
                  </div>
                ))}
              </dl>
            </div>

            {/* Right: Crisp White Architectural Form */}
            <div className="lg:col-span-8 bg-white border border-honey/30 shadow-sm">
              {/* Hairline Mode Tabs */}
              <div className="grid grid-cols-2 border-b border-honey/20">
                <button
                  type="button"
                  onClick={() => {
                    setMode('quote');
                    setRef(null);
                  }}
                  className={`py-4 px-4 text-[10px] sm:text-[11px] uppercase tracking-[0.18em] font-semibold transition-colors ${
                    mode === 'quote'
                      ? 'bg-[#140E08] text-honey'
                      : 'bg-hive-bg text-[#2A1B0A]/70 hover:text-[#2A1B0A]'
                  }`}
                >
                  {t(isEl, 'Wholesale Price List / Quote', 'Τιμοκατάλογος / Προσφορά B2B')}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMode('sample');
                    setRef(null);
                  }}
                  className={`py-4 px-4 border-l border-honey/20 text-[10px] sm:text-[11px] uppercase tracking-[0.18em] font-semibold transition-colors ${
                    mode === 'sample'
                      ? 'bg-[#140E08] text-honey'
                      : 'bg-hive-bg text-[#2A1B0A]/70 hover:text-[#2A1B0A]'
                  }`}
                >
                  {t(isEl, 'Order B2B Sample Kit (€39)', 'Παραγγελία Sample Kit (€39)')}
                </button>
              </div>

              {ref ? (
                <div className="p-8 sm:p-12 space-y-4">
                  <div className="text-[10px] uppercase tracking-[0.24em] text-[#9E6000] font-semibold">
                    {t(isEl, 'Αριθμός Αναφοράς', 'Reference')} · {ref}
                  </div>
                  <h3 className="font-display text-3xl text-[#2A1B0A]">
                    {t(isEl, 'Trade Request Received', 'Το Αίτημα Καταχωρήθηκε')}
                  </h3>
                  <p className="text-sm text-[#3D2B1F] leading-relaxed max-w-xl">
                    {mode === 'sample'
                      ? t(
                          isEl,
                          `Ευχαριστούμε, ${contactName}. Θα αποστείλουμε τον σύνδεσμο πληρωμής (€39) και τα στοιχεία αποστολής DHL/UPS στο ${email} εντός 1 εργάσιμης ημέρας.`,
                          `Thank you, ${contactName}. Our export desk will send your €39 DHL/UPS Sample Box payment link and dispatch schedule to ${email} within 1 business day.`
                        )
                      : t(
                          isEl,
                          `Ευχαριστούμε, ${contactName}. Το τμήμα εξαγωγών μας θα αποστείλει τιμοκατάλογο B2B, MOQ και διαθέσιμα COA για την ${companyName} στο ${email} εντός 1 εργάσιμης ημέρας.`,
                          `Thank you, ${contactName}. Our trade desk is preparing your wholesale price list, MOQs, and batch COAs for ${companyName} and will reply to ${email} within 1 business day.`
                        )}
                  </p>
                  <div className="pt-2">
                    <button
                      type="button"
                      onClick={() => setRef(null)}
                      className="px-5 py-2.5 border border-[#2A1B0A]/30 text-[10px] uppercase tracking-[0.2em] font-semibold text-[#2A1B0A] hover:border-honey rounded-[2px] transition-colors"
                    >
                      {t(isEl, 'Submit Another Request', 'Υποβολή Νέου Αιτήματος')}
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="p-6 sm:p-10 space-y-6">
                  {error && (
                    <div className="p-3.5 bg-red-50 border border-red-200 text-red-700 text-xs rounded-[2px]">
                      {error}
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <label className={labelClass}>{t(isEl, 'Company Name *', 'Επωνυμία Εταιρείας *')}</label>
                      <input
                        type="text"
                        required
                        value={companyName}
                        onChange={(e) => setCompanyName(e.target.value)}
                        placeholder="e.g., Van der Berg Delicatessen B.V."
                        className={inputClass}
                      />
                    </div>

                    <div>
                      <label className={labelClass}>{t(isEl, 'Country *', 'Χώρα *')}</label>
                      <select
                        value={country}
                        onChange={(e) => setCountry(e.target.value)}
                        className={inputClass}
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
                      <label className={labelClass}>{t(isEl, 'Contact Name *', 'Ονοματεπώνυμο Υπευθύνου *')}</label>
                      <input
                        type="text"
                        required
                        value={contactName}
                        onChange={(e) => setContactName(e.target.value)}
                        placeholder="Full name"
                        className={inputClass}
                      />
                    </div>

                    <div>
                      <label className={labelClass}>{t(isEl, 'Business Email *', 'Εταιρικό Email *')}</label>
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="procurement@company.nl"
                        className={inputClass}
                      />
                    </div>

                    <div>
                      <label className={labelClass}>
                        {t(isEl, 'EU VAT Number (Optional at Inquiry)', 'ΑΦΜ ΕΕ / VIES (Προαιρετικό)')}
                      </label>
                      <input
                        type="text"
                        value={vatNumber}
                        onChange={(e) => setVatNumber(e.target.value)}
                        placeholder="NL812345678B01 (for 0% VAT pro-forma)"
                        className={inputClass}
                      />
                    </div>

                    <div>
                      <label className={labelClass}>{t(isEl, 'Phone / WhatsApp (Optional)', 'Τηλέφωνο / WhatsApp')}</label>
                      <input
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+31 20 ..."
                        className={inputClass}
                      />
                    </div>

                    <div>
                      <label className={labelClass}>{t(isEl, 'Business Type *', 'Τύπος Επιχείρησης *')}</label>
                      <select
                        value={businessType}
                        onChange={(e) => setBusinessType(e.target.value)}
                        className={inputClass}
                      >
                        <option value="Retail / Delicatessen">Retail / Delicatessen</option>
                        <option value="Distributor / Importer">Distributor / Importer</option>
                        <option value="HoReCa">HoReCa</option>
                        <option value="Private Label">Private Label</option>
                      </select>
                    </div>

                    <div>
                      <label className={labelClass}>{t(isEl, 'Estimated Volume *', 'Εκτιμώμενος Όγκος *')}</label>
                      <select
                        value={estimatedVolume}
                        onChange={(e) => setEstimatedVolume(e.target.value)}
                        className={inputClass}
                      >
                        <option value="Trial Pallet / 100–300 kg">Trial Pallet / 100–300 kg</option>
                        <option value="300 kg – 1 Ton">300 kg – 1 Ton</option>
                        <option value="1+ Ton Annual Contract">1+ Ton Annual Contract</option>
                      </select>
                    </div>
                  </div>

                  {/* Varietal & Format Checkboxes */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2 border-t border-honey/15">
                    <div className="space-y-2.5 pt-2">
                      <div className={labelClass}>{t(isEl, 'Varietal Interest', 'Ποικιλίες Ενδιαφέροντος')}</div>
                      <div className="grid grid-cols-1 gap-2">
                        {VARIETALS.map((v) => {
                          const active = varietals.includes(v.id);
                          return (
                            <label
                              key={v.id}
                              className={`flex items-center gap-3 px-3.5 py-2.5 border text-xs cursor-pointer transition-colors rounded-[2px] ${
                                active
                                  ? 'border-[#140E08] bg-[#140E08] text-honey font-medium'
                                  : 'border-honey/25 bg-hive-bg/40 text-[#2A1B0A] hover:border-honey'
                              }`}
                            >
                              <input
                                type="checkbox"
                                checked={active}
                                onChange={() => toggleSelection(varietals, setVarietals, v.id)}
                                className="accent-honey"
                              />
                              <span>{isEl ? v.el.name : v.en.name}</span>
                            </label>
                          );
                        })}
                      </div>
                    </div>

                    <div className="space-y-2.5 pt-2">
                      <div className={labelClass}>{t(isEl, 'Format Interest', 'Μορφή Συσκευασίας')}</div>
                      <div className="grid grid-cols-1 gap-2">
                        {FORMATS.map((f) => {
                          const active = formats.includes(f.id);
                          return (
                            <label
                              key={f.id}
                              className={`flex items-center gap-3 px-3.5 py-2.5 border text-xs cursor-pointer transition-colors rounded-[2px] ${
                                active
                                  ? 'border-[#140E08] bg-[#140E08] text-honey font-medium'
                                  : 'border-honey/25 bg-hive-bg/40 text-[#2A1B0A] hover:border-honey'
                              }`}
                            >
                              <input
                                type="checkbox"
                                checked={active}
                                onChange={() => toggleSelection(formats, setFormats, f.id)}
                                className="accent-honey"
                              />
                              <span>{isEl ? f.el.name : f.en.name}</span>
                            </label>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <label className={labelClass}>{t(isEl, 'Preferred Incoterms', 'Προτιμώμενα Incoterms')}</label>
                      <select
                        value={incoterms}
                        onChange={(e) => setIncoterms(e.target.value)}
                        className={inputClass}
                      >
                        <option value="DAP — Delivered to Warehouse">DAP — Delivered to Warehouse</option>
                        <option value="EXW — Ex Works Greece">EXW — Ex Works Greece</option>
                        <option value="To Be Discussed">To Be Discussed</option>
                      </select>
                    </div>

                    <div>
                      <label className={labelClass}>
                        {mode === 'sample'
                          ? t(isEl, 'Sample Delivery Address / Notes', 'Διεύθυνση Αποστολής Δειγμάτων')
                          : t(isEl, 'Additional Notes / Timeline', 'Σημειώσεις / Χρονοδιάγραμμα')}
                      </label>
                      <input
                        type="text"
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        placeholder={
                          mode === 'sample'
                            ? 'Street, postal code, city for DHL/UPS'
                            : 'Target delivery window, jar sizes, private label specs'
                        }
                        className={inputClass}
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={busy}
                    className="w-full py-4 bg-[#140E08] text-honey hover:bg-honey hover:text-[#140E08] disabled:opacity-50 text-[11px] uppercase tracking-[0.22em] font-semibold rounded-[2px] transition-colors inline-flex items-center justify-center gap-2.5"
                  >
                    <span>
                      {busy
                        ? t(isEl, 'Submitting Request…', 'Υποβολή Αιτήματος…')
                        : mode === 'sample'
                          ? t(isEl, 'Submit Sample Kit Request (€39)', 'Υποβολή Αιτήματος Sample Kit (€39)')
                          : t(isEl, 'Request Trade Price List & Quote', 'Αποστολή Αιτήματος Τιμοκαταλόγου')}
                    </span>
                    <ArrowRight size={14} />
                  </button>
                </form>
              )}
            </div>
          </div>
        </section>
      </main>

      {/* ── B2B Footer ── */}
      <footer className="bg-[#0A0704] text-[#E8DFD1]/65 py-14 px-5 sm:px-8 border-t border-honey/20 mt-auto">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6 text-[10px] uppercase tracking-[0.24em] font-medium">
          <div className="text-center md:text-left">
            <div className="font-display text-xl text-white normal-case tracking-wide">
              Oikonomakos <span className="font-body text-[10px] uppercase tracking-[0.24em] text-honey font-semibold ml-1.5">· Wholesale</span>
            </div>
            <div className="text-white/40 mt-1">Sparta, Laconia, Greece · EU VIES Registered</div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-6">
            <a href="https://oikonomakos.gr" className="hover:text-honey transition-colors">
              oikonomakos.gr (B2C)
            </a>
            <span className="text-honey/25">·</span>
            <Link to="/verify" className="hover:text-honey transition-colors">
              {t(isEl, 'Verify Batch', 'Έλεγχος Παρτίδας')}
            </Link>
            <span className="text-honey/25">·</span>
            <Link to="/privacy" className="hover:text-honey transition-colors">
              {t(isEl, 'Privacy', 'Απόρρητο')}
            </Link>
            <span className="text-honey/25">·</span>
            <Link to="/terms" className="hover:text-honey transition-colors">
              {t(isEl, 'Terms', 'Όροι')}
            </Link>
            <span className="text-honey/25">·</span>
            <a href="mailto:info@oikonomakos.gr" className="hover:text-honey transition-colors">
              info@oikonomakos.gr
            </a>
          </div>

          <div className="text-[#E8DFD1]/40 text-center md:text-right font-light tracking-widest">
            © 2026 Oikonomakos Apiaries · Greece
          </div>
        </div>
      </footer>
    </div>
  );
}
