import React from 'react';
import { Link } from 'react-router-dom';
import {
  Package,
  Truck,
  MapPin,
  Calendar,
  ChevronRight,
  ArrowLeft,
  ShieldAlert,
  Info
} from 'lucide-react';
import { useAuth } from '../lib/useAuth';
import { useHiveData, useSiteConfig } from '../lib/useHiveData';
import Footer from '../components/Footer';

export default function Harvest() {
  const { profile } = useAuth();
  const { hives } = useHiveData();
  const { config } = useSiteConfig();

  if (config?.maintenanceMode && profile?.role !== 'admin') {
    return (
      <div className="min-h-screen bg-[#140E08] flex items-center justify-center p-6 text-center">
        <div className="max-w-md space-y-6">
          <ShieldAlert className="w-16 h-16 text-honey mx-auto" strokeWidth={1.25} />
          <div className="space-y-3">
            <h2 className="font-display text-4xl text-white tracking-tight">Apiary Maintenance</h2>
            <p className="text-[10px] uppercase tracking-[0.26em] font-semibold text-honey">
              Harvest Schedule Updating
            </p>
            <p className="text-sm text-[#FAF7F0]/70 leading-relaxed">
              We are updating the seasonal harvest schedules. Access will be restored shortly.
            </p>
          </div>
        </div>
      </div>
    );
  }

  const selectedHiveId = profile?.subscribedHives?.[0];
  const activeHive = hives.find((h) => h.id === selectedHiveId);

  const currentHarvestName =
    profile?.customHoneyName || activeHive?.activeHarvest || config?.globalHarvestName || 'Spring Wildflower';
  const currentHarvestDate =
    profile?.userHarvestStatus || activeHive?.nextHarvestDate || config?.globalHarvestDate || 'April - May';

  const harvests = [
    {
      id: 'current',
      name: currentHarvestName,
      period: `Estimated Phase: ${currentHarvestDate}`,
      delivery: 'Shipping: Seasonal Flow',
      status: 'upcoming',
      description: 'Your primary nomadic yield, following the seasonal bloom cycles across Laconia.',
      varietal: activeHive?.beeSpecies || 'Mani Wildflower',
    },
    {
      id: 'summer',
      name: 'Summer Thyme',
      period: 'Harvest: July - August',
      delivery: 'Shipping: September',
      status: 'pending',
      description: 'Aromatic honey from high-altitude coastal wild thyme slopes.',
      varietal: 'Pure Greek Thyme',
    },
    {
      id: 'autumn',
      name: 'Autumn Pine',
      period: 'Harvest: October - November',
      delivery: 'Shipping: December',
      status: 'pending',
      description: 'Dark forest honeydew with restrained sweetness and high mineral content.',
      varietal: 'Black Pine Resin',
    },
  ];

  return (
    <div className="min-h-screen bg-hive-bg text-[#3A291C] font-body selection:bg-honey selection:text-[#140E08] flex flex-col">
      <header className="border-b border-[#2A1B0A]/12 bg-hive-bg/95 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 sm:h-20 flex items-center justify-between w-full">
          <div className="flex items-center gap-3 sm:gap-5">
            <Link
              to="/dashboard"
              className="p-2 border border-[#2A1B0A]/15 bg-white hover:border-[#140E08] transition-colors text-[#1F140A]"
              aria-label="Back to Apiary Journal"
            >
              <ArrowLeft size={16} />
            </Link>
            <Link to="/" className="font-display text-xl sm:text-2xl tracking-wide text-[#1F140A]">
              Oikonomakos{' '}
              <span className="font-body text-[10px] uppercase tracking-[0.2em] text-[#8C5E14] font-semibold ml-1">
                · Harvest Schedule
              </span>
            </Link>
          </div>

          <div className="px-3 py-1.5 bg-white border border-[#2A1B0A]/15 text-[9px] uppercase font-semibold text-[#1F140A] tracking-[0.2em]">
            Active Schedule
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-10 sm:py-16 w-full flex-1">
        <div className="mb-10 sm:mb-14 text-center space-y-3">
          <p className="text-[10px] uppercase tracking-[0.28em] text-[#8C5E14] font-semibold">
            Seasonal Allocation Registry
          </p>
          <h1 className="font-display text-3xl sm:text-5xl text-[#1F140A]">
            Harvest {config?.harvestSeason || 'Timeline'}
          </h1>
          <p className="text-xs sm:text-sm text-[#3A291C] max-w-lg mx-auto leading-relaxed">
            {config?.siteWideHarvestDescription ||
              'Our colonies follow the seasonal bloom elevations across Laconia. Below is the extraction and shipping schedule for your allocation.'}
          </p>
        </div>

        {!profile?.shippingAddress && (
          <div className="mb-8 sm:mb-12 bg-white border border-[#8C5E14]/40 p-5 sm:p-7 flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-4 text-left">
              <div className="w-11 h-11 border border-[#2A1B0A]/15 bg-hive-bg flex items-center justify-center shrink-0">
                <MapPin className="text-[#8C5E14] w-5 h-5" />
              </div>
              <div className="space-y-1">
                <p className="text-xs font-semibold text-[#1F140A] uppercase tracking-[0.18em]">
                  Shipping Address Required
                </p>
                <p className="text-xs text-[#3A291C] leading-relaxed">
                  We require a verified delivery address before dispatching your upcoming harvest jars.
                </p>
              </div>
            </div>
            <Link
              to="/settings"
              className="w-full md:w-auto px-7 py-3.5 bg-[#140E08] text-[#FAF7F0] text-[10px] uppercase tracking-[0.2em] font-semibold hover:bg-honey hover:text-[#140E08] transition-colors flex items-center justify-center gap-2 shrink-0"
            >
              Update Shipping Address <ChevronRight size={14} />
            </Link>
          </div>
        )}

        <div className="space-y-6">
          {harvests.map((harvest) => (
            <div
              key={harvest.id}
              className={`bg-white border p-6 sm:p-8 transition-colors ${
                harvest.status === 'upcoming' ? 'border-[#140E08]' : 'border-[#2A1B0A]/15 opacity-90'
              }`}
            >
              <div className="flex flex-col lg:flex-row gap-8 sm:gap-10">
                <div className="lg:w-1/3 space-y-5">
                  <div className="space-y-2">
                    <div>
                      {harvest.status === 'upcoming' ? (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-honey/10 border border-[#8C5E14]/35 text-[#8C5E14] text-[9px] font-semibold uppercase tracking-[0.2em]">
                          <span className="w-1.5 h-1.5 bg-honey" /> Next In Cycle
                        </span>
                      ) : (
                        <span className="inline-block px-2.5 py-1 bg-hive-bg border border-[#2A1B0A]/15 text-[#7D623C] text-[9px] font-semibold uppercase tracking-[0.2em]">
                          Scheduled
                        </span>
                      )}
                    </div>
                    <h2 className="text-3xl font-display text-[#1F140A]">{harvest.name}</h2>
                    <p className="text-[10px] text-[#8C5E14] font-semibold uppercase tracking-[0.2em]">
                      {harvest.varietal}
                    </p>
                  </div>

                  <div className="space-y-3 text-xs text-[#3A291C]">
                    <div className="flex items-center gap-3">
                      <Calendar size={15} className="text-[#8C5E14]" />
                      <span>{harvest.period}</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <Truck size={15} className="text-[#8C5E14]" />
                      <span className="font-medium">{harvest.delivery}</span>
                    </div>
                  </div>
                </div>

                <div className="flex-1 lg:border-l lg:border-[#2A1B0A]/12 lg:pl-10 flex flex-col justify-between">
                  <div className="space-y-4">
                    <p className="text-sm text-[#3A291C] leading-relaxed">{harvest.description}</p>
                    <div className="p-4 bg-hive-bg border border-[#2A1B0A]/12 flex items-start gap-3">
                      <Info size={14} className="text-[#8C5E14] mt-0.5 shrink-0" />
                      <p className="text-xs text-[#3A291C] leading-relaxed">
                        Production schedule estimates reflect current colony scale weights and seasonal flora conditions.
                      </p>
                    </div>
                  </div>

                  <div className="mt-8 space-y-3">
                    <div className="flex justify-between text-[9px] font-semibold uppercase tracking-[0.2em] text-[#7D623C]">
                      <span>Bloom</span>
                      <span>Extraction</span>
                      <span>Bottling</span>
                      <span>Transit</span>
                    </div>
                    <div className="h-[3px] w-full bg-[#2A1B0A]/12 relative">
                      <div
                        className={`h-full bg-[#140E08] transition-all duration-700 ${
                          harvest.status === 'upcoming' ? 'w-[25%]' : 'w-0'
                        }`}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-12 bg-[#140E08] text-[#FAF7F0] border border-honey/25 p-8 sm:p-10 text-center space-y-4">
          <Package className="w-8 h-8 text-honey mx-auto" />
          <h3 className="text-2xl font-display text-white">Seasonal Bottling &amp; Dispatch</h3>
          <p className="text-sm text-[#FAF7F0]/75 max-w-lg mx-auto leading-relaxed">
            Every harvest allocation is extracted cold, bottled in glass in Sparta, and dispatched with courier tracking once packaged.
          </p>
          <div className="pt-2">
            <Link
              to="/settings"
              className="text-[10px] uppercase tracking-[0.24em] text-honey font-semibold hover:text-white transition-colors underline underline-offset-4"
            >
              Verify Delivery Settings
            </Link>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
