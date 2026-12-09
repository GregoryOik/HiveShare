import React, { useState } from 'react';
import {
  Plus,
  X,
  Scale,
  Camera,
  Thermometer,
  Package,
  FlaskConical,
  MapPin,
  ArrowRight,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../lib/useAuth';
import { useLanguage } from '../lib/useLanguage';
import SiteHeader from '../components/SiteHeader';
import NomadicFloweringCalendar from '../components/NomadicFloweringCalendar';
import HoneyConciergeModal from '../components/HoneyConciergeModal';
import Footer from '../components/Footer';

const HexagonGrid = () => {
  const hexRadius = 32;
  const hexWidth = Math.sqrt(3) * hexRadius; // ~55.42
  const hexHeight = 2 * hexRadius; // 64
  const xOffset = hexWidth + 4; // 4px gap
  const yOffset = hexHeight * 0.75 + 3; // 3px gap

  const rows = 35;
  const cols = 35;

  const hexes = [];
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const x = col * xOffset + (row % 2 === 1 ? xOffset / 2 : 0);
      const y = row * yOffset;
      hexes.push(
        <polygon
          key={`${row}-${col}`}
          points="27.71,0 55.42,16 55.42,48 27.71,64 0,48 0,16"
          transform={`translate(${x}, ${y})`}
          className="fill-honey/10 hover:fill-honey/50 stroke-honey/20 stroke-[0.5] transition-colors duration-1000 hover:duration-0 cursor-pointer"
        />
      );
    }
  }

  return (
    <svg className="absolute inset-0 w-full h-full opacity-40 z-[2]" xmlns="http://www.w3.org/2000/svg">
      {hexes}
    </svg>
  );
};

const Hero = ({ onOpenConcierge }: { onOpenConcierge: () => void }) => {
  const { language } = useLanguage();
  const isEl = language === 'el';

  return (
    <>
      <section className="grid grid-cols-1 lg:grid-cols-12 lg:min-h-[calc(100vh-7.25rem)] border-b border-[#2A1B0A]/12">
        {/* Left Column — Warm Ivory */}
        <div className="lg:col-span-6 bg-hive-bg px-5 sm:px-10 lg:px-14 xl:px-20 py-14 sm:py-20 flex flex-col justify-between">
          <div className="max-w-xl">
            <div className="w-12 h-[1px] bg-honey mb-6" />
            <div className="text-[10px] uppercase tracking-[0.28em] text-[#9E6000] font-semibold mb-5">
              {isEl ? 'Απευθείας από το Κτήμα · Λακωνία · Από το 1996' : 'Estate Direct · Laconia, Greece · Est. 1996'}
            </div>

            <h1 className="font-display text-4xl sm:text-5xl xl:text-[4.15rem] leading-[1.05] font-light text-[#1F140A]">
              {isEl ? (
                <>
                  Γίνετε Ανάδοχος <span className="italic text-honey">Πραγματικής Κυψέλης.</span>
                  <br className="hidden sm:inline" /> Λάβετε το Μέλι σας σε Κάθε Σοδειά.
                </>
              ) : (
                <>
                  Own a Share of <span className="italic text-honey">Real Beehives.</span>
                  <br className="hidden sm:inline" /> Receive Your Honey Every Harvest.
                </>
              )}
            </h1>

            <p className="mt-6 text-sm sm:text-base text-[#3A291C] leading-relaxed font-light max-w-md">
              {isEl
                ? 'Απευθείας από τα 30χρονα οικογενειακά μελισσοκομεία μας στη Μάνη. Υιοθετήστε τη δική σας επώνυμη κυψέλη, παρακολουθήστε την ζωντανά και παραλάβετε 100% αγνό, ανεπεξέργαστο μέλι στην πόρτα σας.'
                : 'Direct from our 30-year family apiaries in Mani, Laconia. Adopt your own named hive, monitor its vitality live, and receive 100% raw honey harvests shipped to your door.'}
            </p>

            {/* Mobile Colony Preview Card */}
            <div className="lg:hidden my-8 bg-white border border-[#2A1B0A]/15 p-5 space-y-4">
              <div className="flex items-center justify-between border-b border-[#2A1B0A]/10 pb-3 text-[10px] uppercase tracking-[0.2em]">
                <span className="font-semibold text-[#1F140A]">
                  {isEl ? 'Κυψέλη #247 · Λάγια, Μάνη' : 'Colony #247 · Lagia, Mani'}
                </span>
                <span className="text-honey font-semibold">
                  {isEl ? 'Άνθιση Θυμαριού' : 'Thyme Flow Active'}
                </span>
              </div>
              <div className="grid grid-cols-3 gap-3 text-center">
                <div>
                  <div className="text-[9px] uppercase tracking-wider text-[#7D623C]">{isEl ? 'Βάρος' : 'Weight'}</div>
                  <div className="font-display text-2xl text-honey mt-0.5">38.2 kg</div>
                </div>
                <div className="border-x border-[#2A1B0A]/12">
                  <div className="text-[9px] uppercase tracking-wider text-[#7D623C]">{isEl ? 'Θερμ.' : 'Temp'}</div>
                  <div className="font-display text-2xl text-[#1F140A] mt-0.5">34.5°C</div>
                </div>
                <div>
                  <div className="text-[9px] uppercase tracking-wider text-[#7D623C]">{isEl ? 'Ευρωστία' : 'Vitality'}</div>
                  <div className="font-display text-2xl text-[#1F140A] mt-0.5">{isEl ? 'Άριστη' : 'Optimal'}</div>
                </div>
              </div>
            </div>

            {/* Sharp Primary CTA Group */}
            <div className="mt-8 max-w-md space-y-3">
              <a
                href="#pricing"
                className="w-full py-4 px-6 bg-[#140E08] text-[#FAF7F0] hover:bg-honey hover:text-[#140E08] text-[11px] uppercase tracking-[0.22em] font-semibold transition-colors flex items-center justify-center gap-2.5"
              >
                <span>{isEl ? 'Υιοθεσία Κυψέλης — Από 140€/έτος' : 'Adopt Your Hive — From €140/yr'}</span>
                <ArrowRight size={14} />
              </a>

              <div className="grid grid-cols-2 gap-3">
                <Link
                  to="/buy-honey"
                  className="border border-[#2A1B0A]/30 bg-white hover:border-[#140E08] px-4 py-3.5 text-[10px] uppercase tracking-[0.18em] font-semibold text-[#1F140A] text-center transition-colors"
                >
                  {isEl ? 'Κάβα Μελιού' : 'Single-Batch Cellar'}
                </Link>
                <button
                  type="button"
                  onClick={onOpenConcierge}
                  className="border border-honey/45 bg-hive-panel hover:bg-honey hover:text-[#140E08] px-4 py-3.5 text-[10px] uppercase tracking-[0.18em] font-semibold text-[#1F140A] text-center transition-colors"
                >
                  {isEl ? 'Οδηγός Γεύσης' : 'Palate Sommelier'}
                </button>
              </div>
            </div>
          </div>

          {/* 3-Column Estate Metrics */}
          <div className="border-t border-[#2A1B0A]/15 pt-6 mt-12 grid grid-cols-3 gap-6 max-w-xl">
            <div>
              <div className="font-display text-3xl sm:text-4xl text-[#1F140A] font-light">600</div>
              <div className="text-[9px] uppercase tracking-[0.2em] text-[#7D623C] font-semibold mt-1">
                {isEl ? 'Ενεργές Κυψέλες' : 'Active Hives'}
              </div>
            </div>
            <div className="border-l border-[#2A1B0A]/15 pl-5">
              <div className="font-display text-3xl sm:text-4xl text-[#1F140A] font-light">6t</div>
              <div className="text-[9px] uppercase tracking-[0.2em] text-[#7D623C] font-semibold mt-1">
                {isEl ? 'Ετήσια Παραγωγή' : 'Annual Yield'}
              </div>
            </div>
            <div className="border-l border-[#2A1B0A]/15 pl-5">
              <div className="font-display text-3xl sm:text-4xl text-honey font-light">3</div>
              <div className="text-[9px] uppercase tracking-[0.2em] text-[#7D623C] font-semibold mt-1">
                {isEl ? 'Σοδειές / έτος' : 'Harvests / Yr'}
              </div>
            </div>
          </div>
        </div>

        {/* Right Column — Mani Landscape, Interactive Hexagon Grid & Docked Telemetry */}
        <div className="hidden lg:flex lg:col-span-6 bg-[#140E08] relative overflow-hidden items-center justify-center border-l border-honey/20">
          <div className="absolute inset-0 z-0">
            <img
              src="/mani_landscape.png"
              alt="Mani landscape with beehives"
              className="w-full h-full object-cover opacity-50 mix-blend-luminosity"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#140E08] via-[#140E08]/40 to-[#140E08]/75" />
          </div>

          {/* Interactive Honeycomb Hexagon Grid */}
          <HexagonGrid />

          <div className="absolute left-1/2 top-0 bottom-0 w-[1px] bg-gradient-to-b from-transparent via-honey/20 to-transparent pointer-events-none z-[3]" />

          {/* Top Provenance Plaque */}
          <div className="absolute top-10 left-10 border-l-2 border-honey pl-4 z-10 pointer-events-auto">
            <div className="text-[9px] uppercase tracking-[0.26em] text-honey font-semibold">
              {isEl ? 'Μελισσοκομείο 03' : 'Apiary Station 03'}
            </div>
            <div className="font-display text-2xl text-white mt-0.5">Lagia, Mani</div>
            <div className="text-[10px] uppercase tracking-[0.18em] text-white/60 mt-1">
              Elevation 620m · Laconia, Greece
            </div>
          </div>

          {/* Bottom-Docked Sharp Estate Telemetry Ledger */}
          <div className="absolute bottom-10 right-10 left-10 max-w-md ml-auto bg-[#140E08]/92 backdrop-blur-md border border-honey/35 p-6 z-10 pointer-events-auto">
            <div className="flex items-center justify-between pb-3 mb-4 border-b border-honey/20">
              <div className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 bg-honey" />
                <span className="text-[10px] uppercase tracking-[0.22em] font-semibold text-honey">
                  Colony #247 · Live Estate Telemetry
                </span>
              </div>
              <span className="text-[9px] uppercase tracking-wider text-white/50">Updated 4m ago</span>
            </div>

            <div className="grid grid-cols-3 gap-4 text-center">
              <div>
                <div className="text-[9px] uppercase tracking-[0.18em] text-white/50 mb-1">Net Weight</div>
                <div className="font-display italic text-2xl text-honey">
                  38.2 <span className="text-xs not-italic text-honey/65">kg</span>
                </div>
              </div>
              <div className="border-x border-honey/20">
                <div className="text-[9px] uppercase tracking-[0.18em] text-white/50 mb-1">Brood Temp</div>
                <div className="font-display text-2xl text-white">34.5°C</div>
              </div>
              <div>
                <div className="text-[9px] uppercase tracking-[0.18em] text-white/50 mb-1">Vitality</div>
                <div className="font-display text-2xl text-white">Optimal</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Standards Strip */}
      <div className="bg-[#F2ECE0] border-b border-[#2A1B0A]/12">
        <div className="max-w-7xl mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[#2A1B0A]/12">
          {[
            isEl ? 'Εξαγωγή Εν Ψυχρώ Κάτω από 30°C' : 'Cold-Spun Below 30°C',
            isEl ? 'Εργαστηριακή Πιστοποίηση Eurofins' : 'Eurofins Lab Certified',
            isEl ? 'Μονής Προέλευσης Χωρίς Αναμίξεις' : 'Single-Apiary Unblended',
            isEl ? 'Δωρεάν Αποστολή σε Όλη την Ε.Ε.' : 'Complimentary EU Dispatch',
          ].map((pillar) => (
            <div
              key={pillar}
              className="px-6 py-4 text-[10px] uppercase tracking-[0.22em] font-semibold text-[#3A291C] text-center lg:text-left"
            >
              {pillar}
            </div>
          ))}
        </div>
      </div>
    </>
  );
};

const HowItWorks = () => {
  const { language } = useLanguage();
  const isEl = language === 'el';

  const steps = isEl
    ? [
        {
          roman: 'I',
          title: 'Επιλέξτε την Κυψέλη σας',
          desc: 'Κατοχυρώστε την αριθμημένη κυψέλη σας στα μελισσοκομεία της Λακωνίας. Τρεις ανάδοχοι μοιράζονται μία κυψέλη για βιώσιμη φροντίδα.',
        },
        {
          roman: 'II',
          title: 'Συνδεθείτε με τη Μάνη',
          desc: 'Αποκτήστε πρόσβαση στο Ημερολόγιο Κυψέλης. Παρακολουθήστε το βάρος, τη θερμοκρασία και τις εποχιακές ενημερώσεις από τα βουνά.',
        },
        {
          roman: 'III',
          title: 'Φυσική Ωρίμανση',
          desc: 'Καθώς αλλάζουν οι εποχές, ο Πέτρος τρυγά το μέλι αποκλειστικά από τη δική σας αποικία. Χωρίς θέρμανση, 100% αγνό.',
        },
        {
          roman: 'IV',
          title: 'Απευθείας Παραλαβή',
          desc: 'Παραλαμβάνετε τρεις εποχιακές σοδειές τον χρόνο στην πόρτα σας. Αυθεντική ελληνική μελισσοκομία από τη Μάνη.',
        },
      ]
    : [
        {
          roman: 'I',
          title: 'Choose Your Hive',
          desc: 'Secure your numbered colony in our Laconian apiaries. Three guardians share one physical hive to ensure gentle, sustainable beekeeping.',
        },
        {
          roman: 'II',
          title: 'Connect to Mani',
          desc: 'Access your apiary journal. Follow your colony’s progress through real-time weight, temperature, and seasonal dispatches from the mountains.',
        },
        {
          roman: 'III',
          title: 'Natural Maturation',
          desc: 'As the seasons turn, Petros extracts honey exclusively from your colony at peak capping. No blending, no heating, raw hive-to-jar purity.',
        },
        {
          roman: 'IV',
          title: 'Direct Harvest',
          desc: 'Receive three seasonal harvests automatically. From the limestone cliffs of Mani to your table anywhere in Europe.',
        },
      ];

  return (
    <section id="how-it-works" className="py-20 sm:py-28 px-5 sm:px-8 max-w-7xl mx-auto">
      <div className="max-w-2xl mb-14">
        <div className="w-10 h-[1px] bg-honey mb-5" />
        <div className="text-[10px] uppercase tracking-[0.28em] text-[#9E6000] font-semibold mb-3">
          {isEl ? '01 · Το Μοντέλο Αναδοχής' : '01 · The Guardianship Model'}
        </div>
        <h2 className="font-display text-3xl sm:text-5xl font-light text-[#1F140A] leading-[1.08]">
          {isEl ? 'Από τα άνθη του βουνού στο τραπέζι σας.' : 'From mountain bloom to your kitchen table.'}
        </h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 border border-[#2A1B0A]/15 bg-white divide-y md:divide-y-0 md:divide-x divide-[#2A1B0A]/12">
        {steps.map((step, i) => (
          <div
            key={i}
            className="group p-7 sm:p-8 flex flex-col justify-between min-h-[250px] md:min-h-[310px] hover:bg-hive-panel/50 transition-colors"
          >
            <div className="font-display text-4xl sm:text-5xl text-honey/55 group-hover:text-honey transition-colors font-light">
              {step.roman}
            </div>
            <div className="pt-8">
              <div className="w-8 h-[1px] bg-honey mb-5 group-hover:w-full transition-all duration-500" />
              <h3 className="font-display text-2xl text-[#1F140A] mb-2.5 leading-snug">{step.title}</h3>
              <p className="text-sm text-[#3A291C] leading-relaxed font-light">{step.desc}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};

const WhatYouGet = () => {
  const { language } = useLanguage();
  const isEl = language === 'el';

  const features = isEl
    ? [
        { icon: Scale, title: 'Ζωντανή παρακολούθηση βάρους', desc: 'Δείτε σε πραγματικό χρόνο τη συσσώρευση μελιού στην κυψέλη σας.' },
        { icon: Camera, title: 'Φωτογραφίες μελισσοκομείου', desc: 'Οπτικό ημερολόγιο της αποικίας με ενημερώσεις από τον Πέτρο.' },
        { icon: Thermometer, title: 'Δείκτες ευρωστίας σμήνους', desc: 'Παρακολούθηση εσωτερικής θερμοκρασίας και υγρασίας όλο το έτος.' },
        { icon: Package, title: 'Άμεση & εποχιακή αποστολή', desc: 'Βάζο υποδοχής εντός 2 εβδομάδων και τρεις ετήσιες παραδόσεις.' },
        { icon: FlaskConical, title: 'Εργαστηριακή πιστοποίηση', desc: 'Ανάλυση Eurofins για 100% αγνότητα και μηδενικά κατάλοιπα.' },
        { icon: MapPin, title: 'Απευθείας από τον μελισσοκόμο', desc: 'Χωρίς μεσάζοντες και αναμίξεις — απευθείας από τη Λακωνία.' },
      ]
    : [
        { icon: Scale, title: 'Live weight tracking', desc: 'Follow daily nectar accumulation inside your colony in real time.' },
        { icon: Camera, title: 'Apiary field dispatches', desc: 'Visual records of your bees updated directly by the beekeeper.' },
        { icon: Thermometer, title: 'Colony health telemetry', desc: 'Monitor internal brood temperature and humidity throughout the seasons.' },
        { icon: Package, title: 'Immediate & seasonal delivery', desc: 'A welcome jar within 2 weeks, followed by Spring, Summer, and Autumn harvests.' },
        { icon: FlaskConical, title: 'Lab-certified purity', desc: 'Every batch is tested for botanical authenticity and zero residues.' },
        { icon: MapPin, title: 'Direct from the beekeeper', desc: 'No middlemen, no blending. Straight from Petros Oikonomakos to your table.' },
      ];

  return (
    <section id="features" className="pb-20 sm:pb-28 px-5 sm:px-8 max-w-7xl mx-auto">
      <div className="grid grid-cols-1 md:grid-cols-3 border border-[#2A1B0A]/15 bg-white">
        {features.map((f, i) => {
          const Icon = f.icon;
          return (
            <div
              key={i}
              className="p-7 sm:p-9 border-b border-[#2A1B0A]/12 md:border-r md:[&:nth-child(3n)]:border-r-0 md:[&:nth-child(n+4)]:border-b-0 last:border-b-0 hover:bg-hive-panel/45 transition-colors space-y-4"
            >
              <Icon size={20} strokeWidth={1.35} className="text-honey" />
              <h3 className="font-display text-2xl text-[#1F140A]">{f.title}</h3>
              <p className="text-sm text-[#3A291C] leading-relaxed font-light">{f.desc}</p>
            </div>
          );
        })}
      </div>
    </section>
  );
};

const DashboardPreview = () => {
  const { language } = useLanguage();
  const isEl = language === 'el';

  return (
    <section className="py-20 sm:py-28 px-5 sm:px-8 max-w-7xl mx-auto border-t border-[#2A1B0A]/12 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
      <div className="lg:col-span-5 space-y-6">
        <div>
          <div className="w-10 h-[1px] bg-honey mb-5" />
          <div className="text-[10px] uppercase tracking-[0.28em] text-[#9E6000] font-semibold mb-3">
            {isEl ? 'Ζωντανό Ημερολόγιο Αναδόχου' : 'Live Apiary Journal'}
          </div>
          <h2 className="font-display text-3xl sm:text-5xl font-light text-[#1F140A] leading-[1.08]">
            {isEl ? 'Δείτε πώς παράγεται το μέλι σας.' : 'Watch your honey being made.'}
          </h2>
        </div>

        <ul className="space-y-4 text-sm text-[#3A291C] font-light border-t border-[#2A1B0A]/12 pt-6">
          <li className="flex gap-3">
            <span className="text-honey font-semibold">—</span>
            <span>
              {isEl
                ? 'Ζωντανές μετρήσεις βάρους δείχνουν πότε ξεκινά η νεκταροέκκριση.'
                : 'Real-time scale telemetry shows precisely when each mountain bloom begins.'}
            </span>
          </li>
          <li className="flex gap-3">
            <span className="text-honey font-semibold">—</span>
            <span>
              {isEl
                ? 'Αισθητήρες μικροκλίματος επιβεβαιώνουν την ιδανική θερμοκρασία γόνου.'
                : 'Internal climate sensors verify healthy brood thermoregulation across the season.'}
            </span>
          </li>
          <li className="flex gap-3">
            <span className="text-honey font-semibold">—</span>
            <span>
              {isEl
                ? 'Πρόβλεψη ημερομηνίας τρύγου και ιχνηλασιμότητα παρτίδας.'
                : 'Harvest forecasts keep you informed ahead of every seasonal dispatch.'}
            </span>
          </li>
        </ul>
      </div>

      {/* Flat Architectural Telemetry Preview */}
      <div className="lg:col-span-7">
        <div className="bg-white border border-[#2A1B0A]/20 shadow-sm">
          <div className="bg-[#140E08] text-white px-6 py-4 flex items-center justify-between border-b border-honey/25">
            <div className="text-xs uppercase tracking-[0.2em] font-semibold">
              {isEl ? 'Κυψέλη #247 — Λάγια, Μάνη' : 'Hive #247 — Lagia, Mani'}
            </div>
            <div className="flex items-center gap-2 text-[10px] uppercase tracking-[0.2em] text-honey font-semibold">
              <span className="w-1.5 h-1.5 bg-honey" />
              <span>{isEl ? 'Ενεργή Τηλεμετρία' : 'Live Station'}</span>
            </div>
          </div>

          <div className="p-6 sm:p-8 space-y-6">
            <div className="grid grid-cols-3 border border-[#2A1B0A]/12 divide-x divide-[#2A1B0A]/12">
              <div className="p-4 sm:p-5">
                <div className="text-[9px] uppercase tracking-[0.2em] text-[#7D623C] font-semibold">
                  {isEl ? 'Βάρος' : 'Weight'}
                </div>
                <div className="font-display text-2xl sm:text-3xl text-honey mt-1">38.2 kg</div>
              </div>
              <div className="p-4 sm:p-5">
                <div className="text-[9px] uppercase tracking-[0.2em] text-[#7D623C] font-semibold">
                  {isEl ? 'Θερμ.' : 'Temp'}
                </div>
                <div className="font-display text-2xl sm:text-3xl text-[#1F140A] mt-1">34.5°C</div>
              </div>
              <div className="p-4 sm:p-5">
                <div className="text-[9px] uppercase tracking-[0.2em] text-[#7D623C] font-semibold">
                  {isEl ? 'Δραστηριότητα' : 'Activity'}
                </div>
                <div className="font-display text-2xl sm:text-3xl text-[#1F140A] mt-1">
                  {isEl ? 'Υψηλή' : 'High'}
                </div>
              </div>
            </div>

            {/* Minimal Architectural 7-Day Bar Chart */}
            <div className="border border-[#2A1B0A]/12 bg-hive-bg p-5">
              <div className="flex items-center justify-between text-[9px] uppercase tracking-[0.22em] text-[#7D623C] font-semibold mb-4">
                <span>{isEl ? 'Εβδομαδιαία Τάση Βάρους' : '7-Day Hive Weight Trend'}</span>
                <span className="text-honey">+1.8 kg</span>
              </div>
              <div className="h-32 flex items-end gap-2 border-b border-[#2A1B0A]/15 pb-0">
                {[42, 54, 48, 63, 76, 88, 100].map((h, i) => (
                  <div
                    key={i}
                    className={`flex-1 bg-honey transition-all duration-700 ${i === 6 ? 'opacity-100' : 'opacity-35'}`}
                    style={{ height: `${h}%` }}
                  />
                ))}
              </div>
            </div>

            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 pt-2 border-t border-[#2A1B0A]/10 text-xs">
              <span className="text-[#3A291C]">
                {isEl ? 'Εκτιμώμενος τρύγος: 14 Ιουλίου 2026' : 'Next harvest est. 14 Jul 2026'}
              </span>
              <span className="px-2.5 py-1 bg-hive-panel border border-honey/35 text-[9px] uppercase tracking-[0.2em] text-[#9E6000] font-semibold">
                {isEl ? 'Άνθιση θυμαριού ενεργή' : 'Thyme flow active'}
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

const HARVESTS = [
  {
    num: '01',
    color: '#D9A438',
    en: {
      name: 'Wildflower & Vanilla',
      season: 'Feb–Mar',
      location: 'Sparta, Laconia',
      botanical: 'Spring Flora',
      yield: '800g / jar',
    },
    el: {
      name: 'Αγριολούλουδα & Βανίλια',
      season: 'Φεβ–Μάρ',
      location: 'Σπάρτη, Λακωνία',
      botanical: 'Ανοιξιάτικη Χλωρίδα',
      yield: '800g / βάζο',
    },
  },
  {
    num: '02',
    color: '#C8860A',
    en: {
      name: 'Thyme & Sage',
      season: 'Jun–Jul',
      location: 'Lagia, Mani',
      botanical: 'Wild Thyme',
      yield: '800g / jar',
    },
    el: {
      name: 'Θυμάρι & Φασκόμηλο',
      season: 'Ιούν–Ιούλ',
      location: 'Λάγια, Μάνη',
      botanical: 'Άγριο Θυμάρι',
      yield: '800g / βάζο',
    },
  },
  {
    num: '03',
    color: '#7A4B1E',
    en: {
      name: 'Fir Honey (Mainalo)',
      season: 'Jul–Aug',
      location: 'Karyes, Arcadia',
      botanical: 'Abies Fir',
      yield: '1.2kg / jar',
    },
    el: {
      name: 'Ελατόμελο (Μαίναλο)',
      season: 'Ιούλ–Αύγ',
      location: 'Καρυές, Αρκαδία',
      botanical: 'Ελατοδάσος',
      yield: '1.2kg / βάζο',
    },
  },
  {
    num: '04',
    color: '#5B3614',
    en: {
      name: 'Pine Honey',
      season: 'Aug–Oct',
      location: 'Evia Island',
      botanical: 'Pine Forest',
      yield: '1.2kg / jar',
    },
    el: {
      name: 'Πευκόμελο',
      season: 'Αύγ–Οκτ',
      location: 'Εύβοια',
      botanical: 'Πευκοδάσος',
      yield: '1.2kg / βάζο',
    },
  },
];

const Origins = () => {
  const { language } = useLanguage();
  const isEl = language === 'el';

  return (
    <section id="origins" className="py-20 sm:py-28 bg-hive-bg border-t border-[#2A1B0A]/12">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14">
          <div className="max-w-2xl">
            <div className="w-10 h-[1px] bg-honey mb-5" />
            <div className="text-[10px] uppercase tracking-[0.28em] text-[#9E6000] font-semibold mb-3">
              {isEl ? '02 · Ο Νομαδικός Κύκλος' : '02 · Seasonal Terroirs'}
            </div>
            <h2 className="font-display text-3xl sm:text-5xl font-light text-[#1F140A] leading-[1.08]">
              {isEl ? 'Τέσσερις Εποχιακές Σοδειές' : 'Four Seasonal Signature Harvests'}
            </h2>
          </div>

          <Link
            to="/buy-honey"
            className="text-[11px] uppercase tracking-[0.2em] font-semibold text-[#1F140A] hover:text-honey border-b border-[#2A1B0A]/30 hover:border-honey pb-1 inline-flex items-center gap-2 shrink-0 transition-colors"
          >
            <span>{isEl ? 'Εξερεύνηση Κάβας Μελιού' : 'Explore Single-Batch Cellar'}</span>
            <ArrowRight size={13} />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border border-[#2A1B0A]/15 bg-white divide-y sm:divide-y-0 sm:divide-x divide-[#2A1B0A]/12">
          {HARVESTS.map((h) => {
            const c = isEl ? h.el : h.en;
            return (
              <div key={h.num} className="flex flex-col justify-between hover:bg-hive-panel/45 transition-colors">
                <div className="h-1.5 w-full" style={{ backgroundColor: h.color }} />
                <div className="p-7 flex-1 flex flex-col justify-between space-y-8">
                  <div className="flex items-start justify-between">
                    <span className="font-display text-3xl text-honey font-light">{h.num}</span>
                    <span className="text-[10px] uppercase tracking-[0.2em] text-[#7D623C] font-semibold">
                      {c.season}
                    </span>
                  </div>

                  <div>
                    <h3 className="font-display text-2xl text-[#1F140A]">{c.name}</h3>
                    <div className="text-[10px] uppercase tracking-[0.2em] text-[#9E6000] font-semibold mt-1.5 flex items-center gap-1.5">
                      <MapPin size={11} />
                      <span>{c.location}</span>
                    </div>
                  </div>

                  <div className="space-y-2.5 pt-5 border-t border-[#2A1B0A]/10 text-[10px] uppercase tracking-[0.18em]">
                    <div className="flex justify-between gap-2">
                      <span className="text-[#7D623C]">{isEl ? 'Χλωρίδα' : 'Botanical'}</span>
                      <span className="text-[#1F140A] font-semibold">{c.botanical}</span>
                    </div>
                    <div className="flex justify-between gap-2">
                      <span className="text-[#7D623C]">{isEl ? 'Σοδειά' : 'Allocation'}</span>
                      <span className="text-honey font-semibold">{c.yield}</span>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

const BeekeeperAndQuality = () => {
  const { language } = useLanguage();
  const isEl = language === 'el';

  return (
    <section className="py-20 sm:py-28 bg-hive-panel border-t border-[#2A1B0A]/12">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 space-y-20">
        {/* Master Beekeeper Statement */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-center">
          <div className="lg:col-span-5">
            <img
              src="/beekeeper.png"
              alt="Petros Oikonomakos working the hives in Laconia"
              loading="lazy"
              decoding="async"
              className="w-full aspect-[4/5] object-cover border border-[#2A1B0A]/15"
            />
          </div>

          <div className="lg:col-span-7 space-y-6">
            <div className="w-10 h-[1px] bg-honey" />
            <div className="text-[10px] uppercase tracking-[0.28em] text-[#9E6000] font-semibold">
              {isEl ? 'Αρχιμελισσοκόμος · 30+ Χρόνια Εμπειρίας' : 'Master Beekeeper · 30+ Years Experience'}
            </div>
            <blockquote className="font-display text-2xl sm:text-4xl leading-[1.3] font-light text-[#1F140A]">
              {isEl
                ? '«Εδώ και τριάντα χρόνια, οι κυψέλες μας ακολουθούν τις ανθοφορίες της Λακωνίας—από το άγριο θυμάρι της Μάνης μέχρι τα έλατα του Μαινάλου. Συλλέγουμε μόνο σε πλήρη φυσική ωρίμανση, αγνό και αφιλτράριστο.»'
                : '“For over thirty years, our colonies have followed the flowering seasons across Laconia—from the wild coastal thyme of Mani to the high fir forests of Mount Mainalo. We harvest only at natural maturity, raw and unfiltered.”'}
            </blockquote>
            <div className="pt-4 border-t border-[#2A1B0A]/15 text-xs uppercase tracking-[0.22em] text-[#3A291C] font-semibold">
              Petros Oikonomakos · Sparta &amp; Mani, Laconia
            </div>
          </div>
        </div>

        {/* Harvest Integrity & EU Compliance */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-center pt-12 border-t border-[#2A1B0A]/15">
          <div className="lg:col-span-6 lg:order-2">
            <img
              src="/4jars.jpg"
              alt="Four seasonal harvests of Greek honey"
              loading="lazy"
              decoding="async"
              className="w-full aspect-[16/10] object-cover border border-[#2A1B0A]/15"
            />
          </div>

          <div className="lg:col-span-6 lg:order-1 space-y-5">
            <div className="text-[10px] uppercase tracking-[0.28em] text-[#9E6000] font-semibold">
              {isEl ? 'Ποιότητα & Ιχνηλασιμότητα' : 'Quality & EU Compliance'}
            </div>
            <h3 className="font-display text-3xl sm:text-4xl font-light text-[#1F140A]">
              {isEl ? 'Σχετικά με το Μέλι μας' : 'Unheated. Unblended. Documented.'}
            </h3>
            <p className="text-sm text-[#3A291C] leading-relaxed font-light">
              {isEl
                ? 'Κάθε βάζο παράγεται αποκλειστικά από τον Πέτρο Οικονομάκο. Οι κυψέλες μας μετακινούνται στα πιο καθαρά ελληνικά βουνά χωρίς σιρόπια και χωρίς παστερίωση.'
                : 'Commercial honeys are routinely blended and flash-heated. Every Oikonomakos jar stays strictly cold-extracted below hive temperature and carries full batch traceability.'}
            </p>
            <ul className="space-y-3 text-sm text-[#1F140A]/85 pt-2 border-t border-[#2A1B0A]/12">
              <li className="flex gap-3">
                <span className="text-honey font-semibold">—</span>
                <span>
                  {isEl
                    ? '100% αγνό & απαστερίωτο · μηδενικές προσμίξεις.'
                    : '100% raw & unpasteurized · never blended with imported honeys.'}
                </span>
              </li>
              <li className="flex gap-3">
                <span className="text-honey font-semibold">—</span>
                <span>
                  {isEl
                    ? 'Πλήρης συμμόρφωση με την Οδηγία ΕΕ 2024/1438 και αριθμός παρτίδας LOT.'
                    : 'Full Directive (EU) 2024/1438 labeling with verifiable LOT provenance.'}
                </span>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
};

const Pricing = ({ setSelectedPlanForSignup }: { setSelectedPlanForSignup: (plan: { id: string; name: string }) => void }) => {
  const { language } = useLanguage();
  const isEl = language === 'el';

  return (
    <section id="pricing" className="py-20 sm:py-28 px-5 sm:px-8 max-w-7xl mx-auto">
      <div className="max-w-2xl mb-14">
        <div className="w-10 h-[1px] bg-honey mb-5" />
        <div className="text-[10px] uppercase tracking-[0.28em] text-[#9E6000] font-semibold mb-3">
          {isEl ? '03 · Επίπεδα Αναδοχής Κυψέλης' : '03 · Guardianship Allocations'}
        </div>
        <h2 className="font-display text-3xl sm:text-5xl font-light text-[#1F140A] leading-[1.08]">
          {isEl ? 'Επιλέξτε την Ετήσια Συμμετοχή σας' : 'Choose Your Annual Colony Allocation'}
        </h2>
      </div>

      {/* 3-Column Architectural Ledger */}
      <div className="grid grid-cols-1 md:grid-cols-3 border border-[#2A1B0A]/15">
        {/* Starter */}
        <div className="bg-white p-7 sm:p-10 flex flex-col justify-between border-b md:border-b-0 md:border-r border-[#2A1B0A]/15">
          <div>
            <div className="text-[10px] uppercase tracking-[0.22em] text-[#7D623C] font-semibold mb-5">
              {isEl ? 'Βασική Αναδοχή' : 'Starter Guardianship'}
            </div>
            <div className="flex items-baseline gap-2 mb-1">
              <span className="font-display text-5xl text-[#1F140A] font-light">€140</span>
              <span className="text-xs uppercase tracking-widest text-[#7D623C]">
                {isEl ? '/έτος' : '/year'}
              </span>
            </div>
            <div className="text-[10px] uppercase tracking-[0.18em] text-[#9E6000] font-semibold mb-8">
              {isEl ? '2,5 kg Αγνό Μέλι · Δωρεάν Αποστολή Ε.Ε.' : '2.5 kg Raw Honey · Free EU Shipping'}
            </div>

            <ul className="space-y-3.5 text-sm text-[#3A291C] mb-10 font-light">
              <li className="flex gap-2.5"><span className="text-honey">—</span> {isEl ? 'Βάζο καλωσορίσματος (250g) εντός 2 εβδομάδων' : 'Welcome jar (250g) shipped within 2 weeks'}</li>
              <li className="flex gap-2.5"><span className="text-honey">—</span> {isEl ? 'Ημερολόγιο Κυψέλης με ζωντανή τηλεμετρία' : 'Apiary Journal access with live telemetry'}</li>
              <li className="flex gap-2.5"><span className="text-honey">—</span> {isEl ? '3 εποχιακές σοδειές (2,5kg σύνολο — 56€/kg)' : '3 seasonal harvests (2.5kg total — €56/kg)'}</li>
              <li className="flex gap-2.5"><span className="text-honey">—</span> {isEl ? 'Πιστοποιητικό αυθεντικότητας Eurofins' : 'Eurofins lab certificate of authenticity'}</li>
            </ul>
          </div>

          <button
            type="button"
            onClick={() => setSelectedPlanForSignup({ id: 'starter', name: isEl ? 'Βασική Αναδοχή' : 'Starter Guardianship' })}
            className="w-full border border-[#2A1B0A]/35 py-3.5 text-[11px] uppercase tracking-[0.2em] font-semibold text-[#1F140A] hover:bg-[#140E08] hover:text-honey transition-colors"
          >
            {isEl ? 'Επιλογή Starter' : 'Select Starter'}
          </button>
        </div>

        {/* Premium Patron — Deep Espresso Anchor */}
        <div className="bg-[#140E08] text-[#FAF7F0] p-7 sm:p-10 flex flex-col justify-between border-b md:border-b-0 md:border-r border-honey/25">
          <div>
            <div className="text-[10px] uppercase tracking-[0.24em] text-honey font-semibold mb-5">
              {isEl ? 'Επίτιμος Προστάτης · Επώνυμη Κυψέλη' : 'Premium Patron · Named Colony'}
            </div>
            <div className="flex items-baseline gap-2 mb-1">
              <span className="font-display text-5xl sm:text-6xl text-honey font-light">€340</span>
              <span className="text-xs uppercase tracking-widest text-white/55">
                {isEl ? '/έτος' : '/year'}
              </span>
            </div>
            <div className="text-[10px] uppercase tracking-[0.18em] text-white/65 font-semibold mb-8">
              {isEl ? '5,0 kg Αγνό Μέλι · 3 Εποχιακές Αποστολές' : '5.0 kg Raw Honey · 3 Seasonal Deliveries'}
            </div>

            <ul className="space-y-3.5 text-sm text-white/85 mb-10 font-light">
              <li className="flex gap-2.5"><span className="text-honey">—</span> {isEl ? 'Πήλινο δοχείο υποδοχής (1kg) άμεσα' : 'Welcome crock (1kg) shipped immediately'}</li>
              <li className="flex gap-2.5"><span className="text-honey">—</span> {isEl ? 'Ημερολόγιο Κυψέλης & ζωντανά δεδομένα αισθητήρων' : 'Apiary Journal access with live sensor telemetry'}</li>
              <li className="flex gap-2.5"><span className="text-honey">—</span> {isEl ? '3 εποχιακές παραδόσεις (5kg σύνολο — 68€/kg)' : '3 seasonal harvests (5kg total — €68/kg)'}</li>
              <li className="flex gap-2.5"><span className="text-honey">—</span> {isEl ? 'Το όνομά σας τυπωμένο σε κάθε βάζο' : 'Your name printed on every jar label'}</li>
              <li className="flex gap-2.5"><span className="text-honey">—</span> {isEl ? 'Πιστοποιητικό αναδοχής & επιστολή από τον Πέτρο' : 'Framable certificate & wax-sealed letter from Petros'}</li>
              <li className="flex gap-2.5"><span className="text-honey">—</span> {isEl ? 'Πρόσκληση επίσκεψης στο μελισσοκομείο στη Μάνη' : "Open invitation to visit Petros' Mani apiary"}</li>
            </ul>
          </div>

          <button
            type="button"
            onClick={() => setSelectedPlanForSignup({ id: 'premium', name: isEl ? 'Επίτιμος Προστάτης' : 'Premium Patron' })}
            className="w-full bg-honey text-[#140E08] py-4 text-[11px] uppercase tracking-[0.2em] font-semibold hover:bg-white transition-colors"
          >
            {isEl ? 'Επιλογή Premium' : 'Select Premium'}
          </button>
        </div>

        {/* Corporate Apiary */}
        <div className="bg-hive-panel p-7 sm:p-10 flex flex-col justify-between">
          <div>
            <div className="text-[10px] uppercase tracking-[0.22em] text-[#7D623C] font-semibold mb-5">
              {isEl ? 'Εταιρική Αναδοχή' : 'Corporate Apiary'}
            </div>
            <div className="flex items-baseline gap-2 mb-1">
              <span className="font-display text-5xl text-[#1F140A] font-light">€2,900</span>
              <span className="text-xs uppercase tracking-widest text-[#7D623C]">
                {isEl ? '/έτος' : '/year'}
              </span>
            </div>
            <div className="text-[10px] uppercase tracking-[0.18em] text-[#9E6000] font-semibold mb-8">
              {isEl ? '15 Αποκλειστικές Κυψέλες · Εταιρικό Seal' : '15 Dedicated Hives · Custom Seal'}
            </div>

            <ul className="space-y-3.5 text-sm text-[#3A291C] mb-10 font-light">
              <li className="flex gap-2.5"><span className="text-honey">—</span> {isEl ? 'Σύμπλεγμα 15 αποκλειστικών κυψελών' : 'Block of 15 dedicated hives'}</li>
              <li className="flex gap-2.5"><span className="text-honey">—</span> {isEl ? 'Εταιρικό portal & τηλεμετρία' : 'Custom branded apiary journal & telemetry'}</li>
              <li className="flex gap-2.5"><span className="text-honey">—</span> {isEl ? 'Ειδικές ετικέτες με το λογότυπο της εταιρείας' : 'Custom branded jars with corporate seal'}</li>
              <li className="flex gap-2.5"><span className="text-honey">—</span> {isEl ? 'Αποστολές εταιρικών δώρων στην Ε.Ε.' : 'Executive client gifting fulfillment'}</li>
            </ul>
          </div>

          <button
            type="button"
            onClick={() => document.getElementById('join')?.scrollIntoView({ behavior: 'smooth' })}
            className="w-full border border-[#2A1B0A]/35 py-3.5 text-[11px] uppercase tracking-[0.2em] font-semibold text-[#1F140A] hover:bg-[#140E08] hover:text-honey transition-colors"
          >
            {isEl ? 'Επικοινωνία' : 'Inquire Directly'}
          </button>
        </div>
      </div>

      {/* Estate Add-on & Wholesale Bridge */}
      <div className="mt-8 grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="border border-[#2A1B0A]/15 bg-white p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="text-[9px] uppercase tracking-[0.24em] text-[#9E6000] font-semibold">
              {isEl ? 'Ετήσια Επιλογή Κτήματος' : 'Estate Harvest Add-On'}
            </div>
            <h3 className="font-display text-2xl text-[#1F140A]">
              {isEl ? 'Ελαιόλαδο Λακωνίας · 500ml' : 'Laconian Olive Oil · 500ml'}
            </h3>
            <p className="text-xs text-[#3A291C] font-light">
              {isEl ? 'Μονοποικιλιακό, ψυχρής έκθλιψης, φθινοπωρινή αποστολή' : 'Single-estate cold-pressed, added to your autumn shipment'}
            </p>
          </div>
          <div className="font-display text-3xl text-honey shrink-0">€18</div>
        </div>

        <div className="bg-[#140E08] text-[#FAF7F0] border border-honey/30 p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
          <div className="space-y-1">
            <div className="text-[9px] uppercase tracking-[0.24em] text-honey font-semibold">
              {isEl ? 'Χονδρική & Εξαγωγές ΕΕ' : 'Trade, HoReCa & EU Export'}
            </div>
            <h3 className="font-display text-2xl text-white">
              {isEl ? 'Πύλη B2B — wholesale.oikonomakos.gr' : 'Wholesale Cases, Private Label & Bulk Drums'}
            </h3>
            <p className="text-xs text-white/65 font-light">
              {isEl
                ? 'Βάζα λιανικής, δοχεία εστίασης, βαρέλια 290kg & VIES 0% ΦΠΑ.'
                : 'ISO lot COA, EXW/DAP freight to NL & EU, 0% VIES VAT invoicing.'}
            </p>
          </div>
          <Link
            to="/wholesale"
            className="px-5 py-3 bg-honey text-[#140E08] hover:bg-white text-[10px] uppercase tracking-[0.2em] font-semibold transition-colors shrink-0 inline-flex items-center gap-2"
          >
            <span>{isEl ? 'Πύλη B2B' : 'Wholesale Portal'}</span>
            <ArrowRight size={13} />
          </Link>
        </div>
      </div>
    </section>
  );
};

const EstateInquiryAndFAQ = () => {
  const { language } = useLanguage();
  const isEl = language === 'el';
  const [submitted, setSubmitted] = useState(false);
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const faqs = isEl
    ? [
        {
          q: 'Είναι η κυψέλη πραγματικά δική μου;',
          a: 'Μισθώνετε την παραγωγή και τα δεδομένα μίας συγκεκριμένης πραγματικής κυψέλης για ένα έτος. Οι μέλισσες παραμένουν υπό την άμεση φροντίδα των μελισσοκόμων μας.',
        },
        {
          q: 'Τι συμβαίνει αν η κυψέλη έχει μειωμένη παραγωγή;',
          a: 'Εάν μια κυψέλη υποαποδώσει λόγω καιρικών συνθηκών, συμπληρώνουμε την αποστολή σας από εφεδρικές κυψέλες του ίδιου μελισσοκομείου ώστε να λάβετε την εγγυημένη ποσότητα.',
        },
        {
          q: 'Πώς αποστέλλεται το μέλι στην Ευρώπη;',
          a: 'Η αποστολή σε όλη την Ε.Ε. περιλαμβάνεται σε κάθε συνδρομή, τρεις φορές τον χρόνο αμέσως μετά τον τρύγο, σε προστατευτική συσκευασία.',
        },
        {
          q: 'Μπορώ να ακυρώσω τη συνδρομή;',
          a: 'Μπορείτε να ακυρώσετε την αυτόματη ανανέωση οποιαδήποτε στιγμή. Οι ετήσιες συνδρομές δεν επιστρέφονται μετά την έναρξη της σεζόν τον Μάρτιο.',
        },
        {
          q: 'Πότε αποστέλλεται το πρώτο βάζο;',
          a: 'Το βάζο καλωσορίσματος αποστέλλεται εντός 2 εβδομάδων από την έναρξη της αναδοχής σας.',
        },
      ]
    : [
        {
          q: 'Do I actually own the hive?',
          a: 'You sponsor the harvest yield and telemetry stream of a specific physical hive for the year. The colony remains under Petros Oikonomakos’ direct apicultural care.',
        },
        {
          q: 'What if my hive has a lighter season?',
          a: 'Agriculture follows the weather. If your assigned colony underproduces, we supplement your shipment from reserve hives in the same mountain apiary so you always receive your full allocation.',
        },
        {
          q: 'How is honey shipped across Europe?',
          a: 'Free EU shipping is included in every membership. We dispatch three times a year immediately following extraction in protective parcel packaging (typically 4–6 business days to NL/DE).',
        },
        {
          q: 'Can I cancel renewal?',
          a: 'You may cancel future renewal at any time. Because the agricultural cycle requires upfront preparation, annual memberships are non-refundable once the spring season begins in March.',
        },
        {
          q: 'When does my first jar ship?',
          a: 'Your welcome jar is dispatched from Laconia within two weeks of completing your guardianship enrollment.',
        },
      ];

  return (
    <section id="join" className="py-20 sm:py-28 bg-hive-panel/60 border-t border-[#2A1B0A]/12">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
        {/* Left: Direct Estate Inquiry */}
        <div className="lg:col-span-5 space-y-6">
          <div>
            <div className="w-10 h-[1px] bg-honey mb-5" />
            <div className="text-[10px] uppercase tracking-[0.28em] text-[#9E6000] font-semibold mb-3">
              {isEl ? '04 · Επικοινωνία Κτήματος' : '04 · Direct Estate Concierge'}
            </div>
            <h2 className="font-display text-3xl sm:text-4xl font-light text-[#1F140A] leading-tight">
              {isEl ? 'Συνδεθείτε με το Μελισσοκομείο' : 'Inquire About Guardianship or Estate Visits'}
            </h2>
            <p className="mt-3 text-sm text-[#3A291C] font-light leading-relaxed">
              {isEl
                ? 'Για εταιρικές κυψέλες, ιδιωτικές επισκέψεις στη Μάνη ή ερωτήσεις αποστολής, γράψτε μας απευθείας.'
                : 'Reach out for corporate hive blocks, private tastings in Mani, or bespoke European gifting allocations.'}
            </p>
          </div>

          <div className="bg-white border border-[#2A1B0A]/15 p-6 sm:p-7">
            {!submitted ? (
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  const form = e.target as HTMLFormElement;
                  const data = new FormData(form);
                  try {
                    await fetch('https://formspree.io/f/xbdzbpyn', {
                      method: 'POST',
                      body: data,
                      headers: { Accept: 'application/json' },
                    });
                  } catch (err) {
                    console.error(err);
                  }
                  setSubmitted(true);
                }}
                className="space-y-4"
              >
                <input
                  type="email"
                  name="email"
                  placeholder={isEl ? 'Το email σας *' : 'Your email *'}
                  required
                  className="w-full bg-hive-bg border border-[#2A1B0A]/20 px-4 py-3 text-sm text-[#1F140A] placeholder:text-[#7D623C]/60 focus:outline-none focus:border-honey"
                />
                <textarea
                  name="message"
                  placeholder={isEl ? 'Το μήνυμά σας (προαιρετικό)' : 'Your message (optional)'}
                  rows={3}
                  className="w-full bg-hive-bg border border-[#2A1B0A]/20 px-4 py-3 text-sm text-[#1F140A] placeholder:text-[#7D623C]/60 focus:outline-none focus:border-honey resize-none"
                />
                <button
                  type="submit"
                  className="w-full py-3.5 bg-[#140E08] text-honey hover:bg-honey hover:text-[#140E08] text-[10px] uppercase tracking-[0.22em] font-semibold transition-colors"
                >
                  {isEl ? 'Αποστολή Μηνύματος' : 'Send Inquiry'}
                </button>
              </form>
            ) : (
              <div className="py-6 text-center text-sm font-display italic text-honey">
                {isEl
                  ? 'Σας ευχαριστούμε. Η οικογένειά μας θα επικοινωνήσει σύντομα μαζί σας.'
                  : 'Thank you. Our family team in Sparta will reply shortly.'}
              </div>
            )}
          </div>
        </div>

        {/* Right: Hairline FAQ Accordion */}
        <div className="lg:col-span-7">
          <div className="text-[10px] uppercase tracking-[0.28em] text-[#9E6000] font-semibold mb-3">
            {isEl ? 'Συχνές Ερωτήσεις' : 'Common Questions'}
          </div>
          <h3 className="font-display text-3xl font-light text-[#1F140A] mb-8">
            {isEl ? 'Λεπτομέρειες Αναδοχής & Αποστολών' : 'Everything You Should Know'}
          </h3>

          <div className="border-t border-[#2A1B0A]/20">
            {faqs.map((faq, i) => (
              <div key={i} className="border-b border-[#2A1B0A]/15">
                <button
                  type="button"
                  className="w-full py-5 flex justify-between items-center text-left gap-4 group"
                  onClick={() => setOpenIndex(openIndex === i ? null : i)}
                  aria-expanded={openIndex === i}
                >
                  <span className="font-display text-xl sm:text-2xl text-[#1F140A] group-hover:text-honey transition-colors">
                    {faq.q}
                  </span>
                  <Plus
                    className={`w-4 h-4 text-[#7D623C] group-hover:text-honey transition-transform duration-300 shrink-0 ${
                      openIndex === i ? 'rotate-45 text-honey' : ''
                    }`}
                  />
                </button>
                {openIndex === i && (
                  <p className="pb-6 text-sm text-[#3A291C] leading-relaxed font-light max-w-2xl">
                    {faq.a}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default function Landing() {
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isConciergeOpen, setIsConciergeOpen] = useState(false);
  const [cartPlan, setCartPlan] = useState<{ id: string; name: string; price: number; link: string } | null>(null);
  const [hasOliveOil, setHasOliveOil] = useState(false);
  const [selectedPlanForSignup, setSelectedPlanForSignup] = useState<{ id: string; name: string } | null>(null);
  const { user } = useAuth();

  const cartItemsCount = (cartPlan ? 1 : 0) + (hasOliveOil ? 1 : 0);
  const cartTotal = (cartPlan?.price || 0) + (hasOliveOil ? 18 : 0);

  return (
    <div className="min-h-screen bg-hive-bg text-[#1F140A] font-body selection:bg-honey selection:text-white flex flex-col">
      <SiteHeader
        activeSection="home"
        cartItemsCount={cartItemsCount}
        onOpenCart={() => setIsCartOpen(true)}
        onOpenConcierge={() => setIsConciergeOpen(true)}
      />

      <main className="flex-1">
        <Hero onOpenConcierge={() => setIsConciergeOpen(true)} />
        <HowItWorks />
        <WhatYouGet />
        <DashboardPreview />
        <Origins />
        <BeekeeperAndQuality />
        <NomadicFloweringCalendar />
        <Pricing setSelectedPlanForSignup={setSelectedPlanForSignup} />
        <EstateInquiryAndFAQ />
      </main>

      <Footer />

      {/* Honey Concierge Sommelier Modal */}
      <HoneyConciergeModal isOpen={isConciergeOpen} onClose={() => setIsConciergeOpen(false)} />

      {/* Cart Drawer */}
      {isCartOpen && (
        <div
          className="fixed inset-0 bg-black/70 backdrop-blur-sm z-[100] flex justify-end"
          onClick={() => setIsCartOpen(false)}
        >
          <div
            className="w-full max-w-md bg-white border-l border-[#2A1B0A]/20 h-full flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-6 border-b border-[#2A1B0A]/15 flex justify-between items-center bg-[#140E08] text-white">
              <h2 className="font-display text-2xl">Your Allocation</h2>
              <button
                type="button"
                onClick={() => setIsCartOpen(false)}
                className="text-white/60 hover:text-white transition-colors"
              >
                <X size={20} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 flex flex-col gap-6 bg-hive-bg">
              {cartItemsCount === 0 ? (
                <p className="text-[#7D623C] text-sm text-center mt-12">Your allocation is empty.</p>
              ) : (
                <>
                  {cartPlan && (
                    <div className="flex justify-between items-center border-b border-[#2A1B0A]/15 pb-4">
                      <div>
                        <div className="font-semibold text-[#1F140A]">{cartPlan.name}</div>
                        <div className="text-xs text-[#7D623C]">Annual Guardianship</div>
                      </div>
                      <div className="flex items-center gap-4">
                        <div className="font-display text-xl text-honey">€{cartPlan.price}</div>
                        <button
                          type="button"
                          onClick={() => setCartPlan(null)}
                          className="text-[#7D623C] hover:text-red-600 transition-colors"
                        >
                          <X size={16} />
                        </button>
                      </div>
                    </div>
                  )}
                  {hasOliveOil && (
                    <div className="flex justify-between items-center border-b border-[#2A1B0A]/15 pb-4">
                      <div>
                        <div className="font-medium text-[#1F140A]">Laconian Olive Oil</div>
                        <div className="text-xs text-[#7D623C]">500ml · Estate Add-on</div>
                      </div>
                      <div className="flex items-center gap-4">
                        <div className="font-display text-xl text-honey">€18</div>
                        <button
                          type="button"
                          onClick={() => setHasOliveOil(false)}
                          className="text-[#7D623C] hover:text-red-600 transition-colors"
                        >
                          <X size={16} />
                        </button>
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>

            {cartItemsCount > 0 && (
              <div className="p-6 border-t border-[#2A1B0A]/15 bg-white space-y-4">
                <div className="flex justify-between items-center text-[#1F140A]">
                  <span className="text-xs uppercase tracking-[0.2em] text-[#7D623C] font-semibold">Total</span>
                  <span className="font-display text-3xl text-honey font-semibold">€{cartTotal}</span>
                </div>
                {cartPlan ? (
                  user ? (
                    <a
                      href={cartPlan.link}
                      className="block text-center w-full bg-[#140E08] text-honey hover:bg-honey hover:text-[#140E08] py-4 text-[11px] uppercase tracking-[0.2em] font-semibold transition-colors"
                    >
                      Proceed to Checkout
                    </a>
                  ) : (
                    <Link
                      to="/login"
                      className="block text-center w-full bg-[#140E08] text-honey hover:bg-honey hover:text-[#140E08] py-4 text-[11px] uppercase tracking-[0.2em] font-semibold transition-colors"
                    >
                      Sign In to Checkout
                    </Link>
                  )
                ) : (
                  <button
                    type="button"
                    disabled
                    className="block text-center w-full bg-hive-panel text-[#7D623C] py-4 text-[11px] uppercase tracking-[0.2em] font-semibold cursor-not-allowed"
                  >
                    Select a plan to checkout
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Plan Confirmation Modal */}
      {selectedPlanForSignup && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-5">
          <div
            className="absolute inset-0 bg-black/70 backdrop-blur-sm"
            onClick={() => setSelectedPlanForSignup(null)}
          />
          <div className="bg-white border border-[#2A1B0A]/25 w-full max-w-lg relative z-10 shadow-2xl overflow-hidden">
            <div className="bg-[#140E08] text-white px-8 py-6 flex items-start justify-between border-b border-honey/25">
              <div>
                <div className="text-[10px] uppercase tracking-[0.26em] text-honey font-semibold mb-1">
                  {user ? 'Member Allocation' : selectedPlanForSignup.id === 'premium' ? 'Patron Tier' : 'Laconia Guardianship'}
                </div>
                <h3 className="font-display text-3xl text-white leading-tight">
                  {user ? 'Proceed with' : 'Adopting'} <span className="italic text-honey">{selectedPlanForSignup.name}</span>
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedPlanForSignup(null)}
                className="text-white/50 hover:text-white transition-colors p-1"
              >
                <X size={20} />
              </button>
            </div>

            <div className="p-8 space-y-6">
              <p className="text-sm text-[#3A291C] leading-relaxed font-light">
                {user
                  ? `Signed in as ${user.email}. Continue to complete your colony reservation.`
                  : selectedPlanForSignup.id === 'premium'
                    ? 'Your named hive in Lagia, 5kg of single-origin honey across three harvests, and bespoke jar labels.'
                    : 'Start your connection to Greek nomadic apiculture with live colony telemetry and 2.5kg of raw seasonal honey.'}
              </p>

              {!user && (
                <div className="border-t border-[#2A1B0A]/12 divide-y divide-[#2A1B0A]/10 text-xs uppercase tracking-[0.18em]">
                  <div className="py-3 flex items-center gap-4 text-[#1F140A] font-semibold">
                    <span className="font-display text-xl text-honey font-normal">01</span>
                    <span>Create guardian account</span>
                  </div>
                  <div className="py-3 flex items-center gap-4 text-[#7D623C]">
                    <span className="font-display text-xl">02</span>
                    <span>{selectedPlanForSignup.id === 'premium' ? 'Confirm patron allocation' : 'Complete Stripe checkout'}</span>
                  </div>
                  <div className="py-3 flex items-center gap-4 text-[#7D623C]">
                    <span className="font-display text-xl">03</span>
                    <span>Colony assignment in Mani</span>
                  </div>
                </div>
              )}

              <div className="space-y-3 pt-2">
                <Link
                  to="/membership"
                  state={{ from: '/', tier: selectedPlanForSignup.id }}
                  className="w-full bg-[#140E08] text-honey hover:bg-honey hover:text-[#140E08] py-4 text-[11px] uppercase tracking-[0.2em] font-semibold transition-colors flex items-center justify-center gap-2.5"
                >
                  <span>{user ? 'Continue to Checkout' : 'Continue to Step 01'}</span>
                  <ArrowRight size={14} />
                </Link>
                <button
                  type="button"
                  onClick={() => setSelectedPlanForSignup(null)}
                  className="w-full text-[10px] uppercase tracking-[0.2em] text-[#7D623C] hover:text-[#1F140A] py-2 transition-colors"
                >
                  Change selection
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
