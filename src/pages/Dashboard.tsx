import React, { useState, useEffect } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { 
  Activity, 
  Settings, 
  MapPin, 
  Calendar, 
  Camera, 
  Package, 
  ArrowRight, 
  Award, 
  RefreshCw,
  StickyNote,
  LogOut,
  Star,
  Crown,
  Lock,
  Clock,
  AlertTriangle,
  ShieldAlert,
  Image as ImageIcon,
  CheckCircle,
  AlertCircle,
  ArrowLeft,
  Radio,
  User as UserIcon,
  Trash2,
  Key,
  CalendarDays,
  ExternalLink,
  ChevronRight,
  ShieldX,
  UserMinus,
  X,
  Users,
  Download
} from 'lucide-react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Cell
} from 'recharts';
import { useAuth } from '../lib/useAuth';
import { useHiveData, useSiteConfig } from '../lib/useHiveData';
import Footer from '../components/Footer';
import OnboardingStepper from '../components/OnboardingStepper';
import { jsPDF } from 'jspdf';
import CertificateModal from '../components/CertificateModal';

export default function Dashboard() {
  const { user, profile, logout } = useAuth();
  const { hives, loading, claimRandomHive } = useHiveData();
  const { config } = useSiteConfig();
  const [selectedHiveId, setSelectedHiveId] = useState<string>('');
  const [isGeneratingPDF, setIsGeneratingPDF] = useState(false);
  const [showCertModal, setShowCertModal] = useState(false);
  const [isAutoAssigning, setIsAutoAssigning] = useState(false);
  const [showTour, setShowTour] = useState(false);
  const [tourStep, setTourStep] = useState(0);
  const [activeTab, setActiveTab] = useState<'main' | 'settings' | 'harvest' | 'apiary'>('main');
  const [settingsStep, setSettingsStep] = useState<'overview' | 'security' | 'danger'>('overview');

  const { updateProfile, updatePassword, deleteAccount } = useAuth();

  // Redirect if not logged in
  if (!user && !loading) return <Navigate to="/login" />;

  // Maintenance Mode Interceptor
  if (config?.maintenanceMode && profile?.role !== 'admin') {
    return (
      <div className="min-h-screen bg-[#0A0704] flex items-center justify-center p-6 text-center">
        <div className="max-w-md space-y-8 animate-in fade-in zoom-in duration-1000">
           <div className="relative inline-block">
             <ShieldAlert className="w-20 h-20 text-honey relative z-10 mx-auto" strokeWidth={1} />
           </div>
           <div className="space-y-4">
             <h2 className="font-display text-4xl text-white tracking-tight">Apiary Maintenance</h2>
             <p className="text-[10px] uppercase tracking-[0.3em] font-bold text-honey">Scheduled Apiary Synchronization</p>
             <p className="text-sm text-white/50 leading-relaxed font-sans">
               We are currently performing routine apiary synchronization. Your colony data is safe and live telemetry will resume momentarily.
             </p>
           </div>
           <div className="pt-8 border-t border-white/5">
             <div className="inline-flex items-center gap-2 group cursor-wait">
               <RefreshCw size={14} className="text-honey animate-spin" />
               <span className="text-[9px] uppercase tracking-widest text-honey/60 font-bold">Synchronizing...</span>
             </div>
           </div>
        </div>
      </div>
    );
  }

  // Initial hive selection
  useEffect(() => {
    if (hives.length > 0 && !selectedHiveId) {
      const activeId = profile?.subscribedHives?.[0] || hives[0].id;
      setSelectedHiveId(activeId);
    }
  }, [hives, selectedHiveId, profile]);

  // Auto-assignment failsafe
  useEffect(() => {
    const attemptAutoAssign = async () => {
      if (!loading && profile?.tier && profile.tier !== 'none' && (!profile.subscribedHives || profile.subscribedHives.length === 0) && !isAutoAssigning) {
        setIsAutoAssigning(true);
        try {
          await claimRandomHive(profile.tier as 'starter' | 'premium');
        } catch (err) {
          console.error('[Dashboard] Auto-assignment failed:', err);
        } finally {
          setIsAutoAssigning(false);
        }
      }
    };
    attemptAutoAssign();
  }, [loading, profile, claimRandomHive, isAutoAssigning]);

  useEffect(() => {
    if (profile && profile.hasSeenTour === false) {
      setShowTour(true);
    }
  }, [profile]);

  const downloadCertificate = (hiveId: string) => {
    setIsGeneratingPDF(true);
    const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });
    const userName = (profile?.customLabel || user?.displayName || user?.email || 'Valued Guardian').toUpperCase();
    const date = new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
    const serial = `GR-SP-600-${hiveId}-${Math.random().toString(36).substr(2, 4).toUpperCase()}`;

    // 1. Background Layer (Luminous Ivory / Light Parchment)
    doc.setFillColor(252, 248, 240); // Soft Ivory
    doc.rect(0, 0, 297, 210, 'F');

    // 2. Subtle Radiance Pattern (Circular subtle honey glows)
    doc.setDrawColor(200, 134, 10, 0.05);
    for (let i = 0; i < 300; i += 40) {
      for (let j = 0; j < 220; j += 40) {
        doc.circle(i, j, 30, 'S');
      }
    }

    // 3. Taygetos Silhouette (Subtle Grey/Gold)
    doc.setDrawColor(180, 160, 140, 0.2); 
    doc.setLineWidth(0.2);
    doc.moveTo(0, 210);
    doc.lineTo(40, 160);
    doc.lineTo(90, 185);
    doc.lineTo(160, 145);
    doc.lineTo(220, 180);
    doc.lineTo(260, 155);
    doc.lineTo(297, 210);
    doc.stroke();

    // 4. Elite Gold Border
    doc.setDrawColor(180, 130, 40); // Rich Gold
    doc.setLineWidth(2);
    doc.rect(7, 7, 283, 196); // Bold outer
    doc.setLineWidth(0.3);
    doc.rect(10, 10, 277, 190); // Delicate inner

    // 5. Header Section
    doc.setTextColor(140, 100, 30); // Darker Gold/Brown
    doc.setFont('times', 'bold');
    doc.setFontSize(26);
    doc.text('HiveShare', 148.5, 30, { align: 'center', charSpace: 5 });
    
    doc.setFontSize(14);
    doc.text('OFFICIAL CERTIFICATE OF ADOPTION', 148.5, 42, { align: 'center', charSpace: 3 });
    doc.setFontSize(9);
    doc.setFont('times', 'normal');
    doc.setTextColor(100, 80, 40);
    doc.text('BEEHIVE CO-OWNERSHIP PROGRAM • MANI, GREECE', 148.5, 48, { align: 'center', charSpace: 1 });

    // 6. Main Proclamation
    doc.setTextColor(40, 30, 20); // Deep Walnut
    doc.setFontSize(16);
    doc.text('This is to certify that', 148.5, 70, { align: 'center' });
    
    doc.setTextColor(180, 130, 40);
    doc.setFontSize(42);
    doc.setFont('times', 'bold');
    doc.text(userName, 148.5, 92, { align: 'center' });

    doc.setTextColor(40, 30, 20);
    doc.setFont('times', 'normal');
    doc.setFontSize(15);
    doc.text(`is an official co-owner of a honeybee colony in Laconia, Greece, for the 2026 season.`, 148.5, 108, { align: 'center' });

    // 7. Engineering / IoT Station (Light Theme)
    doc.setFillColor(245, 235, 220); // Muted beige
    doc.rect(40, 120, 217, 35, 'F');
    doc.setDrawColor(180, 130, 40, 0.4);
    doc.rect(40, 120, 217, 35, 'S');

    doc.setFontSize(9);
    doc.setTextColor(100, 80, 40);
    doc.setFont('times', 'bold');
    doc.text('TECHNICAL_SPECIFICATIONS_&_IOT_NODE_DATA', 148.5, 126, { align: 'center' });

    doc.setTextColor(60, 50, 40);
    doc.setFont('times', 'normal');
    doc.setFontSize(9);
    const techLeft = 55;
    const techRight = 165;
    doc.text(`HIVE ID: ${serial}`, techLeft, 136);
    doc.text(`LOCATION: Sparta, Peloponnese (37.0745° N, 22.4303° E)`, techLeft, 144);
    doc.text(`HARDWARE: NB-IoT Telemetry System Enabled`, techRight, 136);
    doc.text(`COLONY TYPE: Apis Mellifera Cecropia (Greek Bee)`, techRight, 144);

    // 8. The Impact Statement
    doc.setTextColor(80, 70, 60);
    doc.setFontSize(10);
    const impactText = "By holding this certificate, you are actively protecting 30,000 pollinators and supporting sustainable, nomadic apiculture in the Greek highlands. Your contribution ensures the survival of the local ecosystem and the production of 100% unadulterated, premium honey.";
    const splitImpact = doc.splitTextToSize(impactText, 210);
    doc.text(splitImpact, 148.5, 168, { align: 'center' });

    // 9. Signature Block
    doc.setDrawColor(180, 130, 40, 0.6);
    doc.setLineWidth(0.4);
    
    // Left: Founder
    doc.line(40, 192, 120, 192);
    doc.setTextColor(40, 30, 20);
    doc.setFont('times', 'italic');
    doc.setFontSize(13);
    doc.text('Gregory Oikonomakos', 80, 187, { align: 'center' });
    doc.setFont('times', 'normal');
    doc.setFontSize(8);
    doc.text('FOUNDER & LEAD ENGINEER', 80, 197, { align: 'center', charSpace: 1 });

    // Right: Master Apiarist
    doc.line(177, 192, 257, 192);
    doc.setTextColor(40, 30, 20);
    doc.setFont('times', 'italic');
    doc.setFontSize(13);
    doc.text('Petros Oikonomakos', 217, 187, { align: 'center' });
    doc.setFont('times', 'normal');
    doc.setFontSize(8);
    doc.text('MASTER APIARIST (30+ YEARS EXPERIENCE)', 217, 197, { align: 'center', charSpace: 1 });

    doc.save(`HiveShare_Official_Record_${hiveId}.pdf`);
    setIsGeneratingPDF(false);
  };

  if (loading) return (
    <div className="min-h-screen bg-hive-bg text-[#1F140A] flex flex-col items-center justify-center p-6 text-center">
      <div className="w-10 h-10 border-2 border-honey/25 border-t-honey rounded-full animate-spin mb-5"></div>
      <div className="font-display text-2xl text-[#1F140A] mb-2 tracking-wide">
        Oikonomakos <span className="font-body text-[10px] uppercase tracking-[0.22em] text-[#8C5E14] font-semibold ml-1.5">· Apiary Journal</span>
      </div>
      <div className="text-[10px] uppercase tracking-[0.25em] text-[#7D623C] font-semibold">
        Connecting to apiary telemetry in Mani...
      </div>
    </div>
  );

  const activeHive = hives.find(h => h.id === selectedHiveId) || hives[0];

  if (!activeHive) {
    const isSubscriber = !!profile?.tier;
    return (
      <div className="min-h-screen bg-hive-bg flex flex-col font-body selection:bg-honey selection:text-[#140E08]">
        <header className="border-b border-[#2A1B0A]/12 bg-hive-bg/95 backdrop-blur-md sticky top-0 z-50">
          <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
            <Link to="/" className="font-display text-xl sm:text-2xl tracking-wide text-[#1F140A]">
              Oikonomakos <span className="font-body text-[10px] uppercase tracking-[0.22em] text-[#8C5E14] font-semibold ml-1.5">· Apiary Journal</span>
            </Link>
            <button onClick={logout} className="text-[#7D623C] hover:text-red-700 transition-colors"><LogOut className="w-4 h-4" /></button>
          </div>
        </header>
        <main className="flex-1 flex items-center justify-center p-6">
          <div className="max-w-xl w-full bg-white border border-[#2A1B0A]/15 p-8 sm:p-12 text-center space-y-8">
            {isSubscriber ? (
              <>
                <div className="w-16 h-16 mx-auto border border-[#2A1B0A]/15 flex items-center justify-center bg-hive-bg">
                  <Package className="w-7 h-7 text-[#8C5E14]" />
                </div>
                <div className="space-y-3">
                  <h1 className="font-display text-3xl sm:text-4xl text-[#1F140A]">{config?.dashboardGreeting || 'Greetings, Guardian'}</h1>
                  <p className="text-sm text-[#3A291C] max-w-md mx-auto">We are assigning your colony station in Laconia. Telemetry will appear here shortly.</p>
                </div>
              </>
            ) : (
              <div className="space-y-6">
                <Lock className="w-12 h-12 text-[#8C5E14] mx-auto" />
                <h1 className="font-display text-3xl sm:text-4xl text-[#1F140A]">Membership Inactive</h1>
                <p className="text-sm text-[#3A291C] max-w-md mx-auto leading-relaxed">You do not currently have an active hive guardianship. Select a plan to adopt a colony in Laconia.</p>
                <Link to="/membership" className="inline-block px-8 py-4 bg-[#140E08] text-[#FAF7F0] hover:bg-honey hover:text-[#140E08] font-semibold uppercase tracking-[0.2em] text-[10px] transition-colors">View Guardianship Plans</Link>
              </div>
            )}
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-hive-bg text-[#3A291C] font-body selection:bg-honey selection:text-[#140E08] flex flex-col relative overflow-hidden">
      <header className="border-b border-[#2A1B0A]/12 bg-hive-bg/95 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 sm:h-20 flex items-center justify-between gap-3">
          <Link to="/" className="font-display text-xl sm:text-2xl tracking-wide text-[#1F140A]">
            Oikonomakos <span className="text-[#8C5E14] font-body text-xs sm:text-sm uppercase tracking-[0.2em] ml-1">· Apiary Journal</span>
          </Link>
          <div className="flex items-center gap-2.5 sm:gap-5">
            <div className="flex items-center gap-2 px-2.5 sm:px-3 py-1.5 bg-white border border-[#2A1B0A]/15">
              <div className="w-1.5 h-1.5 bg-honey"></div>
              <span className="text-[9px] uppercase tracking-[0.2em] font-semibold text-[#1F140A]">
                Live Station
              </span>
            </div>
            {profile?.role === 'admin' && (
              <Link
                to="/admin"
                className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 min-h-[36px] bg-honey/10 border border-[#8C5E14]/35 text-[9px] uppercase tracking-[0.2em] text-[#8C5E14] font-semibold hover:bg-[#140E08] hover:text-[#FAF7F0] hover:border-[#140E08] transition-colors whitespace-nowrap"
              >
                <Lock className="w-3 h-3" /> Apiary Console
              </Link>
            )}
            <div className="flex flex-col items-end">
              <span className="text-[8px] sm:text-[9px] uppercase tracking-[0.2em] text-[#7D623C] font-semibold">Colony ID</span>
              <span className="text-xs text-[#1F140A] tracking-wider font-semibold">{profile?.subscribedHives?.[0] || 'ASSIGNING...'}</span>
            </div>
            <button 
              onClick={logout} 
              title="Sign Out" 
              className="text-[#2A1B0A]/40 hover:text-red-500 transition-colors p-2 min-h-[44px] min-w-[44px] flex items-center justify-center -mr-2"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-5 sm:py-10 flex-1 w-full relative z-10">
        {config?.systemAnnouncement && (
          <div className="mb-4 sm:mb-8 bg-white border border-[#8C5E14]/35 p-3.5 sm:p-4 flex items-center gap-3 sm:gap-4">
            <div className="w-7 h-7 border border-[#8C5E14]/30 bg-hive-bg flex items-center justify-center shrink-0">
              <Star size={13} className="text-[#8C5E14]" />
            </div>
            <p className="text-[10px] uppercase tracking-[0.2em] font-semibold text-[#1F140A]">
              {config.systemAnnouncement}
            </p>
          </div>
        )}

        {profile && !profile.shippingAddress && (
          <div className="mb-4 sm:mb-8 bg-honey/5 border border-honey/20 p-4 sm:p-5 rounded-[2px] flex flex-col md:flex-row items-center justify-between gap-4 sm:gap-6 backdrop-blur-sm">
            <div className="flex items-center gap-3 sm:gap-4 text-left">
              <AlertTriangle className="text-honey w-5 h-5 sm:w-6 sm:h-6 shrink-0" />
              <div>
                <p className="text-xs sm:text-sm font-bold text-[#2A1B0A] uppercase tracking-wider">Shipping Address Required</p>
                <p className="text-[11px] sm:text-xs text-[#2A1B0A]/70 leading-relaxed">We need your delivery address to fulfill seasonal honey harvests.</p>
              </div>
            </div>
            <button 
              onClick={() => setActiveTab('settings')} 
              className="w-full md:w-auto px-6 sm:px-8 py-2.5 sm:py-3 min-h-[44px] bg-honey text-[#2A1B0A] text-[10px] uppercase tracking-widest font-bold rounded-xs shrink-0 active:scale-95"
            >
              Update Address
            </button>
          </div>
        )}

        {/* Multi-Hive Mobile Swipeable Strip */}
        {hives.length > 1 && (
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-2 mb-4 -mx-4 px-4 sm:mx-0 sm:px-0">
            <span className="text-[10px] uppercase tracking-[0.22em] text-[#7D623C] shrink-0 font-semibold">Apiaries:</span>
            {hives.map(hive => (
              <button
                key={hive.id}
                onClick={() => setSelectedHiveId(hive.id)}
                className={`px-3.5 py-1.5 min-h-[36px] border text-xs tracking-wider shrink-0 transition-colors ${
                  selectedHiveId === hive.id
                    ? 'bg-[#140E08] text-[#FAF7F0] border-[#140E08] font-medium'
                    : 'bg-white text-[#3A291C] border-[#2A1B0A]/15 hover:border-honey'
                }`}
              >
                #{hive.id} · {hive.location.split(',')[0]}
              </button>
            ))}
          </div>
        )}

        {/* ── LUXURY GUARDIAN WELCOME & QUICK ACTIONS BAR ── */}
        <section className="mb-6 sm:mb-8 bg-white border border-[#2A1B0A]/12 p-5 sm:p-8 relative overflow-hidden">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-5 relative z-10">
            <div className="space-y-1.5">
              <div className="flex items-center gap-2 sm:gap-2.5 flex-wrap">
                <span className="inline-flex items-center gap-2 px-2.5 py-1 bg-honey/10 border border-[#8C5E14]/30 text-[#8C5E14] text-[9px] uppercase tracking-[0.2em] font-semibold">
                  <span className="w-1.5 h-1.5 bg-honey"></span>
                  Live Telemetry
                </span>
                <span className="text-[10px] uppercase tracking-wider text-[#2A1B0A]/60 font-medium">
                  {activeHive.location || 'Laconia, Peloponnese'}
                </span>
                <span className="hidden sm:inline text-honey/50">·</span>
                <span className="inline-block text-[10px] uppercase tracking-[0.22em] text-[#8C5E14] font-semibold">
                  {profile?.tier === 'premium' ? 'Premium Patron' : profile?.tier === 'starter' ? 'Starter Guardian' : 'Apiary Observer'}
                </span>
              </div>
              
              <h1 className="font-display text-2xl sm:text-3xl md:text-4xl text-[#2A1B0A] tracking-tight">
                {config?.dashboardGreeting || `Welcome, ${profile?.customLabel || profile?.fullName || user?.displayName?.split(' ')[0] || user?.email?.split('@')[0] || 'Guardian'}`}
              </h1>
              
              <p className="text-xs sm:text-sm text-[#2A1B0A]/70 max-w-xl font-body leading-relaxed">
                Live sensor telemetry and microclimate records for <span className="text-[#2A1B0A] font-semibold">Colony #{activeHive.id}</span> in the Taygetos highlands.
              </p>
            </div>

            {/* Quick Actions (44px min touch-target mobile pills) */}
            <div className="flex items-center gap-2 sm:gap-2.5 flex-wrap pt-2 md:pt-0 border-t md:border-t-0 border-honey/10">
              <button
                onClick={() => setShowCertModal(true)}
                className="flex items-center gap-2 px-3.5 sm:px-4 py-2.5 min-h-[44px] bg-honey text-[#0C0804] text-[10px] uppercase tracking-widest font-bold rounded-[2px] hover:bg-honey/90 active:scale-95 transition-all shadow-xs"
              >
                <Award size={14} className="shrink-0" />
                <span>Certificate</span>
              </button>

              <Link
                to="/harvest"
                className="flex items-center gap-2 px-3.5 sm:px-4 py-2.5 min-h-[44px] bg-white/70 border border-honey/30 text-[#2A1B0A] text-[10px] uppercase tracking-widest font-bold rounded-[2px] hover:bg-white active:scale-95 transition-all shadow-xs"
              >
                <Package size={14} className="shrink-0 text-honey" />
                <span>Harvests</span>
              </Link>

              <button
                onClick={() => setActiveTab('settings')}
                className="flex items-center gap-2 px-3.5 sm:px-4 py-2.5 min-h-[44px] bg-white/70 border border-honey/30 text-[#2A1B0A] text-[10px] uppercase tracking-widest font-bold rounded-[2px] hover:bg-white active:scale-95 transition-all shadow-xs"
              >
                <Settings size={14} className="shrink-0 text-[#2A1B0A]/60" />
                <span>Settings</span>
              </button>

              <button
                onClick={() => downloadCertificate(activeHive.id)}
                disabled={isGeneratingPDF}
                className="flex items-center gap-1.5 px-3 py-2.5 min-h-[44px] border border-honey/30 text-honey hover:bg-honey/10 text-[10px] uppercase tracking-widest font-bold rounded-[2px] active:scale-95 transition-all"
                title="Direct PDF Export"
              >
                <Download size={14} className="shrink-0" />
                <span className="hidden sm:inline">PDF</span>
              </button>
            </div>
          </div>
        </section>

        <div className="flex flex-col lg:flex-row gap-6 sm:gap-10 lg:gap-12">
          {/* Main Telemetry Content (FIRST on mobile order-1, SECOND on desktop lg:order-2) */}
          <div className="order-1 lg:order-2 flex-1 space-y-6 sm:space-y-8 min-w-0">
            {/* Primary Hive Weight & Vitality HUD Card */}
            <section className="relative p-6 sm:p-10 md:p-12 border border-[#2A1B0A]/15 bg-white overflow-hidden text-center">
              <div className="relative z-10">
                {/* HUD Top Bar */}
                <div className="flex items-center justify-between pb-4 sm:pb-5 mb-4 sm:mb-6 border-b border-[#2A1B0A]/12 flex-wrap gap-2 text-left">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] uppercase tracking-[0.25em] font-semibold text-[#8C5E14]">
                      Colony Station #{activeHive.id}
                    </span>
                    <span className="text-[9px] uppercase tracking-[0.18em] text-[#7D623C] font-medium hidden sm:inline">
                      · 37.07° N, 22.43° E
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    {activeHive.iotActive ? (
                      <span className="inline-flex items-center gap-2 px-2.5 py-1 bg-honey/10 border border-[#8C5E14]/30 text-[#8C5E14] text-[9px] uppercase tracking-[0.2em] font-semibold">
                        <span className="w-1.5 h-1.5 bg-honey"></span>
                        Live Telemetry
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-hive-bg border border-[#2A1B0A]/15 text-[#7D623C] text-[9px] uppercase tracking-[0.2em] font-medium">
                        Cached Telemetry
                      </span>
                    )}
                    {activeHive.lastSyncTimestamp && (
                      <span className="text-[9px] uppercase tracking-[0.2em] text-[#7D623C] hidden md:inline">
                        {new Date(activeHive.lastSyncTimestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    )}
                  </div>
                </div>

                {/* Weight Big Hero Number */}
                <div className="my-2 sm:my-4">
                  <div className="text-[10px] uppercase tracking-[0.3em] font-sans text-honey font-bold mb-2">
                    Live Colony Weight
                  </div>
                  <h2 className="font-display text-6xl sm:text-7xl md:text-8xl text-[#1F140A] tracking-tight">
                    {activeHive.weight.toFixed(1)}
                    <span className="text-2xl sm:text-3xl md:text-4xl font-sans text-[#8C5E14] font-light ml-2">kg</span>
                  </h2>
                  <p className="text-[11px] sm:text-xs text-[#2A1B0A]/60 font-body mt-2 max-w-sm mx-auto">
                    Continuous load-cell sensor telemetry tracking honey reserve accumulation.
                  </p>
                </div>

                {/* 4 Sensor Dials - High Contrast Luxury Cards */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4 md:gap-6 pt-6 sm:pt-8 mt-6 sm:mt-8 border-t border-[#2A1B0A]/12">
                  <div className="p-4 sm:p-5 bg-hive-bg border border-[#2A1B0A]/12 text-center space-y-1.5">
                    <div className="text-[9px] uppercase tracking-[0.2em] text-[#7D623C] font-semibold">Brood Temp</div>
                    <div className="font-display text-2xl sm:text-3xl text-[#1F140A]">{activeHive.temp}°C</div>
                    <div className="text-[10px] text-[#7D623C] font-body">Optimal 34-36°C</div>
                  </div>

                  <div className="p-4 sm:p-5 bg-hive-bg border border-[#2A1B0A]/12 text-center space-y-1.5">
                    <div className="text-[9px] uppercase tracking-[0.2em] text-[#7D623C] font-semibold">Humidity</div>
                    <div className="font-display text-2xl sm:text-3xl text-[#1F140A]">{activeHive.humidity}%</div>
                    <div className="text-[10px] text-[#7D623C] font-body">Internal Ambient</div>
                  </div>

                  <div className="p-4 sm:p-5 bg-hive-bg border border-[#2A1B0A]/12 text-center space-y-1.5">
                    <div className="text-[9px] uppercase tracking-[0.2em] text-[#7D623C] font-semibold">Activity</div>
                    <div className="font-display text-2xl sm:text-3xl text-[#1F140A]">{activeHive.activity}</div>
                    <div className="text-[10px] text-[#7D623C] font-body">Foraging Tempo</div>
                  </div>

                  <div className="p-4 sm:p-5 bg-hive-bg border border-[#2A1B0A]/12 text-center space-y-1.5">
                    <div className="text-[9px] uppercase tracking-[0.2em] text-[#7D623C] font-semibold">Colony Health</div>
                    <div className="font-display text-2xl sm:text-3xl text-[#1F140A]">Optimal</div>
                    <div className="text-[10px] text-[#8C5E14] font-body">Queen Vigorous</div>
                  </div>
                </div>
              </div>
            </section>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
              {/* Growth Analysis */}
              <div className="p-5 sm:p-7 border border-[#2A1B0A]/12 bg-white">
                <div className="text-[10px] uppercase tracking-[0.22em] text-[#8C5E14] font-semibold mb-4 sm:mb-6 flex items-center justify-between flex-wrap gap-2">
                  <div className="flex items-center gap-2">
                    <span>Growth Analysis</span>
                    <div className="w-1.5 h-1.5 bg-honey"></div>
                  </div>
                  <div className="flex items-center gap-2 sm:gap-4 flex-wrap">
                    {activeHive.history && activeHive.history.length > 1 && (
                      <div className="flex flex-col items-end">
                        <span className="text-[9px] text-[#8C5E14] font-semibold uppercase tracking-[0.2em] bg-honey/10 border border-honey/35 px-2.5 py-1 mb-0.5">
                          +{(activeHive.history[activeHive.history.length-1].weight - activeHive.history[0].weight).toFixed(1)}kg Trend
                        </span>
                        <span className="text-[7px] text-[#2A1B0A]/40 uppercase tracking-tighter">
                          Proj. Yield: ~{(activeHive.weight * 0.45).toFixed(1)}kg
                        </span>
                      </div>
                    )}
                    {activeHive.lastSyncTimestamp && (
                      <span className="text-[9px] text-[#7D623C] font-semibold tracking-[0.18em] uppercase">
                        Updated {new Date(activeHive.lastSyncTimestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    )}
                  </div>
                </div>

                <div className="h-56 sm:h-64 relative">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={activeHive.history} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                      <defs>
                        <linearGradient id="colorWeight" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#C8860A" stopOpacity={0.45}/>
                          <stop offset="95%" stopColor="#C8860A" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <Tooltip 
                        content={({ active, payload, label }) => {
                          if (active && payload && payload.length) {
                            return (
                              <div className="bg-[#140E08] border border-honey/40 p-3 sm:p-4 shadow-xl">
                                <p className="text-[9px] uppercase tracking-[0.2em] text-honey/80 mb-1 font-semibold">{label}</p>
                                <p className="text-xl sm:text-2xl font-display text-white">{payload[0].value} <span className="text-xs sm:text-sm text-honey">kg</span></p>
                              </div>
                            );
                          }
                          return null;
                        }}
                      />
                      <Area 
                        type="monotone" 
                        dataKey="weight" 
                        stroke="#C8860A" 
                        strokeWidth={2}
                        fillOpacity={1} 
                        fill="url(#colorWeight)" 
                        animationDuration={1200}
                        dot={{ r: 2, fill: '#C8860A', strokeWidth: 0, fillOpacity: 0.7 }}
                        activeDot={{ r: 5, fill: '#C8860A', stroke: '#140E08', strokeWidth: 2 }}
                      />
                      <XAxis 
                        dataKey="day" 
                        axisLine={false}
                        tickLine={false}
                        tick={{ fill: '#8C5E14', fontSize: 9, fontWeight: 700 }}
                        dy={6}
                      />
                      <YAxis hide domain={['dataMin - 1', 'dataMax + 1']} />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Master Beekeeper Field Notes */}
              <div className="p-5 sm:p-7 border border-[#2A1B0A]/12 bg-white flex flex-col justify-between">
                <div>
                  <div className="text-[10px] uppercase tracking-[0.22em] text-[#8C5E14] font-semibold mb-4 sm:mb-6 flex items-center gap-2">
                    <StickyNote size={14} className="text-honey" />
                    <span>Master Beekeeper Field Journal</span>
                  </div>
                  <div className="space-y-3.5">
                    {activeHive.journal?.map((entry, i) => (
                      <div key={i} className="pl-3.5 border-l-2 border-honey/50 bg-hive-bg py-2.5 pr-3">
                        <div className="text-[9px] uppercase tracking-[0.18em] text-[#7D623C] font-semibold mb-1">
                          {entry.type} · {new Date(entry.date).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' })}
                        </div>
                        <p className="text-xs sm:text-sm text-[#1F140A] leading-relaxed font-body">
                          {entry.content}
                        </p>
                      </div>
                    )) || <p className="text-xs text-[#7D623C]">No entries yet.</p>}
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-2.5 mt-6 pt-4 border-t border-[#2A1B0A]/12">
                  <button 
                    onClick={() => setShowCertModal(true)} 
                    className="flex-1 flex items-center justify-center gap-2 py-3 bg-[#140E08] text-[#FAF7F0] text-[10px] uppercase tracking-[0.2em] font-semibold hover:bg-honey hover:text-[#140E08] transition-colors min-h-[44px]"
                  >
                     <Award size={14}/> View & Print Certificate
                  </button>
                  <button 
                    onClick={() => downloadCertificate(activeHive.id)} 
                    disabled={isGeneratingPDF}
                    className="flex items-center justify-center gap-1.5 px-4 py-3 border border-[#2A1B0A]/25 text-[10px] uppercase tracking-[0.2em] font-semibold text-[#1F140A] hover:border-[#140E08] transition-colors min-h-[44px]"
                    title="Direct PDF Download"
                  >
                     <Download size={14}/> {isGeneratingPDF ? 'Generating...' : 'PDF'}
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Sidebar & Secondary Apiary Info (order-2 on mobile, order-1 on lg screens) */}
          <aside className="order-2 lg:order-1 lg:w-72 space-y-6">
            <div className="p-5 sm:p-6 bg-white border border-[#2A1B0A]/12">
              <div className="text-[10px] uppercase tracking-[0.22em] text-[#8C5E14] font-semibold mb-4">Your Apiaries</div>
              <div className="space-y-2.5">
                {hives.map(hive => (
                  <button 
                    key={hive.id} 
                    onClick={() => setSelectedHiveId(hive.id)} 
                    className={`w-full text-left p-3.5 border transition-colors ${
                      selectedHiveId === hive.id 
                        ? 'bg-hive-panel/60 border-[#140E08]' 
                        : 'border-[#2A1B0A]/12 hover:border-honey bg-hive-bg/40'
                    }`}
                  >
                    <div className="text-xs font-semibold tracking-wider uppercase text-[#1F140A]">Hive #{hive.id}</div>
                    <div className="text-[10px] uppercase tracking-[0.16em] text-[#7D623C] mt-0.5">{hive.location}</div>
                  </button>
                ))}
              </div>
            </div>

            <div className="p-5 sm:p-6 bg-white border border-[#2A1B0A]/12">
              <div className="text-[10px] uppercase tracking-[0.22em] text-[#8C5E14] font-semibold mb-4">Guardianship Status</div>
              <div className="space-y-3">
                <div className="flex items-center gap-3 text-xs uppercase tracking-[0.18em] text-[#1F140A] font-semibold">
                  {profile?.tier === 'premium' ? <Crown className="text-honey w-4 h-4" /> : 
                   profile?.tier === 'starter' ? <Star className="text-honey w-4 h-4" /> : 
                   <Users className="text-[#7D623C] w-4 h-4" />}
                  {profile?.tier === 'premium' ? 'Premium Guardian' : 
                   profile?.tier === 'starter' ? 'Starter Guardian' : 
                   'Free Observer'}
                </div>
                <div className="h-[1px] bg-[#2A1B0A]/12"></div>
                <button onClick={() => setActiveTab('settings')} className="flex items-center gap-3 text-[10px] uppercase tracking-[0.2em] text-[#3A291C] hover:text-honey transition-colors min-h-[40px] font-semibold">
                  <Settings size={14} />
                  <span>Account Settings</span>
                </button>
                <Link to="/harvest" className="flex items-center gap-3 text-[10px] uppercase tracking-[0.2em] text-[#3A291C] hover:text-honey transition-colors min-h-[40px] font-semibold">
                  <Package size={14} />
                  <span>Harvest Tracker</span>
                </Link>
              </div>
            </div>

            <div className="p-5 sm:p-6 bg-white border border-[#2A1B0A]/12 overflow-hidden">
              <div className="text-[10px] uppercase tracking-[0.22em] text-[#8C5E14] font-semibold mb-4">Master Beekeeper</div>
              <div className="relative h-40 mb-3 overflow-hidden">
                 <img src="/beekeeper.png" alt="Petros Oikonomakos" className="w-full h-full object-cover" />
                 <div className="absolute inset-0 bg-gradient-to-t from-[#140E08]/90 via-[#140E08]/35 to-transparent"></div>
                 <div className="absolute bottom-3 left-3 text-white">
                    <div className="text-[10px] font-semibold uppercase tracking-[0.2em]">Petros Oikonomakos</div>
                    <div className="text-[9px] text-white/75 uppercase tracking-wider mt-0.5">30+ Years Highland Apiculture</div>
                 </div>
              </div>
              <p className="text-xs text-[#3A291C] leading-relaxed">
                Over 30 years of nomadic apiculture across Laconia, rotating colonies across wild seasonal mountain blooms.
              </p>
            </div>
            
            <div className="p-5 sm:p-6 bg-white border border-[#2A1B0A]/12 overflow-hidden">
              <div className="text-[10px] uppercase tracking-[0.22em] text-[#8C5E14] font-semibold mb-4 flex items-center justify-between">
                <span>Apiary Snapshot</span>
                <div className="flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 bg-honey"></span>
                  <span className="text-[9px] uppercase tracking-[0.18em] text-[#8C5E14] font-semibold">Station View</span>
                </div>
              </div>
              <div className="relative h-28 overflow-hidden mb-3">
                 <img src="/mani_landscape.png" alt="Mani Apiary view" className="w-full h-full object-cover" />
              </div>
              <div className="text-[9px] text-[#7D623C] uppercase tracking-[0.18em] font-semibold flex items-center gap-1.5">
                 <MapPin size={10} className="text-honey" /> Lagia, Laconia · Elevation 840m
              </div>
            </div>
          </aside>
        </div>
      </main>

      {/* Onboarding Tour Overlay */}
      {showTour && profile && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-6 sm:p-10 pointer-events-none">
          <div className="absolute inset-0 bg-[#140E08]/70 backdrop-blur-sm pointer-events-auto" onClick={() => setShowTour(false)}></div>
          <div className="bg-white border border-[#2A1B0A]/20 p-8 sm:p-10 w-full max-w-lg relative z-10 shadow-2xl pointer-events-auto">
            <button 
              onClick={() => setShowTour(false)}
              className="absolute top-6 right-6 text-[#7D623C] hover:text-[#1F140A] transition-colors"
            >
              <X size={20} />
            </button>

            <div className="relative z-10 space-y-6">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 border border-[#2A1B0A]/25 bg-hive-bg flex items-center justify-center text-[#1F140A] font-semibold text-xs">
                  0{tourStep + 1}
                </div>
                <div className="text-[10px] uppercase tracking-[0.24em] text-[#8C5E14] font-semibold">Apiary Journal Overview</div>
              </div>

              {tourStep === 0 && (
                <div className="space-y-4">
                  <h3 className="font-display text-3xl text-[#1F140A] leading-tight">Welcome, {profile.customLabel || 'Guardian'}</h3>
                  <p className="text-[#3A291C] leading-relaxed text-sm">
                    Your connection to our Mani apiaries is active. This journal provides continuous weight telemetry, seasonal notes, and harvest records.
                  </p>
                </div>
              )}

              {tourStep === 1 && (
                <div className="space-y-4">
                  <h3 className="font-display text-3xl text-[#1F140A]">Weight Tracking</h3>
                  <div className="bg-hive-bg border border-[#2A1B0A]/12 p-4 h-[70px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={[{w:40}, {w:45}, {w:42}, {w:50}, {w:55}]}>
                        <Area type="monotone" dataKey="w" stroke="#C8860A" fill="#C8860A" fillOpacity={0.25} />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                  <p className="text-[#3A291C] leading-relaxed text-sm">
                    Monitor honey accumulation in real time. During the summer thyme bloom in Mani, colony weights show steady upward gain.
                  </p>
                </div>
              )}

              {tourStep === 2 && (
                <div className="space-y-4">
                  <h3 className="font-display text-3xl text-[#1F140A]">Beekeeper Journal</h3>
                  <div className="flex items-center gap-3 p-4 border border-[#2A1B0A]/12 bg-hive-bg">
                    <StickyNote size={18} className="text-[#8C5E14] shrink-0" />
                    <span className="text-xs text-[#1F140A] font-medium">Colony inspections and bloom observations logged by Petros.</span>
                  </div>
                  <p className="text-[#3A291C] leading-relaxed text-sm">
                    Our beekeepers record hive health notes directly in your dashboard as colonies move across Laconia altitudes.
                  </p>
                </div>
              )}

              {tourStep === 3 && (
                <div className="space-y-4">
                  <h3 className="font-display text-3xl text-[#1F140A]">Account Settings</h3>
                  <div className="flex items-center gap-3 p-4 border border-[#2A1B0A]/12 bg-hive-bg">
                    <UserIcon size={18} className="text-[#8C5E14] shrink-0" />
                    <span className="text-xs text-[#1F140A] font-semibold">Profile Verified</span>
                  </div>
                  <p className="text-[#3A291C] leading-relaxed text-sm">
                    Update your delivery address, change your password, or download your guardianship certificate at any time.
                  </p>
                </div>
              )}

              <div className="flex justify-between items-center pt-6 border-t border-[#2A1B0A]/12">
                <button 
                  onClick={() => setTourStep(prev => Math.max(0, prev - 1))}
                  disabled={tourStep === 0}
                  className="text-[10px] uppercase tracking-[0.2em] text-[#7D623C] hover:text-[#1F140A] disabled:opacity-0 transition-colors py-2 font-semibold"
                >
                  Previous
                </button>
                <div className="flex gap-1.5 px-4 h-6 items-center">
                  {[0,1,2,3].map(i => (
                    <div key={i} className={`h-1.5 transition-all ${tourStep === i ? 'bg-[#140E08] w-4' : 'bg-[#2A1B0A]/20 w-1.5'}`}></div>
                  ))}
                </div>
                {tourStep < 3 ? (
                  <button 
                    onClick={() => setTourStep(prev => prev + 1)}
                    className="bg-[#140E08] text-[#FAF7F0] px-6 py-3 text-[10px] uppercase tracking-[0.2em] font-semibold hover:bg-honey hover:text-[#140E08] transition-colors flex items-center gap-2"
                  >
                    Next <ChevronRight size={14} />
                  </button>
                ) : (
                  <button 
                    onClick={async () => {
                      await updateProfile({ hasSeenTour: true });
                      setShowTour(false);
                    }}
                    className="bg-[#140E08] text-[#FAF7F0] px-6 py-3 text-[10px] uppercase tracking-[0.2em] font-semibold hover:bg-honey hover:text-[#140E08] transition-colors"
                  >
                    Finish Overview
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Account Settings Modal */}
      {activeTab === 'settings' && profile && (
        <div className="fixed inset-0 z-[150] flex items-center justify-center p-6 bg-[#140E08]/70 backdrop-blur-sm overflow-y-auto">
          <div className="bg-white border border-[#2A1B0A]/20 p-8 sm:p-10 w-full max-w-2xl relative shadow-2xl">
            <button 
              onClick={() => setActiveTab('main')}
              className="absolute top-6 right-6 text-[#7D623C] hover:text-[#1F140A] transition-colors"
            >
              <X size={24} />
            </button>

            <div className="space-y-8">
              <div className="space-y-1.5">
                <h3 className="font-display text-3xl sm:text-4xl text-[#1F140A]">Account Settings</h3>
                <p className="text-[10px] uppercase tracking-[0.24em] font-semibold text-[#8C5E14]">Identity &amp; Delivery Control</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 border-b border-[#2A1B0A]/12 pb-8">
                <div className="md:col-span-1 space-y-2.5">
                  <button 
                    onClick={() => setSettingsStep('overview')}
                    className={`w-full text-left p-3.5 flex items-center gap-3 text-[10px] uppercase tracking-[0.2em] font-semibold transition-colors border ${settingsStep === 'overview' ? 'bg-[#140E08] text-[#FAF7F0] border-[#140E08]' : 'bg-white text-[#7D623C] border-[#2A1B0A]/15 hover:border-[#140E08]'}`}
                  >
                    <UserIcon size={14} /> Profile
                  </button>
                  <button 
                    onClick={() => setSettingsStep('security')}
                    className={`w-full text-left p-3.5 flex items-center gap-3 text-[10px] uppercase tracking-[0.2em] font-semibold transition-colors border ${settingsStep === 'security' ? 'bg-[#140E08] text-[#FAF7F0] border-[#140E08]' : 'bg-white text-[#7D623C] border-[#2A1B0A]/15 hover:border-[#140E08]'}`}
                  >
                    <Lock size={14} /> Security
                  </button>
                  <button 
                    onClick={() => setSettingsStep('danger')}
                    className={`w-full text-left p-3.5 flex items-center gap-3 text-[10px] uppercase tracking-[0.2em] font-semibold transition-colors border ${settingsStep === 'danger' ? 'bg-red-700 text-white border-red-700' : 'bg-white text-red-700 border-red-200 hover:border-red-500'}`}
                  >
                    <ShieldX size={14} /> Danger Zone
                  </button>
                </div>

                <div className="md:col-span-2 space-y-6">
                  {settingsStep === 'overview' && (
                    <div className="space-y-5">
                      <div className="space-y-2">
                        <label className="text-[10px] uppercase tracking-[0.2em] font-semibold text-[#8C5E14]">Guardian Name</label>
                        <input 
                          type="text" 
                          defaultValue={profile.customLabel} 
                          onBlur={(e) => updateProfile({ customLabel: e.target.value })}
                          className="w-full bg-hive-bg/50 border border-[#2A1B0A]/25 p-3.5 text-sm text-[#1F140A] focus:outline-none focus:border-honey transition-colors"
                        />
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <label className="text-[10px] uppercase tracking-[0.2em] font-semibold text-[#8C5E14]">Season Start Date</label>
                          <input 
                            type="date" 
                            defaultValue={profile.dob} 
                            onBlur={(e) => updateProfile({ dob: e.target.value })}
                            className="w-full bg-hive-bg/50 border border-[#2A1B0A]/25 p-3.5 text-sm text-[#1F140A] focus:outline-none focus:border-honey transition-colors"
                          />
                        </div>
                        <div className="space-y-2">
                          <label className="text-[10px] uppercase tracking-[0.2em] font-semibold text-[#8C5E14]">Apiary ID</label>
                          <div className="w-full bg-hive-bg border border-[#2A1B0A]/15 p-3.5 text-sm text-[#3A291C] font-medium">
                            {profile.subscribedHives?.[0] || 'ASSIGNING...'}
                          </div>
                        </div>
                      </div>
                      <div className="space-y-2">
                        <label className="text-[10px] uppercase tracking-[0.2em] font-semibold text-[#8C5E14]">Shipping Destination</label>
                        <input 
                          type="text" 
                          defaultValue={profile.shippingAddress} 
                          placeholder="Street, City, Postcode, Country"
                          onBlur={(e) => updateProfile({ shippingAddress: e.target.value })}
                          className="w-full bg-hive-bg/50 border border-[#2A1B0A]/25 p-3.5 text-sm text-[#1F140A] focus:outline-none focus:border-honey transition-colors placeholder:text-[#7D623C]/50"
                        />
                      </div>
                    </div>
                  )}

                  {settingsStep === 'security' && (
                    <div className="space-y-5">
                       <div className="p-5 sm:p-6 bg-hive-bg border border-[#2A1B0A]/15">
                          <div className="flex items-center gap-3 mb-3">
                            <Key size={16} className="text-[#8C5E14]" />
                            <h4 className="text-xs sm:text-sm font-semibold text-[#1F140A] uppercase tracking-[0.18em]">Update Password</h4>
                          </div>
                          <p className="text-xs text-[#3A291C] mb-5 leading-relaxed">
                            For security, updating your password signs out other active sessions.
                          </p>
                          <form onSubmit={async (e) => {
                            e.preventDefault();
                            const pass = (e.target as any).newPass.value;
                            if (pass.length < 6) return alert('Password must be 6+ characters');
                            await updatePassword(pass);
                            alert('Password updated successfully');
                          }} className="space-y-4">
                            <input 
                              name="newPass"
                              type="password" 
                              placeholder="New Password" 
                              className="w-full bg-white border border-[#2A1B0A]/25 p-3.5 text-sm text-[#1F140A] focus:outline-none focus:border-honey placeholder:text-[#7D623C]/50"
                            />
                            <button type="submit" className="w-full bg-[#140E08] text-[#FAF7F0] py-3.5 min-h-[44px] text-[10px] uppercase tracking-[0.2em] font-semibold hover:bg-honey hover:text-[#140E08] transition-colors">Update Password</button>
                          </form>
                       </div>
                    </div>
                  )}

                  {settingsStep === 'danger' && (
                    <div className="space-y-6">
                       <div className="p-6 border border-red-300 bg-red-50">
                          <div className="flex items-center gap-4 mb-4">
                            <div className="w-10 h-10 border border-red-300 bg-white flex items-center justify-center shrink-0">
                               <UserMinus size={20} className="text-red-700" />
                            </div>
                            <div>
                              <h4 className="text-sm font-semibold text-red-800 uppercase tracking-[0.18em]">Delete Account</h4>
                              <p className="text-[10px] text-red-700 uppercase tracking-[0.18em]">This action is irreversible</p>
                            </div>
                          </div>
                          <p className="text-xs text-[#3A291C] leading-relaxed mb-6">
                            Deleting your account immediately terminates your apiary journal access, halts harvest deliveries, and removes your patron profile.
                          </p>
                          <button 
                            onClick={async () => {
                              if (window.confirm('Are you sure you want to delete your HiveShare account? This cannot be undone.')) {
                                try {
                                  await deleteAccount();
                                  window.location.href = '/';
                                } catch (e) {
                                  alert('Re-authentication required: Please log out and back in to delete your account.');
                                }
                              }
                            }}
                            className="w-full border border-red-700 text-red-700 py-3.5 text-[10px] uppercase tracking-[0.2em] font-semibold hover:bg-red-700 hover:text-white transition-colors"
                          >
                             Delete Account Data
                          </button>
                       </div>
                    </div>
                  )}
                </div>
              </div>

              <div className="text-center">
                 <button onClick={() => setActiveTab('main')} className="text-[10px] uppercase tracking-[0.2em] font-semibold text-[#7D623C] hover:text-[#1F140A] transition-colors">
                    ← Back to Apiary Journal
                 </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── LUXURY ADOPTION CERTIFICATE MODAL ── */}
      <CertificateModal
        isOpen={showCertModal}
        onClose={() => setShowCertModal(false)}
        guardianName={profile?.customLabel || profile?.fullName || user?.displayName || user?.email?.split('@')[0] || 'Valued Guardian'}
        tierName={profile?.tier === 'premium' ? 'Premium Patron' : 'Starter Guardianship'}
        hiveId={activeHive?.id || '04'}
      />

      <Footer />
    </div>
  );
}
