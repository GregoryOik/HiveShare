import React, { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function CookieConsent() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const consent = localStorage.getItem('hiveshare_cookie_consent');
    if (!consent) {
      const timer = setTimeout(() => setVisible(true), 1500);
      return () => clearTimeout(timer);
    }
  }, []);

  const acceptAll = () => {
    localStorage.setItem('hiveshare_cookie_consent', 'all');
    setVisible(false);
  };

  const acceptEssential = () => {
    localStorage.setItem('hiveshare_cookie_consent', 'essential');
    setVisible(false);
  };

  if (!visible) return null;

  return (
    <div className="fixed bottom-0 left-0 right-0 z-[9999] p-4 animate-in slide-in-from-bottom duration-500">
      <div className="max-w-4xl mx-auto bg-white border border-[#2A1B0A]/20 shadow-xl p-6">
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1">
            <h3 className="text-xs uppercase tracking-[0.22em] font-semibold text-[#1F140A] mb-2">
              Cookie &amp; Privacy Notice
            </h3>
            <p className="text-xs text-[#3A291C] leading-relaxed mb-4">
              We use essential cookies to maintain session authentication and remember your language preference, along with analytics cookies to measure site performance. Review our{' '}
              <Link to="/privacy" className="text-[#8C5E14] underline underline-offset-4 hover:text-[#1F140A]">
                Privacy Policy
              </Link>.
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={acceptAll}
                className="bg-[#140E08] text-[#FAF7F0] hover:bg-honey hover:text-[#140E08] px-6 py-2.5 text-[10px] uppercase tracking-[0.2em] font-semibold transition-colors"
              >
                Accept All
              </button>
              <button
                type="button"
                onClick={acceptEssential}
                className="bg-white border border-[#2A1B0A]/25 text-[#1F140A] hover:border-[#140E08] px-6 py-2.5 text-[10px] uppercase tracking-[0.2em] font-semibold transition-colors"
              >
                Essential Only
              </button>
            </div>
          </div>
          <button
            type="button"
            onClick={acceptEssential}
            className="text-[#7D623C] hover:text-[#1F140A] transition-colors shrink-0 p-1"
            aria-label="Close cookie banner"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
