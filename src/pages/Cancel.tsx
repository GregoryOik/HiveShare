import React from 'react';
import { XCircle, ShoppingCart } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Cancel() {
  return (
    <div className="min-h-screen bg-hive-bg text-[#1F140A] font-body flex items-center justify-center p-6">
      <div className="max-w-md w-full bg-white border border-[#2A1B0A]/15 p-8 sm:p-12 text-center space-y-6">
        <div className="w-12 h-12 mx-auto bg-hive-bg border border-[#2A1B0A]/15 flex items-center justify-center">
          <XCircle className="w-6 h-6 text-[#8C5E14]" />
        </div>

        <div className="space-y-3">
          <h1 className="font-display text-3xl sm:text-4xl text-[#1F140A]">Checkout Cancelled</h1>
          <p className="text-sm text-[#3A291C] leading-relaxed">
            Your guardianship selection has not been billed. You may return to complete your registration whenever you are ready.
          </p>
        </div>

        <div className="pt-4 flex flex-col gap-4">
          <Link
            to="/membership"
            className="inline-flex items-center justify-center gap-2 bg-[#140E08] text-[#FAF7F0] px-8 py-4 text-[10px] uppercase tracking-[0.2em] font-semibold hover:bg-honey hover:text-[#140E08] transition-colors"
          >
            <ShoppingCart className="w-4 h-4" />
            Return to Guardianship Plans
          </Link>
          <Link
            to="/dashboard"
            className="text-[10px] uppercase tracking-[0.2em] text-[#7D623C] hover:text-[#1F140A] transition-colors font-semibold"
          >
            Back to Apiary Journal
          </Link>
        </div>
      </div>
    </div>
  );
}
