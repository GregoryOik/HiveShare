import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { collection, addDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { sendEmail, emailTemplates } from '../lib/email';
import { downloadSampleCOAPdf } from '../lib/generateSampleCOA';

type Lang = 'en' | 'el';
type InquiryMode = 'quote' | 'sample';

const t = (isEl: boolean, en: string, el: string) => (isEl ? el : en);

const FORMATS = [
  {
    id: 'Retail Jars',
    en: { name: 'Retail jars (Oikonomakos brand)', buyer: 'Delicatessens, specialty grocers, organic shops (NL, GR)', spec: '250 g, 450 g, 900 g glass jars. Tamper-evident lid. EN/NL/GR label compliant with EU rules, EAN-13 barcode.', moq: '10 cases (120 jars)' },
    el: { name: 'Βάζα λιανικής (brand Οικονομάκος)', buyer: 'Delicatessen, καταστήματα βιολογικών και εκλεκτών τροφίμων (NL, GR)', spec: 'Γυάλινα βάζα 250 g, 450 g, 900 g. Πώμα ασφαλείας. Ετικέτα EN/NL/GR σύμφωνη με την ΕΕ, barcode EAN-13.', moq: '10 κιβώτια (120 βάζα)' },
  },
  {
    id: 'Private Label',
    en: { name: 'Private label', buyer: 'Boutique brands, hotel groups, gourmet gift companies', spec: 'Your label applied to our jars. Compliance check included.', moq: '500 jars' },
    el: { name: 'Ιδιωτική ετικέτα', buyer: 'Boutique brands, ξενοδοχειακοί όμιλοι, εταιρείες εταιρικών δώρων', spec: 'Εφαρμογή της δικής σας ετικέτας στα βάζα μας. Περιλαμβάνεται έλεγχος συμμόρφωσης.', moq: '500 βάζα' },
  },
  {
    id: 'HoReCa Buckets',
    en: { name: 'Foodservice pails', buyer: 'Hotels, bakeries, pastry and gelato producers', spec: '3 kg, 5 kg or 14 kg food-grade, BPA-free pails.', moq: '60 kg' },
    el: { name: 'Δοχεία εστίασης', buyer: 'Ξενοδοχεία, αρτοποιεία, ζαχαροπλαστεία και εργαστήρια gelato', spec: 'Δοχεία τροφίμων BPA-free 3 kg, 5 kg ή 14 kg.', moq: '60 kg' },
  },
  {
    id: 'Bulk Drums',
    en: { name: 'Bulk', buyer: 'Packers, importers, food manufacturers', spec: '25 kg jerrycans or 290 kg food-grade steel drums.', moq: '300 kg' },
    el: { name: 'Χύμα', buyer: 'Τυποποιητές, εισαγωγείς, βιομηχανίες τροφίμων', spec: 'Δοχεία 25 kg ή μεταλλικά βαρέλια τροφίμων 290 kg.', moq: '300 kg' },
  },
];

const VARIETALS = [
  {
    id: 'Wild Thyme',
    en: { name: 'Mani thyme', botanical: 'Thymus capitatus', harvest: 'July', notes: 'Resinous thyme blossom, amber, long floral finish.', cryst: 'Slow to medium (6–10 months). Fine, spreadable grain.' },
    el: { name: 'Θυμαρίσιο Μάνης', botanical: 'Thymus capitatus', harvest: 'Ιούλιος', notes: 'Ρητινώδες άρωμα θυμαριού, κεχριμπαρί χρώμα, μακρά επίγευση.', cryst: 'Αργή έως μέτρια (6–10 μήνες). Λεπτόκοκκη υφή.' },
  },
  {
    id: 'Wildflower / Blossom',
    en: { name: 'Wildflower / blossom', botanical: 'Sage, citrus and spring flora', harvest: 'May – June', notes: 'Balanced floral sweetness, wild sage, orange blossom.', cryst: 'Moderate (3–6 months). Smooth, light cream.' },
    el: { name: 'Ανθόμελο', botanical: 'Φασκόμηλο, εσπεριδοειδή, ανοιξιάτικη χλωρίδα', harvest: 'Μάιος – Ιούνιος', notes: 'Ισορροπημένη ανθική γλυκύτητα, φασκόμηλο, άνθη πορτοκαλιάς.', cryst: 'Μέτρια (3–6 μήνες). Απαλή, ανοιχτόχρωμη κρέμα.' },
  },
  {
    id: 'Pine / Oak Honeydew',
    en: { name: 'Pine / oak honeydew', botanical: 'Forest honeydew, Mt. Mainalo and Taygetos', harvest: 'Aug – Oct', notes: 'Dark amber, low sweetness, malty depth, high mineral content.', cryst: 'Practically none; remains fluid 18+ months.' },
    el: { name: 'Μέλι πεύκου / βελανιδιάς', botanical: 'Μελίτωμα δάσους, Μαίναλο και Ταΰγετος', harvest: 'Αύγουστος – Οκτώβριος', notes: 'Σκούρο κεχριμπαρί, χαμηλή γλυκύτητα, νότες βύνης, υψηλά ιχνοστοιχεία.', cryst: 'Πρακτικά καθόλου· παραμένει ρευστό 18+ μήνες.' },
  },
];

const SPECS = [
  { en: 'Moisture', el: 'Υγρασία', ours: '< 17.5 %', limit: '≤ 20 %' },
  { en: 'HMF', el: 'HMF', ours: '< 10 mg/kg', limit: '≤ 40 mg/kg' },
  { en: 'Diastase activity', el: 'Δραστικότητα διαστάσης', ours: '> 15 Schade', limit: '≥ 8 Schade' },
  { en: 'Pollen analysis', el: 'Γυρεοσκοπική ανάλυση', ours: 'Dominant Thymus capitatus (thyme lots)', limit: '—' },
  { en: 'Antibiotic and acaricide residues', el: 'Κατάλοιπα αντιβιοτικών και ακαρεοκτόνων', ours: 'Not detected', limit: 'Per EU MRL' },
  { en: 'Authenticity (NMR / IRMS)', el: 'Αυθεντικότητα (NMR / IRMS)', ours: 'Available on request for contract buyers', limit: '—' },
];

const label = 'block text-sm text-[#2A1B0A]/80 mb-1.5';
const input = 'w-full border border-[#2A1B0A]/25 bg-white px-3 py-2.5 text-sm text-[#2A1B0A] focus:outline-none focus:border-[#2A1B0A] rounded-none';

export default function Wholesale() {
  const [lang, setLang] = useState<Lang>('en');
  const isEl = lang === 'el';

  const [mode, setMode] = useState<InquiryMode>('quote');
  const [companyName, setCompanyName] = useState('');
  const [country, setCountry] = useState('Netherlands');
  const [contactName, setContactName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [vatNumber, setVatNumber] = useState('');
  const [businessType, setBusinessType] = useState('Retail / Delicatessen');
  const [estimatedVolume, setEstimatedVolume] = useState('Trial pallet / 100–300 kg');
  const [incoterms, setIncoterms] = useState('DAP (delivered to warehouse)');
  const [varietals, setVarietals] = useState<string[]>(['Wild Thyme']);
  const [formats, setFormats] = useState<string[]>(['Retail Jars']);
  const [notes, setNotes] = useState('');

  const [busy, setBusy] = useState(false);
  const [ref, setRef] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const toggle = (list: string[], set: React.Dispatch<React.SetStateAction<string[]>>, v: string) =>
    set(list.includes(v) ? list.filter(x => x !== v) : [...list, v]);

  const goInquiry = (m: InquiryMode, format?: string) => {
    setMode(m);
    if (format && !formats.includes(format)) setFormats(prev => [...prev, format]);
    setRef(null);
    document.getElementById('inquiry')?.scrollIntoView({ behavior: 'smooth' });
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!companyName.trim() || !contactName.trim() || !email.trim()) {
      setError(t(isEl, 'Please complete the required fields.', 'Παρακαλούμε συμπληρώστε τα υποχρεωτικά πεδία.'));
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
        } catch (err) {
          console.warn('[Wholesale] Firestore write skipped:', err);
        }
      }
      await Promise.all([
        sendEmail(emailTemplates.wholesaleInquiryAlert(payload)),
        sendEmail(emailTemplates.wholesaleInquiryConfirmation(email.trim(), contactName.trim(), companyName.trim(), mode)),
      ]);
      setRef(refCode);
    } catch (err: any) {
      setError(err?.message || 'Unable to submit. Please email info@oikonomakos.gr.');
    } finally {
      setBusy(false);
    }
  };

  const btnPrimary = 'inline-block bg-[#2A1B0A] text-white px-6 py-3 text-sm font-medium hover:bg-honey transition-colors rounded-none';
  const btnSecondary = 'inline-block border border-[#2A1B0A] text-[#2A1B0A] px-6 py-3 text-sm font-medium hover:bg-[#2A1B0A] hover:text-white transition-colors rounded-none';
  const h2 = 'font-display text-3xl sm:text-4xl font-normal text-[#2A1B0A] leading-tight';

  return (
    <div className="min-h-screen bg-hive-bg text-[#2A1B0A] font-sans flex flex-col">
      {/* Header */}
      <header className="border-b border-[#2A1B0A]/15">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-6">
          <a href="#top" className="font-display text-xl text-[#2A1B0A]">
            Oikonomakos <span className="text-[#2A1B0A]/60">Wholesale</span>
          </a>
          <nav className="hidden md:flex items-center gap-7 text-sm text-[#2A1B0A]/80">
            <a href="#catalog" className="hover:text-honey">{t(isEl, 'Products', 'Προϊόντα')}</a>
            <a href="#quality" className="hover:text-honey">{t(isEl, 'Quality', 'Ποιότητα')}</a>
            <a href="#terms" className="hover:text-honey">{t(isEl, 'Shipping & terms', 'Αποστολές & όροι')}</a>
            <a href="#inquiry" className="hover:text-honey">{t(isEl, 'Inquiry', 'Αίτημα')}</a>
            <button onClick={() => setLang(isEl ? 'en' : 'el')} className="text-[#2A1B0A]/60 hover:text-honey">
              {isEl ? 'English' : 'Ελληνικά'}
            </button>
          </nav>
          <button onClick={() => setLang(isEl ? 'en' : 'el')} className="md:hidden text-sm text-[#2A1B0A]/70">
            {isEl ? 'English' : 'Ελληνικά'}
          </button>
        </div>
      </header>

      <main id="top" className="flex-1">
        {/* Hero */}
        <section className="max-w-6xl mx-auto px-5 sm:px-8 pt-14 sm:pt-20 pb-12 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14">
          <div className="lg:col-span-7">
            <p className="text-sm text-[#2A1B0A]/70 mb-4">
              {t(isEl, 'Laconia, Greece · 10 metric tons annual capacity', 'Λακωνία, Ελλάδα · Ετήσια δυναμικότητα 10 τόνοι')}
            </p>
            <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-normal leading-[1.08] text-[#2A1B0A]">
              {t(isEl,
                'Single-origin Greek thyme and blossom honey, direct from the producer.',
                'Μονοποικιλιακό ελληνικό μέλι θυμαριού και ανθέων, απευθείας από τον παραγωγό.')}
            </h1>
            <p className="mt-6 text-base sm:text-lg text-[#3D2B1F] leading-relaxed max-w-2xl font-normal">
              {t(isEl,
                'Lab-verified raw honey in retail glass jars, private label, or bulk foodservice drums. Full EU traceability and intra-community VAT invoicing.',
                'Εργαστηριακά ελεγμένο αγνό μέλι σε γυάλινα βάζα λιανικής, ιδιωτική ετικέτα ή χύμα συσκευασίες. Πλήρης ιχνηλασιμότητα ΕΕ και ενδοκοινοτική τιμολόγηση.')}
            </p>
            <div className="mt-8 flex flex-col sm:flex-row gap-3">
              <button onClick={() => goInquiry('quote')} className={btnPrimary}>
                {t(isEl, 'Request trade price list and MOQs', 'Αίτηση τιμοκαταλόγου και MOQ')}
              </button>
              <button onClick={() => goInquiry('sample')} className={btnSecondary}>
                {t(isEl, 'Order a B2B sample box', 'Παραγγελία B2B δειγμάτων')}
              </button>
            </div>
          </div>

          <div className="lg:col-span-5">
            <img
              src="/mani_landscape.png"
              alt="Apiary in Laconia"
              className="w-full aspect-[4/3] object-cover"
            />
            <dl className="mt-5 text-sm divide-y divide-[#2A1B0A]/15 border-y border-[#2A1B0A]/15">
              {[
                [t(isEl, 'Origin', 'Προέλευση'), t(isEl, 'Laconia, Peloponnese', 'Λακωνία, Πελοπόννησος')],
                [t(isEl, 'Annual capacity', 'Ετήσια δυναμικότητα'), t(isEl, '10 metric tons', '10 τόνοι')],
                [t(isEl, 'Transit Greece to Netherlands', 'Μεταφορά Ελλάδα – Ολλανδία'), t(isEl, '5–7 business days', '5–7 εργάσιμες')],
                [t(isEl, 'EU buyers with valid VAT ID', 'Αγοραστές ΕΕ με έγκυρο ΑΦΜ'), t(isEl, '0 % VAT (reverse charge)', '0 % ΦΠΑ (αντιστροφή)')],
              ].map(([k, v]) => (
                <div key={k} className="flex justify-between gap-4 py-2.5">
                  <dt className="text-[#2A1B0A]/70">{k}</dt>
                  <dd className="text-right text-[#2A1B0A]">{v}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        {/* Trust line */}
        <div className="border-y border-[#2A1B0A]/15">
          <div className="max-w-6xl mx-auto px-5 sm:px-8 py-4 flex flex-wrap gap-x-8 gap-y-2 text-sm text-[#2A1B0A]/80">
            <span>{t(isEl, '100% Greek single-origin (Laconia)', '100% ελληνικό μονοποικιλιακό (Λακωνία)')}</span>
            <span>{t(isEl, 'ISO-accredited lab COA per batch', 'COA διαπιστευμένου εργαστηρίου ανά παρτίδα')}</span>
            <span>{t(isEl, '30+ years of beekeeping', '30+ χρόνια μελισσοκομίας')}</span>
            <span>{t(isEl, 'EU VIES registered', 'Εγγεγραμμένοι στο VIES')}</span>
          </div>
        </div>

        {/* Catalog */}
        <section id="catalog" className="max-w-6xl mx-auto px-5 sm:px-8 py-16 sm:py-20">
          <h2 className={h2}>{t(isEl, 'Formats and minimum order quantities', 'Συσκευασίες και ελάχιστες ποσότητες')}</h2>
          <p className="mt-3 text-[#3D2B1F] max-w-2xl font-normal">
            {t(isEl,
              'Packaging specifications and MOQs, so you do not have to email us before you can plan an order.',
              'Προδιαγραφές συσκευασίας και MOQ, ώστε να σχεδιάσετε παραγγελία χωρίς προηγούμενη επικοινωνία.')}
          </p>

          <div className="mt-8 border-t border-[#2A1B0A]/40">
            <div className="hidden md:grid grid-cols-12 gap-6 py-3 text-sm text-[#2A1B0A]/60 border-b border-[#2A1B0A]/15">
              <div className="col-span-3">{t(isEl, 'Format', 'Συσκευασία')}</div>
              <div className="col-span-3">{t(isEl, 'Typical buyer', 'Τυπικός αγοραστής')}</div>
              <div className="col-span-4">{t(isEl, 'Packaging', 'Προδιαγραφές')}</div>
              <div className="col-span-2">{t(isEl, 'Suggested MOQ', 'MOQ')}</div>
            </div>
            {FORMATS.map(f => {
              const c = isEl ? f.el : f.en;
              return (
                <div key={f.id} className="grid grid-cols-1 md:grid-cols-12 gap-x-6 gap-y-1 py-5 border-b border-[#2A1B0A]/15 text-sm">
                  <div className="md:col-span-3 font-display text-xl text-[#2A1B0A]">{c.name}</div>
                  <div className="md:col-span-3 text-[#3D2B1F]">{c.buyer}</div>
                  <div className="md:col-span-4 text-[#3D2B1F]">{c.spec}</div>
                  <div className="md:col-span-2 text-[#2A1B0A]">
                    {c.moq}
                    <button onClick={() => goInquiry('quote', f.id)} className="block mt-1 text-honey underline underline-offset-2 hover:text-[#2A1B0A]">
                      {t(isEl, 'Request quote', 'Αίτηση προσφοράς')}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          <h3 className="font-display text-2xl text-[#2A1B0A] mt-14">{t(isEl, 'Varietals', 'Ποικιλίες')}</h3>
          <div className="mt-4 border-t border-[#2A1B0A]/40">
            <div className="hidden md:grid grid-cols-12 gap-6 py-3 text-sm text-[#2A1B0A]/60 border-b border-[#2A1B0A]/15">
              <div className="col-span-3">{t(isEl, 'Varietal', 'Ποικιλία')}</div>
              <div className="col-span-2">{t(isEl, 'Harvest', 'Τρύγος')}</div>
              <div className="col-span-4">{t(isEl, 'Tasting notes', 'Γευστικό προφίλ')}</div>
              <div className="col-span-3">{t(isEl, 'Crystallization', 'Κρυστάλλωση')}</div>
            </div>
            {VARIETALS.map(v => {
              const c = isEl ? v.el : v.en;
              return (
                <div key={v.id} className="grid grid-cols-1 md:grid-cols-12 gap-x-6 gap-y-1 py-5 border-b border-[#2A1B0A]/15 text-sm">
                  <div className="md:col-span-3">
                    <div className="font-display text-xl text-[#2A1B0A]">{c.name}</div>
                    <div className="text-[#2A1B0A]/60">{c.botanical}</div>
                  </div>
                  <div className="md:col-span-2 text-[#3D2B1F]">{c.harvest}</div>
                  <div className="md:col-span-4 text-[#3D2B1F]">{c.notes}</div>
                  <div className="md:col-span-3 text-[#3D2B1F]">{c.cryst}</div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Quality */}
        <section id="quality" className="bg-[#F6F0E2] border-y border-[#2A1B0A]/15">
          <div className="max-w-6xl mx-auto px-5 sm:px-8 py-16 sm:py-20 grid grid-cols-1 lg:grid-cols-12 gap-10">
            <div className="lg:col-span-4">
              <h2 className={h2}>{t(isEl, 'Quality and lab specifications', 'Ποιότητα και εργαστηριακές προδιαγραφές')}</h2>
              <p className="mt-4 text-[#3D2B1F] font-normal">
                {t(isEl,
                  'Every pallet and drum lot ships with a lot-specific Certificate of Analysis from an accredited laboratory.',
                  'Κάθε παλέτα και βαρέλι συνοδεύεται από COA συγκεκριμένης παρτίδας διαπιστευμένου εργαστηρίου.')}
              </p>
              <div className="mt-6 flex flex-col items-start gap-3 text-sm">
                <button onClick={downloadSampleCOAPdf} className={btnPrimary}>
                  {t(isEl, 'Download sample COA (PDF)', 'Λήψη δείγματος COA (PDF)')}
                </button>
                <Link to="/verify" className="text-honey underline underline-offset-2 hover:text-[#2A1B0A]">
                  {t(isEl, 'Look up a batch', 'Αναζήτηση παρτίδας')}
                </Link>
              </div>
            </div>

            <div className="lg:col-span-8">
              <div className="border-t border-[#2A1B0A]/40 text-sm">
                <div className="hidden sm:grid grid-cols-12 gap-4 py-3 text-[#2A1B0A]/60 border-b border-[#2A1B0A]/15">
                  <div className="col-span-5">{t(isEl, 'Parameter', 'Παράμετρος')}</div>
                  <div className="col-span-4">{t(isEl, 'Our standard', 'Δική μας προδιαγραφή')}</div>
                  <div className="col-span-3">{t(isEl, 'EU limit', 'Όριο ΕΕ')}</div>
                </div>
                {SPECS.map(s => (
                  <div key={s.en} className="grid grid-cols-1 sm:grid-cols-12 gap-x-4 gap-y-0.5 py-3.5 border-b border-[#2A1B0A]/15">
                    <div className="sm:col-span-5 text-[#2A1B0A]">{isEl ? s.el : s.en}</div>
                    <div className="sm:col-span-4 text-[#2A1B0A]">{s.ours}</div>
                    <div className="sm:col-span-3 text-[#2A1B0A]/60">{s.limit}</div>
                  </div>
                ))}
              </div>
              <p className="mt-4 text-sm text-[#2A1B0A]/70">
                {t(isEl,
                  'Low moisture prevents fermentation. Low HMF and high diastase indicate honey that has not been heated.',
                  'Η χαμηλή υγρασία αποτρέπει τη ζύμωση. Χαμηλό HMF και υψηλή διαστάση δείχνουν μέλι που δεν έχει θερμανθεί.')}
              </p>
            </div>
          </div>
        </section>

        {/* Terms */}
        <section id="terms" className="max-w-6xl mx-auto px-5 sm:px-8 py-16 sm:py-20">
          <h2 className={h2}>{t(isEl, 'Shipping and trade terms', 'Αποστολές και εμπορικοί όροι')}</h2>
          <dl className="mt-8 border-t border-[#2A1B0A]/40 text-sm">
            {[
              [
                t(isEl, 'VAT', 'ΦΠΑ'),
                t(isEl,
                  'We issue EU invoices through myDATA. Buyers with a valid VIES VAT number are invoiced at 0 % VAT under the intra-community reverse charge.',
                  'Εκδίδουμε τιμολόγια ΕΕ μέσω myDATA. Αγοραστές με έγκυρο ΑΦΜ VIES τιμολογούνται με 0 % ΦΠΑ (ενδοκοινοτική αντιστροφή επιβάρυνσης).'),
              ],
              [
                t(isEl, 'Palletization and transit', 'Παλετοποίηση και μεταφορά'),
                t(isEl,
                  'Euro-pallets (120 × 80 cm), shrink-wrapped with corner protectors. Road freight (groupage / LTL) from Greece to the Netherlands in 5–7 business days.',
                  'Ευρωπαλέτες (120 × 80 cm), με φιλμ και προστατευτικά γωνιών. Οδική μεταφορά (groupage / LTL) από Ελλάδα προς Ολλανδία σε 5–7 εργάσιμες.'),
              ],
              [
                'Incoterms',
                t(isEl,
                  'EXW (Ex Works Greece) or DAP (delivered to your warehouse in the Netherlands or elsewhere in the EU).',
                  'EXW (Ex Works Ελλάδα) ή DAP (παράδοση στην αποθήκη σας στην Ολλανδία ή αλλού στην ΕΕ).'),
              ],
              [
                t(isEl, 'Sample kit', 'Κιτ δειγμάτων'),
                t(isEl,
                  'Paid B2B sample kit at €39 by DHL/UPS Express (three 250 g jars: thyme, blossom, pine, with COA). Credited in full against your first wholesale order.',
                  'Επί πληρωμή B2B κιτ δειγμάτων €39 με DHL/UPS Express (τρία βάζα 250 g: θυμάρι, άνθη, πεύκο, με COA). Πιστώνεται πλήρως στην πρώτη χονδρική παραγγελία.'),
              ],
              [
                t(isEl, 'Labeling', 'Επισήμανση'),
                t(isEl,
                  'Labels follow Directive (EU) 2024/1438: “Origin: Greece” in the principal field of view, LOT number, best-before date, net weight, storage instructions and operator address. GS1 EAN-13 barcodes per jar size.',
                  'Οι ετικέτες ακολουθούν την Οδηγία (ΕΕ) 2024/1438: «Προέλευση: Ελλάδα» στο κύριο οπτικό πεδίο, αριθμός LOT, ημερομηνία ελάχιστης διατηρησιμότητας, καθαρό βάρος, οδηγίες φύλαξης και διεύθυνση υπεύθυνου επιχείρησης. Barcode GS1 EAN-13 ανά μέγεθος.'),
              ],
              [
                t(isEl, 'Traceability', 'Ιχνηλασιμότητα'),
                t(isEl,
                  'Jars and drums are packed in a registered facility under a documented HACCP plan. Each LOT links back to a specific apiary harvest.',
                  'Η τυποποίηση γίνεται σε εγκεκριμένη μονάδα με τεκμηριωμένο σχέδιο HACCP. Κάθε LOT συνδέεται με συγκεκριμένο τρύγο.'),
              ],
            ].map(([k, v]) => (
              <div key={k} className="grid grid-cols-1 md:grid-cols-12 gap-x-6 gap-y-1 py-4 border-b border-[#2A1B0A]/15">
                <dt className="md:col-span-3 font-display text-xl text-[#2A1B0A]">{k}</dt>
                <dd className="md:col-span-9 text-[#3D2B1F] leading-relaxed">{v}</dd>
              </div>
            ))}
          </dl>
        </section>

        {/* Inquiry */}
        <section id="inquiry" className="bg-[#F6F0E2] border-t border-[#2A1B0A]/15">
          <div className="max-w-3xl mx-auto px-5 sm:px-8 py-16 sm:py-20">
            <h2 className={h2}>{t(isEl, 'Wholesale inquiry', 'Αίτημα χονδρικής')}</h2>
            <p className="mt-3 text-[#3D2B1F] font-normal">
              {t(isEl,
                'Tell us about your business and volumes. We reply with pricing, MOQs and batch COAs within one business day.',
                'Πείτε μας για την επιχείρηση και τους όγκους σας. Απαντάμε με τιμές, MOQ και COA εντός μίας εργάσιμης.')}
            </p>

            {ref ? (
              <div className="mt-8 border border-[#2A1B0A]/25 bg-white p-6 sm:p-8">
                <p className="text-sm text-[#2A1B0A]/60">{t(isEl, 'Reference', 'Αριθμός αναφοράς')} {ref}</p>
                <h3 className="font-display text-2xl text-[#2A1B0A] mt-1">{t(isEl, 'Request received', 'Το αίτημα καταχωρήθηκε')}</h3>
                <p className="mt-3 text-[#3D2B1F] text-sm leading-relaxed">
                  {mode === 'sample'
                    ? t(isEl,
                        `Thank you, ${contactName}. We will send the payment link for the €39 sample kit and shipping details to ${email} within one business day.`,
                        `Ευχαριστούμε, ${contactName}. Θα στείλουμε σύνδεσμο πληρωμής για το κιτ δειγμάτων (€39) και στοιχεία αποστολής στο ${email} εντός μίας εργάσιμης.`)
                    : t(isEl,
                        `Thank you, ${contactName}. We will send our price list, MOQs and batch COAs for ${companyName} to ${email} within one business day.`,
                        `Ευχαριστούμε, ${contactName}. Θα στείλουμε τιμοκατάλογο, MOQ και COA για την ${companyName} στο ${email} εντός μίας εργάσιμης.`)}
                </p>
                <button onClick={() => setRef(null)} className="mt-5 text-sm text-honey underline underline-offset-2">
                  {t(isEl, 'Submit another request', 'Νέο αίτημα')}
                </button>
              </div>
            ) : (
              <form onSubmit={submit} className="mt-8 space-y-6">
                {error && <p className="text-sm text-red-700 border border-red-300 bg-red-50 px-3 py-2">{error}</p>}

                <fieldset className="flex flex-col sm:flex-row gap-3 sm:gap-8 text-sm">
                  <legend className="sr-only">Request type</legend>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input type="radio" name="mode" checked={mode === 'quote'} onChange={() => setMode('quote')} className="accent-[#2A1B0A]" />
                    {t(isEl, 'Wholesale price list / quote', 'Τιμοκατάλογος / προσφορά χονδρικής')}
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input type="radio" name="mode" checked={mode === 'sample'} onChange={() => setMode('sample')} className="accent-[#2A1B0A]" />
                    {t(isEl, 'Sample kit (€39, express)', 'Κιτ δειγμάτων (€39, express)')}
                  </label>
                </fieldset>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label className={label}>{t(isEl, 'Company name *', 'Επωνυμία *')}</label>
                    <input className={input} required value={companyName} onChange={e => setCompanyName(e.target.value)} />
                  </div>
                  <div>
                    <label className={label}>{t(isEl, 'Country *', 'Χώρα *')}</label>
                    <select className={input} value={country} onChange={e => setCountry(e.target.value)}>
                      {['Netherlands', 'Greece', 'Germany', 'Belgium', 'France', 'Other EU', 'Other'].map(c => <option key={c}>{c}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className={label}>{t(isEl, 'Contact name *', 'Υπεύθυνος επικοινωνίας *')}</label>
                    <input className={input} required value={contactName} onChange={e => setContactName(e.target.value)} />
                  </div>
                  <div>
                    <label className={label}>{t(isEl, 'Business email *', 'Εταιρικό email *')}</label>
                    <input className={input} type="email" required value={email} onChange={e => setEmail(e.target.value)} />
                  </div>
                  <div>
                    <label className={label}>{t(isEl, 'EU VAT number (optional now, required for pro-forma)', 'ΑΦΜ ΕΕ (προαιρετικό τώρα, απαιτείται για pro-forma)')}</label>
                    <input className={input} value={vatNumber} onChange={e => setVatNumber(e.target.value)} placeholder="NL123456789B01" />
                  </div>
                  <div>
                    <label className={label}>{t(isEl, 'Phone (optional)', 'Τηλέφωνο (προαιρετικό)')}</label>
                    <input className={input} type="tel" value={phone} onChange={e => setPhone(e.target.value)} />
                  </div>
                  <div>
                    <label className={label}>{t(isEl, 'Business type', 'Τύπος επιχείρησης')}</label>
                    <select className={input} value={businessType} onChange={e => setBusinessType(e.target.value)}>
                      {['Retail / Delicatessen', 'Distributor / Importer', 'HoReCa', 'Private label'].map(c => <option key={c}>{c}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className={label}>{t(isEl, 'Estimated volume', 'Εκτιμώμενος όγκος')}</label>
                    <select className={input} value={estimatedVolume} onChange={e => setEstimatedVolume(e.target.value)}>
                      {['Trial pallet / 100–300 kg', '300 kg – 1 ton', '1+ ton annual contract'].map(c => <option key={c}>{c}</option>)}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-sm">
                  <fieldset>
                    <legend className={label}>{t(isEl, 'Varietal interest', 'Ποικιλίες')}</legend>
                    <div className="space-y-2">
                      {VARIETALS.map(v => (
                        <label key={v.id} className="flex items-center gap-2 cursor-pointer">
                          <input type="checkbox" checked={varietals.includes(v.id)} onChange={() => toggle(varietals, setVarietals, v.id)} className="accent-[#2A1B0A]" />
                          {isEl ? v.el.name : v.en.name}
                        </label>
                      ))}
                    </div>
                  </fieldset>
                  <fieldset>
                    <legend className={label}>{t(isEl, 'Format interest', 'Συσκευασίες')}</legend>
                    <div className="space-y-2">
                      {FORMATS.map(f => (
                        <label key={f.id} className="flex items-center gap-2 cursor-pointer">
                          <input type="checkbox" checked={formats.includes(f.id)} onChange={() => toggle(formats, setFormats, f.id)} className="accent-[#2A1B0A]" />
                          {isEl ? f.el.name : f.en.name}
                        </label>
                      ))}
                    </div>
                  </fieldset>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label className={label}>Incoterms</label>
                    <select className={input} value={incoterms} onChange={e => setIncoterms(e.target.value)}>
                      {['DAP (delivered to warehouse)', 'EXW (Ex Works Greece)', 'To be discussed'].map(c => <option key={c}>{c}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className={label}>
                      {mode === 'sample' ? t(isEl, 'Delivery address for samples', 'Διεύθυνση αποστολής δειγμάτων') : t(isEl, 'Notes', 'Σημειώσεις')}
                    </label>
                    <input className={input} value={notes} onChange={e => setNotes(e.target.value)} />
                  </div>
                </div>

                <button type="submit" disabled={busy} className={`${btnPrimary} disabled:opacity-50`}>
                  {busy
                    ? t(isEl, 'Sending…', 'Αποστολή…')
                    : mode === 'sample'
                      ? t(isEl, 'Request sample kit', 'Αίτηση κιτ δειγμάτων')
                      : t(isEl, 'Request price list and quote', 'Αίτηση τιμοκαταλόγου και προσφοράς')}
                </button>
              </form>
            )}
          </div>
        </section>
      </main>

      <footer className="bg-[#0A0704] text-[#E8DFD1]/70 py-10 px-5 sm:px-8 text-sm">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row justify-between gap-4">
          <div>
            <div className="font-display text-lg text-white">Oikonomakos Apiaries</div>
            <div className="text-white/50">Sparta, Laconia, Greece</div>
          </div>
          <div className="flex flex-wrap gap-x-6 gap-y-2">
            <a href="mailto:info@oikonomakos.gr" className="hover:text-honey">info@oikonomakos.gr</a>
            <a href="https://oikonomakos.gr" className="hover:text-honey">oikonomakos.gr</a>
            <Link to="/verify" className="hover:text-honey">{t(isEl, 'Verify batch', 'Έλεγχος παρτίδας')}</Link>
            <Link to="/privacy" className="hover:text-honey">{t(isEl, 'Privacy', 'Απόρρητο')}</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
