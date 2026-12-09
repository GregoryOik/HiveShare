import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useLanguage } from '../lib/useLanguage';

const Footer = () => {
  const { language } = useLanguage();
  const isEl = language === 'el';
  const navigate = useNavigate();
  const [batchCode, setBatchCode] = useState('');

  const handleVerifySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = batchCode.trim().toUpperCase();
    navigate(cleaned ? `/verify/${encodeURIComponent(cleaned)}` : '/verify');
  };

  return (
    <footer className="bg-[#100B06] text-[#E8DFD1] border-t border-honey/25 mt-auto">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 pt-16 sm:pt-20 pb-12">
        {/* Top Provenance & Instant Batch Lookup Row */}
        <div className="border-b border-white/10 pb-10 mb-12 flex flex-col lg:flex-row lg:items-end justify-between gap-8">
          <div className="max-w-md space-y-3">
            <Link to="/" className="font-display text-3xl tracking-wide text-white inline-block">
              Oikonomakos <span className="font-body text-[10px] uppercase tracking-[0.24em] text-honey font-semibold ml-2">· HiveShare</span>
            </Link>
            <p className="text-xs sm:text-sm text-[#E8DFD1]/65 font-light leading-relaxed">
              {isEl
                ? 'Ωμό, αφιλτράριστο ελληνικό μέλι μονής προέλευσης από τα οικογενειακά μας μελισσοκομεία στη Λακωνία. Εξαγωγή εν ψυχρώ κάτω από 30°C από το 1996.'
                : 'Single-origin Greek honey extracted cold below 30°C from our family apiaries across Mani, Taygetos, and Mount Mainalo since 1996.'}
            </p>
          </div>

          <form onSubmit={handleVerifySubmit} className="w-full lg:w-auto lg:min-w-[380px] space-y-2">
            <label className="block text-[9px] uppercase tracking-[0.26em] text-honey font-semibold">
              {isEl ? 'Επαλήθευση Παρτίδας Βάζου' : 'Verify a Jar Batch Code'}
            </label>
            <div className="flex">
              <input
                type="text"
                value={batchCode}
                onChange={(e) => setBatchCode(e.target.value)}
                placeholder="e.g. THYME-2026-A1"
                className="flex-1 bg-white/5 border border-white/15 border-r-0 px-4 py-3 text-xs text-white placeholder:text-white/35 uppercase tracking-wider focus:outline-none focus:border-honey"
              />
              <button
                type="submit"
                className="px-5 py-3 bg-honey text-[#100B06] hover:bg-white text-[10px] uppercase tracking-[0.2em] font-semibold transition-colors inline-flex items-center gap-1.5 shrink-0"
              >
                <span>{isEl ? 'Έλεγχος' : 'Verify Lot'}</span>
                <ArrowRight size={12} />
              </button>
            </div>
          </form>
        </div>

        {/* 4 Architectural Columns */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 text-xs pb-14">
          <div className="space-y-3">
            <div className="text-[9px] uppercase tracking-[0.26em] text-honey font-semibold">
              {isEl ? 'Το Κτήμα' : 'The Estate'}
            </div>
            <div className="text-[#E8DFD1]/85 leading-relaxed space-y-1">
              <div>Sparta &amp; Lagia, Deep Mani</div>
              <div>Laconia, Peloponnese, Greece</div>
              <div className="text-white/45 pt-1">36°50′N, 22°29′E · 140m–1,180m</div>
              <div className="text-white/45">
                {isEl ? 'Εν ψυχρώ < 30°C · Ανεπεξέργαστο' : 'Cold-spun < 30°C · Unblended'}
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <div className="text-[9px] uppercase tracking-[0.26em] text-honey font-semibold">
              {isEl ? 'Αναδοχή & Κάβα' : 'Guardianship & Cellar'}
            </div>
            <ul className="space-y-2 text-[#E8DFD1]/75">
              <li>
                <Link to="/#pricing" className="hover:text-honey transition-colors">
                  {isEl ? 'Επίπεδα Αναδοχής Κυψέλης' : 'Hive Guardianship Tiers'}
                </Link>
              </li>
              <li>
                <Link to="/buy-honey" className="hover:text-honey transition-colors">
                  {isEl ? 'Μεμονωμένα Βάζα Σοδειάς' : 'Single-Batch Raw Jars'}
                </Link>
              </li>
              <li>
                <Link to="/#nomadic-calendar" className="hover:text-honey transition-colors">
                  {isEl ? 'Νομαδικός Άτλας Ανθοφορίας' : 'Nomadic Migration Atlas'}
                </Link>
              </li>
              <li>
                <Link to="/dashboard" className="hover:text-honey transition-colors">
                  {isEl ? 'Ημερολόγιο Αναδόχου' : 'Guardian Apiary Journal'}
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-3">
            <div className="text-[9px] uppercase tracking-[0.26em] text-honey font-semibold">
              {isEl ? 'Εμπόριο & Ιχνηλασιμότητα' : 'Trade & Provenance'}
            </div>
            <ul className="space-y-2 text-[#E8DFD1]/75">
              <li>
                <Link to="/wholesale" className="hover:text-honey transition-colors">
                  {isEl ? 'Πύλη Χονδρικής B2B (wholesale.oikonomakos.gr)' : 'Wholesale & EU Export Portal'}
                </Link>
              </li>
              <li>
                <Link to="/verify" className="hover:text-honey transition-colors">
                  {isEl ? 'Εργαστηριακός Έλεγχος Παρτίδας' : 'Batch Provenance Registry'}
                </Link>
              </li>
              <li>
                <Link to="/verify/LOT-GR-2026-THY-04" className="hover:text-honey transition-colors">
                  {isEl ? 'Δείγμα Εξαγωγικής Παρτίδας COA' : 'Representative Export Lot COA'}
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-3">
            <div className="text-[9px] uppercase tracking-[0.26em] text-honey font-semibold">
              {isEl ? 'Επικοινωνία & Όροι' : 'Dispatch & Legal'}
            </div>
            <ul className="space-y-2 text-[#E8DFD1]/75">
              <li>
                <a href="mailto:info@oikonomakos.gr" className="hover:text-honey transition-colors">
                  info@oikonomakos.gr
                </a>
              </li>
              <li>
                <Link to="/privacy" className="hover:text-honey transition-colors">
                  {isEl ? 'Πολιτική Απορρήτου' : 'Privacy Policy'}
                </Link>
              </li>
              <li>
                <Link to="/terms" className="hover:text-honey transition-colors">
                  {isEl ? 'Όροι Χρήσης & Αποστολών' : 'Terms & Conditions'}
                </Link>
              </li>
              <li className="text-white/45 pt-1">
                Directive (EU) 2024/1438 · VIES Registered
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Colophon */}
        <div className="border-t border-white/10 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-[10px] uppercase tracking-[0.22em] text-white/40">
          <div>
            {isEl
              ? '© 2026 Οικογενειακά Μελισσοκομεία Οικονομάκου · Σπάρτη & Μάνη'
              : '© 2026 Oikonomakos Family Apiaries · Sparta & Mani, Greece'}
          </div>
          <div>
            {isEl ? '100% Αγνό Ελληνικό Μέλι' : '100% Raw Single-Origin Greek Honey'}
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
