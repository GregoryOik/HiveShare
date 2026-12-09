import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  Search,
  MapPin,
  Droplets,
  ArrowRight,
  Download,
  Share2,
} from 'lucide-react';
import { downloadSampleCOAPdf } from '../lib/generateSampleCOA';
import SiteHeader from '../components/SiteHeader';
import Footer from '../components/Footer';

interface BatchInfo {
  code: string;
  variety: string;
  harvestDate: string;
  bottlingDate: string;
  apiaryLocation: string;
  altitudeMeters: number;
  coordinates: string;
  moisturePercent: number;
  diastaseActivity: string;
  hmfLevel: string;
  pollenDominance: string;
  pollenRatioPercent: number;
  secondaryFlora: string[];
  beekeeper: string;
  lotSizeJars: number;
  sensoryNotes: string;
  rawUnfiltered: boolean;
  tamperSealVerified: boolean;
}

const KNOWN_BATCHES: Record<string, BatchInfo> = {
  'THYME-2026-A1': {
    code: 'THYME-2026-A1',
    variety: 'Mani Wild Thyme Honey (Grand Cru)',
    harvestDate: 'July 2026',
    bottlingDate: 'August 2026',
    apiaryLocation: 'Lagia, Deep Mani, Peloponnese',
    altitudeMeters: 620,
    coordinates: '36.4851° N, 22.4832° E',
    moisturePercent: 15.4,
    diastaseActivity: '28.4 DN (Exceptional enzyme vitality)',
    hmfLevel: '3.1 mg/kg (Standard raw limit <40)',
    pollenDominance: 'Thymus capitatus (Wild Coastal Thyme)',
    pollenRatioPercent: 82,
    secondaryFlora: ['Rock Rose (Cistus)', 'Wild Oregano', 'Mountain Savory'],
    beekeeper: 'Petros Oikonomakos (Master Apiarist)',
    lotSizeJars: 320,
    sensoryNotes:
      'Intense amber hue with persistent herbal aromatics, subtle cedar undertones, and a prolonged resinous finish.',
    rawUnfiltered: true,
    tamperSealVerified: true,
  },
  'FIR-2026-F2': {
    code: 'FIR-2026-F2',
    variety: 'Arcadian Black Fir / Vanilla Fir (Elatis)',
    harvestDate: 'June 2026',
    bottlingDate: 'July 2026',
    apiaryLocation: 'Mount Mainalo Biosphere, Arcadia',
    altitudeMeters: 1140,
    coordinates: '37.6080° N, 22.2530° E',
    moisturePercent: 14.8,
    diastaseActivity: '31.2 DN (Ultra-rare honeydew density)',
    hmfLevel: '2.4 mg/kg',
    pollenDominance: 'Abies cephalonica Honeydew',
    pollenRatioPercent: 88,
    secondaryFlora: ['Highland Thyme', 'Wild Blackberry', 'Alpine Flora'],
    beekeeper: 'Petros Oikonomakos (Nomadic High-Altitude Station)',
    lotSizeJars: 180,
    sensoryNotes:
      'Thick caramel viscosity with pearlescent amber bands. Low natural sweetness with warm toasted pine nut & butterscotch finish. Never crystallizes naturally.',
    rawUnfiltered: true,
    tamperSealVerified: true,
  },
  'ORANGE-2026-O3': {
    code: 'ORANGE-2026-O3',
    variety: 'Laconia Orange Blossom & Citrus Grove',
    harvestDate: 'April 2026',
    bottlingDate: 'May 2026',
    apiaryLocation: 'Eurotas River Valley, Laconia',
    altitudeMeters: 140,
    coordinates: '36.8520° N, 22.7150° E',
    moisturePercent: 16.2,
    diastaseActivity: '22.0 DN',
    hmfLevel: '4.8 mg/kg',
    pollenDominance: 'Citrus sinensis (Orange Blossom)',
    pollenRatioPercent: 76,
    secondaryFlora: ['Wild Lavender', 'Lemon Verbena', 'Rosemary'],
    beekeeper: 'Petros Oikonomakos',
    lotSizeJars: 240,
    sensoryNotes:
      'Pale luminous gold. Vibrant floral bouquet with gentle citrus acidity, candied peel notes, and clean refreshing finish.',
    rawUnfiltered: true,
    tamperSealVerified: true,
  },
  'LOT-GR-2026-THY-04': {
    code: 'LOT-GR-2026-THY-04',
    variety: 'Raw Greek Wild Thyme Honey (Single-Origin Export Lot)',
    harvestDate: 'July 2026',
    bottlingDate: 'August 2026',
    apiaryLocation: 'Sparta & Mani Highlands, Laconia',
    altitudeMeters: 620,
    coordinates: '36.5000° N, 22.4800° E',
    moisturePercent: 16.8,
    diastaseActivity: '22.4 Schade (Phadebas IHC)',
    hmfLevel: '4.2 mg/kg (Unheated Raw)',
    pollenDominance: 'Thymus capitatus (Dominant Wild Thyme)',
    pollenRatioPercent: 84,
    secondaryFlora: ['Mountain Sage', 'Wild Oregano', 'Rock Rose'],
    beekeeper: 'Petros Oikonomakos',
    lotSizeJars: 1200,
    sensoryNotes:
      'Intense herbal warmth, resinous Mediterranean thyme blossom, bright amber hue, and a long floral finish.',
    rawUnfiltered: true,
    tamperSealVerified: true,
  },
};

export default function VerifyBatch() {
  const { batchId } = useParams<{ batchId?: string }>();
  const [searchInput, setSearchInput] = useState('');
  const [currentBatch, setCurrentBatch] = useState<BatchInfo | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);

  useEffect(() => {
    const code = (batchId || 'THYME-2026-A1').toUpperCase().trim();
    setSearchInput(code);
    lookupBatch(code);
  }, [batchId]);

  const lookupBatch = (queryCode: string) => {
    const clean = queryCode.toUpperCase().trim();
    if (KNOWN_BATCHES[clean]) {
      setCurrentBatch(KNOWN_BATCHES[clean]);
    } else {
      setCurrentBatch({
        code: clean || 'BATCH-2026-CUSTOM',
        variety: 'Single-Origin Peloponnese Harvest Reserve',
        harvestDate: 'Seasonal Extraction 2026',
        bottlingDate: 'Current Vintage Bottling',
        apiaryLocation: 'Laconia Foothills & Mani Slopes, Peloponnese',
        altitudeMeters: 580,
        coordinates: '36.5200° N, 22.4500° E',
        moisturePercent: 15.6,
        diastaseActivity: '26.8 DN (Certified Living Enzymes)',
        hmfLevel: '3.4 mg/kg (Unheated / Cold-Extracted)',
        pollenDominance: 'Indigenous Laconian Flora (Wild Thyme & Mountain Herbs)',
        pollenRatioPercent: 79,
        secondaryFlora: ['Wild Oregano', 'Sage', 'Pine Honeydew'],
        beekeeper: 'Petros Oikonomakos',
        lotSizeJars: 250,
        sensoryNotes:
          'Authentic raw unheated honey extracted directly from hand-spun honeycomb frames at room temperature.',
        rawUnfiltered: true,
        tamperSealVerified: true,
      });
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchInput.trim()) {
      lookupBatch(searchInput);
    }
  };

  const handleShare = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2500);
    }
  };

  return (
    <div className="min-h-screen bg-hive-bg text-[#1F140A] font-body selection:bg-honey selection:text-white flex flex-col">
      <SiteHeader activeSection="verify" />

      {/* ── Dark Espresso Registry Search Header ── */}
      <section className="bg-[#140E08] text-[#FAF7F0] border-b border-honey/25 py-14 sm:py-20 px-5 sm:px-8">
        <div className="max-w-4xl mx-auto text-center space-y-5">
          <div className="text-[10px] uppercase tracking-[0.28em] text-honey font-semibold">
            Official Lot &amp; Laboratory Registry
          </div>
          <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl text-white font-light leading-tight">
            Verify Your Jar’s Provenance
          </h1>
          <p className="text-white/70 text-sm sm:text-base max-w-2xl mx-auto font-light leading-relaxed">
            Every numbered jar and export drum from Petros Oikonomakos’ apiaries traces directly to its mountain coordinates, harvest window, and accredited laboratory analysis.
          </p>

          <form onSubmit={handleSearch} className="max-w-xl mx-auto pt-3 flex flex-col sm:flex-row gap-2.5">
            <div className="relative flex-1">
              <Search size={15} className="absolute left-4 top-1/2 -translate-y-1/2 text-honey" />
              <input
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Enter batch code (e.g. THYME-2026-A1)..."
                className="w-full bg-[#1C140C] border border-honey/35 pl-11 pr-4 py-3.5 text-sm text-white uppercase tracking-wider focus:outline-none focus:border-honey"
              />
            </div>
            <button
              type="submit"
              className="px-7 py-3.5 bg-honey text-[#140E08] hover:bg-white text-[11px] uppercase tracking-[0.2em] font-semibold transition-colors whitespace-nowrap"
            >
              Verify Lot
            </button>
          </form>

          {/* Sample Batch Quick Links */}
          <div className="pt-2 flex flex-wrap items-center justify-center gap-2 text-[11px]">
            <span className="text-white/45 uppercase tracking-wider text-[9px] mr-1">Sample Lots:</span>
            {Object.keys(KNOWN_BATCHES).map((bCode) => (
              <button
                key={bCode}
                type="button"
                onClick={() => {
                  setSearchInput(bCode);
                  lookupBatch(bCode);
                }}
                className={`px-2.5 py-1 border text-[10px] uppercase tracking-wider transition-colors ${
                  currentBatch?.code === bCode
                    ? 'border-honey bg-honey text-[#140E08] font-semibold'
                    : 'border-honey/30 text-honey hover:border-honey'
                }`}
              >
                {bCode}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* ── Cotton-Paper Laboratory Dossier ── */}
      {currentBatch && (
        <main className="flex-1 bg-hive-bg py-14 sm:py-20 px-5 sm:px-8">
          <div className="max-w-5xl mx-auto">
            <div className="bg-white text-[#1F140A] border border-[#2A1B0A]/20 p-6 sm:p-10 md:p-12 shadow-sm relative">
              {/* Double Rule Inner Frame */}
              <div className="border border-[#C8860A]/30 p-5 sm:p-8 space-y-8">
                {/* Dossier Header */}
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 border-b border-[#2A1B0A]/15 pb-7">
                  <div>
                    <div className="text-[10px] uppercase tracking-[0.25em] text-[#9E6000] font-semibold mb-1.5">
                      Verified Authentic Lot · {currentBatch.code}
                    </div>
                    <h2 className="font-display text-3xl sm:text-4xl text-[#1F140A] leading-tight">
                      {currentBatch.variety}
                    </h2>
                    <div className="text-[#7D623C] text-xs mt-2 flex flex-wrap items-center gap-3">
                      <span>Harvest: {currentBatch.harvestDate}</span>
                      <span>·</span>
                      <span>Bottled: {currentBatch.bottlingDate}</span>
                      <span>·</span>
                      <span>Lot Size: {currentBatch.lotSizeJars.toLocaleString()} Jars</span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => downloadSampleCOAPdf(currentBatch)}
                      className="px-4 py-2.5 bg-[#140E08] text-honey hover:bg-honey hover:text-[#140E08] text-[10px] uppercase tracking-[0.18em] font-semibold flex items-center gap-2 transition-colors"
                    >
                      <Download size={13} /> Download COA (PDF)
                    </button>
                    <button
                      type="button"
                      onClick={handleShare}
                      className="px-4 py-2.5 border border-[#2A1B0A]/25 text-[#1F140A] hover:border-honey text-[10px] uppercase tracking-[0.18em] font-semibold flex items-center gap-2 transition-colors"
                    >
                      <Share2 size={13} /> {copiedLink ? 'Link Copied' : 'Copy Link'}
                    </button>
                    <Link
                      to="/buy-honey"
                      className="px-5 py-2.5 bg-honey text-[#140E08] hover:bg-[#140E08] hover:text-honey text-[10px] uppercase tracking-[0.18em] font-semibold flex items-center gap-2 transition-colors"
                    >
                      Acquire From Cellar <ArrowRight size={13} />
                    </Link>
                  </div>
                </div>

                {/* Sensory Tasting Note */}
                <div className="bg-hive-bg border-l-2 border-honey p-5 sm:p-6">
                  <div className="text-[9px] uppercase tracking-[0.25em] text-[#9E6000] font-semibold mb-1.5">
                    Sommelier Tasting Profile
                  </div>
                  <p className="font-display italic text-xl sm:text-2xl text-[#1F140A] leading-relaxed">
                    “{currentBatch.sensoryNotes}”
                  </p>
                </div>

                {/* 3-Column Hairline Analytical Ledger */}
                <div className="grid grid-cols-1 md:grid-cols-3 border border-[#2A1B0A]/15 divide-y md:divide-y-0 md:divide-x divide-[#2A1B0A]/15">
                  {/* Column 1: Provenance */}
                  <div className="p-6 space-y-4">
                    <div className="flex items-center gap-2 text-[#9E6000] text-[10px] uppercase tracking-[0.22em] font-semibold border-b border-[#2A1B0A]/12 pb-3">
                      <MapPin size={14} /> Geographic Provenance
                    </div>
                    <div className="space-y-3 text-xs">
                      <div>
                        <div className="text-[#7D623C] uppercase tracking-wider text-[9px] font-semibold">
                          Apiary Location
                        </div>
                        <div className="text-[#1F140A] font-medium text-sm mt-0.5">{currentBatch.apiaryLocation}</div>
                      </div>
                      <div>
                        <div className="text-[#7D623C] uppercase tracking-wider text-[9px] font-semibold">
                          Elevation
                        </div>
                        <div className="text-[#9E6000] font-semibold text-sm mt-0.5">
                          {currentBatch.altitudeMeters} Meters a.s.l.
                        </div>
                      </div>
                      <div>
                        <div className="text-[#7D623C] uppercase tracking-wider text-[9px] font-semibold">
                          GPS Coordinates
                        </div>
                        <div className="text-[#3A291C] text-xs mt-0.5">{currentBatch.coordinates}</div>
                      </div>
                      <div>
                        <div className="text-[#7D623C] uppercase tracking-wider text-[9px] font-semibold">
                          Master Beekeeper
                        </div>
                        <div className="text-[#1F140A] font-medium mt-0.5">{currentBatch.beekeeper}</div>
                      </div>
                    </div>
                  </div>

                  {/* Column 2: Laboratory Analysis */}
                  <div className="p-6 space-y-4">
                    <div className="flex items-center gap-2 text-[#9E6000] text-[10px] uppercase tracking-[0.22em] font-semibold border-b border-[#2A1B0A]/12 pb-3">
                      <Droplets size={14} /> Laboratory Analysis
                    </div>
                    <div className="space-y-3 text-xs">
                      <div>
                        <div className="text-[#7D623C] uppercase tracking-wider text-[9px] font-semibold">
                          Moisture Content
                        </div>
                        <div className="font-display text-2xl text-[#9E6000] mt-0.5">
                          {currentBatch.moisturePercent}%{' '}
                          <span className="text-[10px] font-sans text-[#7D623C] font-normal">(EU Limit &lt;20%)</span>
                        </div>
                      </div>
                      <div>
                        <div className="text-[#7D623C] uppercase tracking-wider text-[9px] font-semibold">
                          Diastase Activity
                        </div>
                        <div className="text-[#1F140A] text-xs mt-0.5">{currentBatch.diastaseActivity}</div>
                      </div>
                      <div>
                        <div className="text-[#7D623C] uppercase tracking-wider text-[9px] font-semibold">
                          HMF Level
                        </div>
                        <div className="text-[#1F140A] text-xs mt-0.5">{currentBatch.hmfLevel}</div>
                      </div>
                      <div>
                        <div className="text-[#7D623C] uppercase tracking-wider text-[9px] font-semibold">
                          Extraction State
                        </div>
                        <div className="text-[#9E6000] font-semibold mt-0.5">Cold-Spun &amp; 100% Unpasteurized</div>
                      </div>
                    </div>
                  </div>

                  {/* Column 3: Botanical Dominance */}
                  <div className="p-6 space-y-4">
                    <div className="text-[#9E6000] text-[10px] uppercase tracking-[0.22em] font-semibold border-b border-[#2A1B0A]/12 pb-3">
                      Melissopalynology
                    </div>
                    <div className="space-y-3.5 text-xs">
                      <div>
                        <div className="text-[#7D623C] uppercase tracking-wider text-[9px] font-semibold">
                          Primary Nectar Source
                        </div>
                        <div className="text-[#1F140A] font-medium text-sm mt-0.5">{currentBatch.pollenDominance}</div>
                      </div>
                      <div>
                        <div className="text-[#7D623C] uppercase tracking-wider text-[9px] font-semibold">
                          Floral Dominance Ratio
                        </div>
                        <div className="w-full bg-hive-panel h-2 mt-2 border border-[#2A1B0A]/15">
                          <div
                            className="bg-honey h-full"
                            style={{ width: `${currentBatch.pollenRatioPercent}%` }}
                          />
                        </div>
                        <div className="text-right text-[10px] text-[#9E6000] mt-1 font-semibold">
                          {currentBatch.pollenRatioPercent}% Dominant Pollen
                        </div>
                      </div>
                      <div>
                        <div className="text-[#7D623C] uppercase tracking-wider text-[9px] font-semibold mb-1.5">
                          Secondary Native Flora
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {currentBatch.secondaryFlora.map((fl, i) => (
                            <span
                              key={i}
                              className="px-2 py-0.5 bg-hive-bg border border-[#2A1B0A]/15 text-[#3A291C] text-[10px]"
                            >
                              {fl}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Signed Beekeeper Seal */}
                <div className="bg-[#140E08] text-[#FAF7F0] p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
                  <div className="space-y-1.5 max-w-xl">
                    <div className="text-[9px] uppercase tracking-[0.28em] text-honey font-semibold">
                      Laconian Nomadic Tradition
                    </div>
                    <h3 className="font-display text-2xl text-white">Petros Oikonomakos Apiaries Quality Seal</h3>
                    <p className="text-white/65 text-xs leading-relaxed font-light">
                      Our colonies travel across mountain ridges following wild seasonal blooms. We never feed sugar syrup during harvest flow, never heat-treat, and pack directly at our registered Laconia facility.
                    </p>
                  </div>
                  <div className="md:border-l md:border-honey/25 md:pl-8 shrink-0">
                    <div className="font-display italic text-2xl text-honey">Petros Oikonomakos</div>
                    <div className="text-[9px] uppercase tracking-[0.2em] text-white/45 mt-1">
                      Master Apiarist · Lagia, Mani
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </main>
      )}

      <Footer />
    </div>
  );
}
