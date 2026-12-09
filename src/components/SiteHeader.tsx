import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Menu, X, ShoppingCart, ArrowRight } from 'lucide-react';
import { useAuth } from '../lib/useAuth';
import { useLanguage } from '../lib/useLanguage';

interface SiteHeaderProps {
  activeSection?: 'home' | 'cellar' | 'verify';
  cartItemsCount?: number;
  onOpenCart?: () => void;
  onOpenConcierge?: () => void;
}

export default function SiteHeader({
  activeSection = 'home',
  cartItemsCount = 0,
  onOpenCart,
  onOpenConcierge,
}: SiteHeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { user, profile } = useAuth();
  const { language, setLanguage } = useLanguage();
  const isEl = language === 'el';

  useEffect(() => {
    document.body.style.overflow = mobileMenuOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileMenuOpen]);

  return (
    <>
      {/* ── Top Estate Provenance Bar ── */}
      <div className="bg-[#140E08] text-[#E8DFD1]/75 border-b border-honey/20 text-[9px] uppercase tracking-[0.26em]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 h-9 flex items-center justify-between gap-4">
          <div className="truncate font-medium">
            {isEl
              ? 'Οικογενειακά Μελισσοκομεία Οικονομάκου · Σπάρτη & Μάνη · Από το 1996'
              : 'Oikonomakos Family Apiaries · Sparta & Mani, Laconia · Est. 1996'}
          </div>
          <div className="hidden md:flex items-center gap-6 shrink-0 font-semibold">
            <Link
              to="/"
              className={`transition-colors ${activeSection === 'home' ? 'text-honey' : 'hover:text-honey'}`}
            >
              {isEl ? 'Αναδοχή' : 'Guardianship'}
            </Link>
            <Link
              to="/buy-honey"
              className={`transition-colors ${activeSection === 'cellar' ? 'text-honey' : 'hover:text-honey'}`}
            >
              {isEl ? 'Κάβα Μελιού' : 'Single-Batch Cellar'}
            </Link>
            <Link
              to="/verify"
              className={`transition-colors ${activeSection === 'verify' ? 'text-honey' : 'hover:text-honey'}`}
            >
              {isEl ? 'Μητρώο Παρτίδων' : 'Batch Registry'}
            </Link>
            <Link to="/wholesale" className="hover:text-honey transition-colors">
              {isEl ? 'Χονδρική & Εξαγωγές' : 'Wholesale & Export'}
            </Link>
          </div>
        </div>
      </div>

      {/* ── Main Sticky Architectural Navbar ── */}
      <header className="sticky top-0 z-50 bg-hive-bg/95 backdrop-blur-md border-b border-[#2A1B0A]/12">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 h-16 sm:h-20 flex items-center justify-between gap-4">
          {/* Wordmark */}
          <Link to="/" className="font-display text-2xl sm:text-[1.75rem] tracking-wide text-[#1F140A] shrink-0">
            Oikonomakos <span className="font-body text-[10px] uppercase tracking-[0.24em] text-[#8C5E14] font-semibold ml-2">· HiveShare</span>
          </Link>

          {/* Center Editorial Nav */}
          <nav className="hidden lg:flex items-center gap-7 text-[10px] uppercase tracking-[0.22em] font-semibold text-[#1F140A]/75">
            {activeSection === 'home' ? (
              <>
                <a href="#how-it-works" className="hover:text-honey transition-colors">
                  {isEl ? 'Η Διαδικασία' : 'The Journey'}
                </a>
                <a href="#origins" className="hover:text-honey transition-colors">
                  {isEl ? 'Σοδειές' : 'Harvests'}
                </a>
                <a href="#nomadic-calendar" className="hover:text-honey transition-colors">
                  {isEl ? 'Νομαδικός Χάρτης' : 'Nomadic Atlas'}
                </a>
                <a href="#pricing" className="hover:text-honey transition-colors">
                  {isEl ? 'Αναδοχή' : 'Allocations'}
                </a>
                <Link to="/buy-honey" className="hover:text-honey transition-colors">
                  {isEl ? 'Κάβα' : 'The Cellar'}
                </Link>
              </>
            ) : (
              <>
                <Link to="/" className="hover:text-honey transition-colors">
                  {isEl ? 'Αναδοχή' : 'Guardianship'}
                </Link>
                <Link
                  to="/buy-honey"
                  className={`transition-colors ${activeSection === 'cellar' ? 'text-honey' : 'hover:text-honey'}`}
                >
                  {isEl ? 'Μεμονωμένα Βάζα' : 'Single-Batch Jars'}
                </Link>
                <Link
                  to="/verify"
                  className={`transition-colors ${activeSection === 'verify' ? 'text-honey' : 'hover:text-honey'}`}
                >
                  {isEl ? 'Έλεγχος Παρτίδας' : 'Batch Registry'}
                </Link>
                <Link to="/wholesale" className="hover:text-honey transition-colors">
                  {isEl ? 'Χονδρική B2B' : 'Wholesale B2B'}
                </Link>
              </>
            )}

            {onOpenConcierge && (
              <button
                type="button"
                onClick={onOpenConcierge}
                className="text-honey hover:text-[#1F140A] transition-colors uppercase"
              >
                {isEl ? 'Οδηγός Ποικιλιών' : 'Varietal Guide'}
              </button>
            )}
          </nav>

          {/* Desktop Right Controls */}
          <div className="hidden md:flex items-center gap-3.5 shrink-0">
            {/* Sharp Segmented Language Switch */}
            <div className="flex border border-[#2A1B0A]/20 rounded-none overflow-hidden text-[10px] uppercase tracking-widest font-semibold">
              <button
                type="button"
                onClick={() => setLanguage('en')}
                className={`px-2.5 py-1.5 transition-colors ${
                  !isEl ? 'bg-[#140E08] text-honey' : 'text-[#1F140A]/65 hover:text-[#1F140A]'
                }`}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => setLanguage('el')}
                className={`px-2.5 py-1.5 border-l border-[#2A1B0A]/20 transition-colors ${
                  isEl ? 'bg-[#140E08] text-honey' : 'text-[#1F140A]/65 hover:text-[#1F140A]'
                }`}
              >
                ΕΛ
              </button>
            </div>

            {profile?.role === 'admin' && (
              <Link
                to="/admin"
                className="px-3 py-1.5 border border-honey/40 text-honey hover:bg-honey hover:text-[#140E08] text-[10px] uppercase tracking-[0.2em] font-semibold transition-colors"
              >
                {isEl ? 'Διαχείριση' : 'Admin'}
              </Link>
            )}

            {user ? (
              <Link
                to="/dashboard"
                className="text-[10px] uppercase tracking-[0.2em] font-semibold text-[#1F140A]/80 hover:text-honey transition-colors"
              >
                {isEl ? 'Ημερολόγιο' : 'Journal'}
              </Link>
            ) : (
              <Link
                to="/login"
                className="text-[10px] uppercase tracking-[0.2em] font-semibold text-[#1F140A]/80 hover:text-honey transition-colors"
              >
                {isEl ? 'Σύνδεση' : 'Sign In'}
              </Link>
            )}

            {onOpenCart && (
              <button
                type="button"
                onClick={onOpenCart}
                className="relative p-2 text-[#1F140A]/80 hover:text-honey transition-colors"
                aria-label="Shopping Cart"
              >
                <ShoppingCart size={18} />
                {cartItemsCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 bg-[#140E08] text-honey text-[9px] font-bold w-4 h-4 flex items-center justify-center">
                    {cartItemsCount}
                  </span>
                )}
              </button>
            )}

            {activeSection === 'home' ? (
              <a
                href="#pricing"
                className="bg-[#140E08] text-[#FAF7F0] hover:bg-honey hover:text-[#140E08] px-5 py-2.5 text-[10px] uppercase tracking-[0.2em] font-semibold transition-colors"
              >
                {isEl ? 'Υιοθεσία' : 'Adopt a Hive'}
              </a>
            ) : (
              <Link
                to={activeSection === 'cellar' ? '/#pricing' : '/buy-honey'}
                className="bg-[#140E08] text-[#FAF7F0] hover:bg-honey hover:text-[#140E08] px-5 py-2.5 text-[10px] uppercase tracking-[0.2em] font-semibold transition-colors"
              >
                {activeSection === 'cellar'
                  ? isEl ? 'Αναδοχή Κυψέλης' : 'Adopt a Hive'
                  : isEl ? 'Η Κάβα' : 'Visit Cellar'}
              </Link>
            )}
          </div>

          {/* Mobile Bar Right Controls */}
          <div className="flex md:hidden items-center gap-2.5">
            <div className="flex border border-[#2A1B0A]/20 rounded-none overflow-hidden text-[10px] uppercase tracking-widest font-semibold">
              <button
                type="button"
                onClick={() => setLanguage('en')}
                className={`px-2 py-1 ${!isEl ? 'bg-[#140E08] text-honey' : 'text-[#1F140A]/70'}`}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => setLanguage('el')}
                className={`px-2 py-1 border-l border-[#2A1B0A]/20 ${isEl ? 'bg-[#140E08] text-honey' : 'text-[#1F140A]/70'}`}
              >
                ΕΛ
              </button>
            </div>

            {onOpenCart && (
              <button
                type="button"
                onClick={onOpenCart}
                className="relative p-2 text-[#1F140A] hover:text-honey transition-colors"
                aria-label="Shopping Cart"
              >
                <ShoppingCart size={19} />
                {cartItemsCount > 0 && (
                  <span className="absolute top-0.5 right-0.5 bg-[#140E08] text-honey text-[9px] font-bold w-4 h-4 flex items-center justify-center">
                    {cartItemsCount}
                  </span>
                )}
              </button>
            )}

            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="p-2 text-[#1F140A] hover:text-honey transition-colors"
              aria-label="Toggle navigation"
            >
              {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>
      </header>

      {/* ── Mobile Full-Screen Editorial Drawer ── */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 top-[6.25rem] bg-hive-bg z-40 md:hidden flex flex-col justify-between px-6 py-8 border-t border-[#2A1B0A]/15 overflow-y-auto">
          <div className="space-y-1">
            <div className="text-[9px] uppercase tracking-[0.28em] text-[#7D623C] font-semibold pb-3 border-b border-[#2A1B0A]/12">
              {isEl ? 'Περιήγηση Κτήματος' : 'Estate Navigation'}
            </div>

            <Link
              to="/"
              onClick={() => setMobileMenuOpen(false)}
              className="block font-display text-2xl text-[#1F140A] hover:text-honey py-3 border-b border-[#2A1B0A]/10"
            >
              {isEl ? '01 · Αναδοχή Κυψέλης' : '01 · Hive Guardianship'}
            </Link>
            <Link
              to="/buy-honey"
              onClick={() => setMobileMenuOpen(false)}
              className="block font-display text-2xl text-honey hover:text-[#1F140A] py-3 border-b border-[#2A1B0A]/10"
            >
              {isEl ? '02 · Κάβα Μονής Σοδειάς' : '02 · Single-Batch Cellar'}
            </Link>
            <Link
              to="/#nomadic-calendar"
              onClick={() => setMobileMenuOpen(false)}
              className="block font-display text-2xl text-[#1F140A] hover:text-honey py-3 border-b border-[#2A1B0A]/10"
            >
              {isEl ? '03 · Νομαδικός Άτλας' : '03 · Nomadic Atlas'}
            </Link>
            <Link
              to="/verify"
              onClick={() => setMobileMenuOpen(false)}
              className="block font-display text-2xl text-[#1F140A] hover:text-honey py-3 border-b border-[#2A1B0A]/10"
            >
              {isEl ? '04 · Μητρώο Παρτίδων' : '04 · Batch Lab Registry'}
            </Link>
            <Link
              to="/wholesale"
              onClick={() => setMobileMenuOpen(false)}
              className="block font-display text-2xl text-[#1F140A] hover:text-honey py-3 border-b border-[#2A1B0A]/10"
            >
              {isEl ? '05 · Χονδρική & Εξαγωγές B2B' : '05 · Wholesale & Export'}
            </Link>
            {onOpenConcierge && (
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenConcierge();
                }}
                className="w-full text-left font-display text-2xl text-[#1F140A] hover:text-honey py-3 border-b border-[#2A1B0A]/10 flex items-center justify-between"
              >
                <span>{isEl ? '06 · Οδηγός Ποικιλιών' : '06 · Varietal Guide'}</span>
                <ArrowRight size={16} className="text-honey" />
              </button>
            )}
          </div>

          <div className="space-y-3 pt-8">
            <Link
              to="/#pricing"
              onClick={() => setMobileMenuOpen(false)}
              className="block w-full py-3.5 bg-[#140E08] text-honey text-center text-[11px] uppercase tracking-[0.2em] font-semibold"
            >
              {isEl ? 'Υιοθεσία Κυψέλης — Από 140€/έτος' : 'Adopt a Hive — From €140/yr'}
            </Link>
            <div className="grid grid-cols-2 gap-3">
              {user ? (
                <Link
                  to="/dashboard"
                  onClick={() => setMobileMenuOpen(false)}
                  className="py-3 border border-[#2A1B0A]/25 text-center text-[10px] uppercase tracking-widest font-semibold text-[#1F140A]"
                >
                  {isEl ? 'Ημερολόγιο' : 'Journal'}
                </Link>
              ) : (
                <Link
                  to="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="py-3 border border-[#2A1B0A]/25 text-center text-[10px] uppercase tracking-widest font-semibold text-[#1F140A]"
                >
                  {isEl ? 'Σύνδεση' : 'Sign In'}
                </Link>
              )}
              {profile?.role === 'admin' ? (
                <Link
                  to="/admin"
                  onClick={() => setMobileMenuOpen(false)}
                  className="py-3 border border-honey/40 bg-honey/10 text-center text-[10px] uppercase tracking-widest font-semibold text-honey"
                >
                  Admin
                </Link>
              ) : (
                <Link
                  to="/buy-honey"
                  onClick={() => setMobileMenuOpen(false)}
                  className="py-3 border border-[#2A1B0A]/25 text-center text-[10px] uppercase tracking-widest font-semibold text-[#1F140A]"
                >
                  {isEl ? 'Κάβα' : 'Cellar'}
                </Link>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
