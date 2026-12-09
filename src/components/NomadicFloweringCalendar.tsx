import React, { useState } from 'react';
import { MapPin } from 'lucide-react';
import { useLanguage } from '../lib/useLanguage';

interface MigrationStation {
  id: string;
  seasonName: { en: string; el: string };
  months: { en: string; el: string };
  region: { en: string; el: string };
  elevationMeters: number;
  nectarFlora: { en: string; el: string };
  status: { en: string; el: string };
  statusType: 'active' | 'upcoming' | 'completed';
  fieldNote: { en: string; el: string };
  flavorProfile: { en: string; el: string };
  moistureExpected: string;
  image: string;
}

const STATIONS: MigrationStation[] = [
  {
    id: 'citrus',
    seasonName: { en: 'Early Spring Citrus Bloom', el: 'Πρώιμη Ανοιξιάτικη Ανθοφορία' },
    months: { en: 'March – April', el: 'Μάρτιος – Απρίλιος' },
    region: { en: 'Eurotas Valley, Laconia', el: 'Κοιλάδα Ευρώτα, Λακωνία' },
    elevationMeters: 140,
    nectarFlora: { en: 'Orange Blossom, Lemon Verbena & Wild Lavender', el: 'Ανθός Πορτοκαλιάς, Λουίζα & Άγρια Λεβάντα' },
    status: { en: 'Harvest Completed', el: 'Ολοκληρώθηκε (Εμφιαλωμένο)' },
    statusType: 'completed',
    fieldNote: {
      en: 'The Eurotas river valley fills with intense citrus perfume. Petros places hives amidst organic groves to strengthen colony brood vitality after winter.',
      el: 'Η κοιλάδα του Ευρώτα μοσχοβολά ανθούς εσπεριδοειδών. Ο Πέτρος τοποθετεί τις κυψέλες σε βιολογικούς πορτοκαλεώνες για ενδυνάμωση των σμηνών μετά τον χειμώνα.',
    },
    flavorProfile: { en: 'Bright floral bouquet with delicate candied citrus peel notes', el: 'Φωτεινό ανθικό μπουκέτο με απαλές νότες εσπεριδοειδών' },
    moistureExpected: '16.0% – 16.4%',
    image: '/mani_landscape.png',
  },
  {
    id: 'sage',
    seasonName: { en: 'Late Spring Mountain Sage', el: 'Ορεινό Φασκόμηλο Ταϋγέτου' },
    months: { en: 'May – June', el: 'Μάιος – Ιούνιος' },
    region: { en: 'Taygetos Foothills, Mystras', el: 'Πλαγιές Ταϋγέτου, Μυστράς' },
    elevationMeters: 550,
    nectarFlora: { en: 'Wild Mountain Sage (Salvia) & Rock Rose', el: 'Άγριο Φασκόμηλο, Λαδανιά & Αγριολούλουδα' },
    status: { en: 'Seasonal Extraction', el: 'Εποχιακή Εξαγωγή' },
    statusType: 'completed',
    fieldNote: {
      en: 'Hives move up the limestone slopes as valley heat rises. High natural enzyme and antioxidant accumulation begins.',
      el: 'Οι κυψέλες μεταφέρονται στις πλαγιές καθώς ανεβαίνει η θερμοκρασία στον κάμπο. Έναρξη υψηλής συσσώρευσης ενζύμων και αντιοξειδωτικών.',
    },
    flavorProfile: { en: 'Herbal, aromatic, light golden color with mild herbal finish', el: 'Βοτανικό, αρωματικό, ανοιχτόχρωμο με ήπιο βοτανικό τελείωμα' },
    moistureExpected: '15.6% – 15.9%',
    image: '/mani_landscape.png',
  },
  {
    id: 'thyme',
    seasonName: { en: 'Peak Summer Wild Thyme', el: 'Άγριο Θυμάρι Ακρωτηρίου Ταινάρου' },
    months: { en: 'June – July', el: 'Ιούνιος – Ιούλιος' },
    region: { en: 'Lagia & Cape Tenaro, Deep Mani', el: 'Λάγια & Ακρωτήριο Ταίναρο, Μέσα Μάνη' },
    elevationMeters: 620,
    nectarFlora: { en: '100% Wild Coastal Thyme (Thymus capitatus)', el: '100% Άγριο Παράκτιο Θυμάρι (Thymus capitatus)' },
    status: { en: 'Peak Summer Harvest', el: 'Κύρια Θερινή Σοδειά' },
    statusType: 'active',
    fieldNote: {
      en: 'The crown jewel of Greek honey. Relentless Aegean sun and coastal winds concentrate the thyme nectar, producing dense aromatic complexity.',
      el: 'Το στέμμα του ελληνικού μελιού. Ο ήλιος και οι άνεμοι του Αιγαίου συμπυκνώνουν το νέκταρ του θυμαριού στα βράχια της Μάνης, δημιουργώντας απαράμιλλη πυκνότητα.',
    },
    flavorProfile: { en: 'Intensely herbal, amber resinous body with lingering thyme finish', el: 'Έντονο κεχριμπαρένιο σώμα, ρητινώδη αρώματα και διαρκής επίγευση' },
    moistureExpected: '14.8% – 15.4%',
    image: '/mani_landscape.png',
  },
  {
    id: 'fir',
    seasonName: { en: 'High Alpine Fir Honeydew', el: 'Έλατο Μαινάλου (Βανίλια Ελάτης)' },
    months: { en: 'July – August', el: 'Ιούλιος – Αύγουστος' },
    region: { en: 'Mount Mainalo Biosphere, Arcadia', el: 'Ελατοδάση Μαινάλου, Αρκαδία' },
    elevationMeters: 1180,
    nectarFlora: { en: 'Abies cephalonica (Greek Black Fir Honeydew)', el: 'Ελληνική Κεφαλληνιακή Ελάτη (Μελιτώματα)' },
    status: { en: 'Limited Mountain Vintage', el: 'Περιορισμένη Ορεινή Εσοδεία' },
    statusType: 'active',
    fieldNote: {
      en: 'Petros moves the colonies deep into protected fir reserves above 1,100 meters. Cool alpine nights preserve ultra-rare honeydew.',
      el: 'Ο Πέτρος ανεβάζει τα μελίσσια στα προστατευόμενα ελατοδάση πάνω από τα 1.100 μέτρα. Δροσερές ορεινές νύχτες και μηδενικά φυτοφάρμακα.',
    },
    flavorProfile: { en: 'Toasted caramel, butterscotch, low natural sweetness, never crystallizes', el: 'Καραμέλα, ψητό πεύκο, χαμηλή γλυκύτητα, δεν κρυσταλλώνει ποτέ' },
    moistureExpected: '14.2% – 14.8%',
    image: '/mani_landscape.png',
  },
  {
    id: 'heather',
    seasonName: { en: 'Autumn Heather & Pine', el: 'Φθινοπωρινό Ρείκι & Πεύκο' },
    months: { en: 'September – October', el: 'Σεπτέμβριος – Οκτώβριος' },
    region: { en: 'Parnonas Slopes & Evia Conifers', el: 'Πλαγιές Πάρνωνα & Πευκοδάση' },
    elevationMeters: 680,
    nectarFlora: { en: 'Autumn Heather (Erica manipuliflora) & Pine', el: 'Φθινοπωρινό Ρείκι (Erica) & Πευκόμελο' },
    status: { en: 'Upcoming Autumn Station', el: 'Επερχόμενη Φθινοπωρινή Μεταφορά' },
    statusType: 'upcoming',
    fieldNote: {
      en: 'Dark autumn extraction that fortifies the bees with natural bio-flavonoids before winter. Generous frames always remain for the colony.',
      el: 'Η σκούρα φθινοπωρινή σοδειά που θωρακίζει τις μέλισσες με βιοφλαβονοειδή. Ο Πέτρος αφήνει άφθονο μέλι στις κυψέλες για τη διαχείμασή τους.',
    },
    flavorProfile: { en: 'Deep mineral warmth, malty caramel with earthy forest notes', el: 'Βαθιά μεταλλική γεύση, βύνη, καραμέλα και γήινα αρώματα' },
    moistureExpected: '15.5% – 16.2%',
    image: '/mani_landscape.png',
  },
];

export default function NomadicFloweringCalendar() {
  const { language } = useLanguage();
  const isEl = language === 'el';
  const [selectedStationId, setSelectedStationId] = useState<string>('thyme');

  const currentStation = STATIONS.find((s) => s.id === selectedStationId) || STATIONS[2];
  const altitudePercent = Math.min(100, Math.round((currentStation.elevationMeters / 1200) * 100));

  return (
    <section
      id="nomadic-calendar"
      className="py-20 sm:py-28 bg-[#140E08] border-y border-honey/25 text-[#FAF7F0]"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8 space-y-12">
        {/* Editorial Header */}
        <div className="max-w-3xl">
          <div className="w-10 h-[1px] bg-honey mb-5" />
          <div className="text-[10px] uppercase tracking-[0.28em] text-honey font-semibold mb-3">
            {isEl
              ? 'Ο Νομαδικός Άτλας Ανθοφορίας · 140m – 1.180m'
              : 'The Nomadic Apiary Atlas · 140m to 1,180m'}
          </div>
          <h2 className="font-display text-3xl sm:text-5xl font-light text-white leading-[1.08]">
            {isEl
              ? 'Ακολουθώντας τις Ανθοφορίες της Πελοποννήσου'
              : 'Following the Wild Blooms of the Peloponnese'}
          </h2>
          <p className="mt-4 text-sm sm:text-base text-white/65 leading-relaxed font-light max-w-2xl">
            {isEl
              ? 'Οι κυψέλες μας δεν μένουν ποτέ στάσιμες. Ο Πέτρος Οικονομάκος μετακινεί τα μελίσσια από τους πορτοκαλεώνες του Ευρώτα στα θυμάρια της Μάνης και τα έλατα του Μαινάλου στα 1.180 μέτρα.'
              : 'Our colonies never remain stationary. Petros Oikonomakos moves the hives across five microclimates—from coastal citrus valleys to wind-swept Mani thyme and 1,180m alpine fir canopies.'}
          </p>
        </div>

        {/* Architectural Selector + Split Dossier */}
        <div>
          {/* 5-Station Selector Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-5 border border-honey/25 divide-y sm:divide-y-0 sm:divide-x divide-honey/20 bg-[#18110A]">
            {STATIONS.map((station, index) => {
              const isSelected = station.id === selectedStationId;
              return (
                <button
                  key={station.id}
                  type="button"
                  onClick={() => setSelectedStationId(station.id)}
                  className={`relative text-left p-4 sm:p-5 transition-colors ${
                    isSelected
                      ? 'bg-[#1E150C] text-white'
                      : 'text-white/60 hover:bg-[#1A120A] hover:text-white'
                  }`}
                >
                  {isSelected && (
                    <div className="absolute top-0 left-0 right-0 h-1 bg-honey" />
                  )}

                  <div className="flex items-center justify-between text-[9px] uppercase tracking-[0.2em] text-honey font-semibold mb-1.5">
                    <span>
                      0{index + 1} · {station.months[language]}
                    </span>
                  </div>

                  <div className="font-display text-lg sm:text-xl text-white leading-snug line-clamp-2 mb-2">
                    {station.seasonName[language]}
                  </div>

                  <div className="text-[10px] uppercase tracking-[0.16em] text-white/45 flex items-center gap-1">
                    <MapPin size={10} className="text-honey/70 shrink-0" />
                    <span>{station.elevationMeters}m a.s.l.</span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Selected Station Split Dossier */}
          <div className="border border-t-0 border-honey/25 bg-[#120C07] grid grid-cols-1 lg:grid-cols-12">
            {/* Left Photo & Elevation Meter */}
            <div className="lg:col-span-5 relative min-h-[280px] sm:min-h-[340px] border-b lg:border-b-0 lg:border-r border-honey/20 overflow-hidden flex flex-col justify-between p-6 sm:p-8">
              <img
                src={currentStation.image}
                alt={currentStation.region[language]}
                loading="lazy"
                decoding="async"
                className="absolute inset-0 w-full h-full object-cover opacity-55"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#120C07] via-[#120C07]/45 to-[#120C07]/75" />

              <div className="relative z-10 flex items-center justify-between gap-2">
                <span className="px-3 py-1 border border-honey/45 bg-[#120C07]/85 text-[9px] uppercase tracking-[0.22em] text-honey font-semibold">
                  {currentStation.status[language]}
                </span>
              </div>

              <div className="relative z-10 space-y-4">
                <div>
                  <div className="text-[10px] uppercase tracking-[0.22em] text-honey font-semibold">
                    {currentStation.months[language]}
                  </div>
                  <h3 className="font-display text-2xl sm:text-3xl text-white mt-1 leading-tight">
                    {currentStation.region[language]}
                  </h3>
                </div>

                {/* Altitude Bar */}
                <div className="space-y-1.5 pt-2 border-t border-honey/20">
                  <div className="flex items-center justify-between text-[10px] uppercase tracking-[0.2em] text-white/65">
                    <span>{isEl ? 'Υψόμετρο Σταθμού' : 'Station Elevation'}</span>
                    <span className="text-honey font-semibold">
                      {currentStation.elevationMeters}m / 1,200m
                    </span>
                  </div>
                  <div className="w-full h-1 bg-white/10">
                    <div
                      className="h-full bg-honey transition-all duration-500"
                      style={{ width: `${altitudePercent}%` }}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Right 3 Horizontal Dossier Rows */}
            <div className="lg:col-span-7 divide-y divide-honey/15 flex flex-col justify-between">
              <div className="p-6 sm:p-8 space-y-2">
                <div className="text-[9px] uppercase tracking-[0.24em] text-honey font-semibold">
                  {isEl ? '01 · Βοτανική Προέλευση & Γεύση' : '01 · Botanical Source & Palate'}
                </div>
                <div className="font-display text-xl sm:text-2xl text-white">
                  {currentStation.nectarFlora[language]}
                </div>
                <p className="text-xs sm:text-sm text-white/65 font-light leading-relaxed">
                  {currentStation.flavorProfile[language]}
                </p>
              </div>

              <div className="p-6 sm:p-8 grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div className="space-y-1">
                  <div className="text-[9px] uppercase tracking-[0.24em] text-honey font-semibold">
                    {isEl ? '02 · Αναμενόμενη Υγρασία' : '02 · Expected Moisture'}
                  </div>
                  <div className="font-display text-2xl text-white">
                    {currentStation.moistureExpected}
                  </div>
                </div>
                <div className="space-y-1">
                  <div className="text-[9px] uppercase tracking-[0.24em] text-honey font-semibold">
                    {isEl ? 'Μέθοδος Εξαγωγής' : 'Extraction Protocol'}
                  </div>
                  <div className="text-sm text-white/85 pt-1">
                    {isEl ? 'Εν ψυχρώ (< 30°C) · Αφιλτράριστο' : 'Cold-Spun (< 30°C) · Unheated'}
                  </div>
                </div>
              </div>

              <div className="p-6 sm:p-8 bg-[#18110A] space-y-2">
                <div className="text-[9px] uppercase tracking-[0.24em] text-honey font-semibold">
                  {isEl ? '03 · Σημείωμα Μελισσοκόμου' : '03 · Master Beekeeper’s Field Dispatch'}
                </div>
                <p className="font-display italic text-lg sm:text-xl text-white/90 leading-relaxed">
                  “{currentStation.fieldNote[language]}”
                </p>
                <div className="text-[10px] uppercase tracking-[0.2em] text-white/45 pt-1">
                  Petros Oikonomakos · Laconia Station
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
