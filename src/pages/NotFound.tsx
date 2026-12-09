import React from 'react';
import { Link } from 'react-router-dom';
import { Compass, ArrowLeft } from 'lucide-react';
import { useLanguage } from '../lib/useLanguage';
import SiteHeader from '../components/SiteHeader';
import Footer from '../components/Footer';

export default function NotFound() {
  const { language } = useLanguage();
  const isEl = language === 'el';

  return (
    <div className="min-h-screen bg-hive-bg text-[#1F140A] font-body flex flex-col">
      <SiteHeader />

      <main className="flex-1 flex items-center justify-center p-6">
        <div className="max-w-lg w-full bg-white border border-[#2A1B0A]/15 p-10 sm:p-14 text-center space-y-8">
          <div className="space-y-4">
            <div className="font-display text-7xl sm:text-8xl font-light text-[#1F140A] tracking-tight select-none">
              404
            </div>
            <div className="w-12 h-[1px] bg-honey mx-auto" />
            <h1 className="font-display text-3xl sm:text-4xl text-[#1F140A] font-normal tracking-wide">
              {isEl ? 'Η Σελίδα δεν Βρέθηκε' : 'Colony Not Found'}
            </h1>
            <p className="text-[#3A291C] text-sm leading-relaxed max-w-md mx-auto">
              {isEl
                ? 'Η διαδρομή που αναζητάτε δεν αντιστοιχεί σε κάποιο από τα μελισσοκομεία μας στη Λακωνία. Επιστρέψτε για να δείτε τις ενεργές σοδειές.'
                : 'The destination you requested does not correspond to an active apiary route in Laconia. Return to explore our current single-origin harvests.'}
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <Link
              to="/"
              className="w-full sm:w-auto px-7 py-3.5 bg-[#140E08] text-[#FAF7F0] hover:bg-honey hover:text-[#140E08] text-[10px] uppercase tracking-[0.2em] font-semibold transition-colors flex items-center justify-center gap-2"
            >
              <ArrowLeft size={13} /> {isEl ? 'Επιστροφή στο Κτήμα' : 'Return to Estate'}
            </Link>
            <Link
              to="/buy-honey"
              className="w-full sm:w-auto px-7 py-3.5 border border-[#2A1B0A]/25 text-[#1F140A] hover:border-[#140E08] text-[10px] uppercase tracking-[0.2em] font-semibold transition-colors flex items-center justify-center gap-2"
            >
              <Compass size={13} className="text-[#8C5E14]" /> {isEl ? 'Κάβα Μονής Σοδειάς' : 'Single-Batch Cellar'}
            </Link>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
