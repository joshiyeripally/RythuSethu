import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Layers,
  MapPin,
  Sprout,
  ClipboardCheck,
  Bot,
  BookmarkCheck,
  User,
  Settings,
  Search,
  ArrowRight,
  ExternalLink,
  Bell,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useSchemes } from '../context/SchemesContext';
import { useLanguage } from '../context/LanguageContext';
import { StatusBadge, LevelBadge } from '../components/StatusBadge';

export default function DashboardPage() {
  const { profile } = useAuth();
  const {
    evaluationReport,
    runDiscoveryEvaluation,
    savedSchemes,
    schemesLoading,
  } = useSchemes();
  const { lang, t, pick } = useLanguage();
  const navigate = useNavigate();
  const [discoverNotice, setDiscoverNotice] = useState(false);

  const { results, summary } = evaluationReport;

  const profileCompleteness = useMemo(() => {
    if (!profile) return 0;
    const fields = [
      profile.fullName,
      profile.age,
      profile.state,
      profile.district,
      profile.mandal,
      profile.village,
      profile.landSize,
      profile.landOwnership,
      profile.crops?.length > 0,
      profile.isIncomeTaxPayer && profile.isIncomeTaxPayer !== 'unknown',
      profile.isGovtEmployee && profile.isGovtEmployee !== 'unknown',
      profile.irrigationAvailable && profile.irrigationAvailable !== 'Unknown',
    ];
    const filled = fields.filter(Boolean).length;
    return Math.round((filled / fields.length) * 100);
  }, [profile]);

  const handleDiscoverClick = () => {
    runDiscoveryEvaluation();
    setDiscoverNotice(true);
    setTimeout(() => setDiscoverNotice(false), 3500);
    const el = document.getElementById('matched-schemes-section');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  const topMatches = results
    .filter((r) => r.status === 'ELIGIBLE' || r.status === 'POSSIBLY ELIGIBLE')
    .slice(0, 4);
  const displayedSchemes = topMatches.length ? topMatches : results.slice(0, 4);

  const quickLinks = [
    {
      to: '/schemes',
      label: t('nav.schemes'),
      icon: Search,
      color: 'bg-emerald-100/80 text-emerald-900',
    },
    {
      to: '/saved',
      label: `${t('nav.saved')} (${Object.keys(savedSchemes).length})`,
      icon: BookmarkCheck,
      color: 'bg-amber-100/90 text-amber-950',
    },
    {
      to: '/checklist',
      label: t('nav.checklist'),
      icon: ClipboardCheck,
      color: 'bg-emerald-50 text-emerald-800 border border-emerald-200',
    },
    {
      to: '/assistant',
      label: t('nav.assistant'),
      icon: Bot,
      color: 'bg-[#0f3d24] text-yellow-300',
    },
    {
      to: '/profile',
      label: t('nav.profile'),
      icon: User,
      color: 'bg-stone-100 text-stone-800',
    },
    {
      to: '/settings',
      label: t('nav.settings'),
      icon: Settings,
      color: 'bg-stone-100 text-stone-800',
    },
  ];

  // SVG Donut math
  const totalBar = summary.totalEvaluated || 1;
  const r = 36;
  const circumference = 2 * Math.PI * r;
  const eligLen = (summary.eligibleCount / totalBar) * circumference;
  const possLen = (summary.possiblyEligibleCount / totalBar) * circumference;
  const notLen = (summary.notEligibleCount / totalBar) * circumference;

  // Profile completion ring
  const pr = 26;
  const pCirc = 2 * Math.PI * pr;
  const pDash = (profileCompleteness / 100) * pCirc;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-fade-in">
      {/* Hero Banner */}
      <section className="hero-spotlight rounded-3xl text-white p-7 sm:p-9 shadow-lg">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2.5">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-xs font-bold uppercase tracking-wider text-yellow-300">
              <span>{t('appName')}</span>
              <span>•</span>
              <span>{lang === 'te' ? 'రైతు డాష్‌బోర్డ్' : 'Farmer Dashboard'}</span>
            </div>
            <h1 className="font-display text-2xl sm:text-4xl font-extrabold">
              {t('dashboard.welcome')}, {profile?.fullName || 'Farmer'}!
            </h1>
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs sm:text-sm text-emerald-100/90">
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-yellow-300" />
                {profile?.village ? `${profile.village}, ` : ''}
                {profile?.mandal ? `${profile.mandal}, ` : ''}
                {profile?.district}, {profile?.state}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Sprout className="w-4 h-4 text-yellow-300" />
                {profile?.landSize} {profile?.landUnit} ({profile?.landOwnership}) •{' '}
                {(profile?.crops || []).slice(0, 3).join(', ')}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={handleDiscoverClick}
            className="btn-press inline-flex items-center justify-center gap-2.5 px-7 py-4 rounded-2xl bg-yellow-400 hover:bg-yellow-300 text-[#072314] font-extrabold text-sm sm:text-base shadow-[0_10px_28px_rgba(250,204,21,0.3)] shrink-0 cursor-pointer"
          >
            <Sparkles className="w-5 h-5" />
            <span>{t('dashboard.discoverBtn')}</span>
          </button>
        </div>

        {discoverNotice && (
          <div className="mt-5 px-4 py-3 rounded-2xl bg-white/15 backdrop-blur border border-white/25 text-xs sm:text-sm text-white animate-fade-in">
            {lang === 'te'
              ? `మొత్తం ${summary.totalEvaluated} పథకాలు పరిశీలించబడ్డాయి: ${summary.eligibleCount} అర్హత, ${summary.possiblyEligibleCount} అవకాశం, ${summary.notEligibleCount} అనర్హత.`
              : `Evaluated ${summary.totalEvaluated} verified schemes: ${summary.eligibleCount} Eligible, ${summary.possiblyEligibleCount} Possibly Eligible, ${summary.notEligibleCount} Not Eligible.`}
          </div>
        )}
      </section>

      {/* KPI Metrics */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="card-surface p-5 sm:p-6">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-stone-500">
              {t('dashboard.totalEvaluated')}
            </span>
            <div className="w-9 h-9 rounded-xl bg-emerald-50 text-[#0f3d24] flex items-center justify-center">
              <Layers className="w-4 h-4" />
            </div>
          </div>
          <p className="font-display text-3xl sm:text-4xl font-extrabold text-stone-900 mt-3">
            {summary.totalEvaluated}
          </p>
        </div>

        <button
          type="button"
          onClick={() => navigate('/schemes?status=ELIGIBLE')}
          className="card-surface card-surface-hover p-5 sm:p-6 text-left cursor-pointer"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-700">
              {t('dashboard.eligible')}
            </span>
            <div className="w-9 h-9 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <p className="font-display text-3xl sm:text-4xl font-extrabold text-emerald-700 mt-3">
            {summary.eligibleCount}
          </p>
        </button>

        <button
          type="button"
          onClick={() => navigate('/schemes?status=POSSIBLY%20ELIGIBLE')}
          className="card-surface card-surface-hover p-5 sm:p-6 text-left cursor-pointer"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-amber-700">
              {t('dashboard.possiblyEligible')}
            </span>
            <div className="w-9 h-9 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center">
              <AlertTriangle className="w-4 h-4" />
            </div>
          </div>
          <p className="font-display text-3xl sm:text-4xl font-extrabold text-amber-600 mt-3">
            {summary.possiblyEligibleCount}
          </p>
        </button>

        <button
          type="button"
          onClick={() => navigate('/schemes?status=NOT%20ELIGIBLE')}
          className="card-surface card-surface-hover p-5 sm:p-6 text-left cursor-pointer"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-stone-500">
              {t('dashboard.notEligible')}
            </span>
            <div className="w-9 h-9 rounded-xl bg-stone-100 text-stone-500 flex items-center justify-center">
              <XCircle className="w-4 h-4" />
            </div>
          </div>
          <p className="font-display text-3xl sm:text-4xl font-extrabold text-stone-600 mt-3">
            {summary.notEligibleCount}
          </p>
        </button>
      </section>

      {/* Visual Analytics & Profile Ring */}
      <section className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 card-surface p-6 sm:p-7 flex flex-col sm:flex-row items-center gap-6">
          <div className="relative w-28 h-28 shrink-0">
            <svg className="w-28 h-28 -rotate-90" viewBox="0 0 96 96">
              <circle cx="48" cy="48" r={r} fill="none" stroke="#f5f5f4" strokeWidth="12" />
              <circle
                cx="48"
                cy="48"
                r={r}
                fill="none"
                stroke="#059669"
                strokeWidth="12"
                strokeDasharray={`${eligLen} ${circumference}`}
                strokeDashoffset={0}
              />
              <circle
                cx="48"
                cy="48"
                r={r}
                fill="none"
                stroke="#f59e0b"
                strokeWidth="12"
                strokeDasharray={`${possLen} ${circumference}`}
                strokeDashoffset={-eligLen}
              />
              <circle
                cx="48"
                cy="48"
                r={r}
                fill="none"
                stroke="#d6d3d1"
                strokeWidth="12"
                strokeDasharray={`${notLen} ${circumference}`}
                strokeDashoffset={-(eligLen + possLen)}
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="font-display text-xl font-extrabold text-stone-900">
                {summary.totalEvaluated}
              </span>
              <span className="text-[10px] font-bold uppercase text-stone-400">Total</span>
            </div>
          </div>

          <div className="flex-1 space-y-3 w-full">
            <div className="flex items-center justify-between">
              <h2 className="font-display font-bold text-lg text-stone-900">
                {lang === 'te' ? 'పథకాల అర్హత విశ్లేషణ' : 'Eligibility Distribution'}
              </h2>
              <Link to="/schemes" className="text-xs font-bold text-[#0f3d24] hover:underline">
                {lang === 'te' ? 'అన్నీ చూడండి →' : 'View All →'}
              </Link>
            </div>
            <div className="grid grid-cols-3 gap-2.5 text-xs">
              <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200/70">
                <p className="text-emerald-800 font-bold">{t('status.ELIGIBLE')}</p>
                <p className="font-display text-lg font-extrabold text-emerald-900">
                  {summary.eligibleCount}
                </p>
              </div>
              <div className="p-2.5 rounded-xl bg-amber-50 border border-amber-200/70">
                <p className="text-amber-800 font-bold">{t('status.POSSIBLY ELIGIBLE')}</p>
                <p className="font-display text-lg font-extrabold text-amber-900">
                  {summary.possiblyEligibleCount}
                </p>
              </div>
              <div className="p-2.5 rounded-xl bg-stone-100 border border-stone-200">
                <p className="text-stone-600 font-bold">{t('status.NOT ELIGIBLE')}</p>
                <p className="font-display text-lg font-extrabold text-stone-800">
                  {summary.notEligibleCount}
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-5 card-surface p-6 sm:p-7 flex items-center gap-5">
          <div className="relative w-20 h-20 shrink-0">
            <svg className="w-20 h-20 -rotate-90" viewBox="0 0 68 68">
              <circle cx="34" cy="34" r={pr} fill="none" stroke="#e7e5e4" strokeWidth="7" />
              <circle
                cx="34"
                cy="34"
                r={pr}
                fill="none"
                stroke="#0f3d24"
                strokeWidth="7"
                strokeLinecap="round"
                strokeDasharray={`${pDash} ${pCirc}`}
              />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center font-display text-sm font-extrabold text-[#0f3d24]">
              {profileCompleteness}%
            </div>
          </div>
          <div className="space-y-2">
            <h2 className="font-display font-bold text-lg text-stone-900">
              {t('dashboard.profileStatus')}
            </h2>
            <p className="text-xs text-stone-600 leading-relaxed">
              {profileCompleteness < 100
                ? lang === 'te'
                  ? 'తెలియని వివరాలను పూర్తి చేస్తే "అర్హత అవకాశం" పథకాలు మరింత ఖచ్చితంగా నిర్ధారించబడతాయి.'
                  : 'Complete optional declarations to turn "Possibly Eligible" results into clear decisions.'
                : lang === 'te'
                ? 'మీ ప్రొఫైల్ పూర్తిగా నమోదు చేయబడింది!'
                : 'Your farmer profile is 100% complete for rule evaluation!'}
            </p>
            <Link
              to="/profile"
              className="inline-flex items-center gap-1 text-xs font-extrabold text-[#0f3d24] hover:underline"
            >
              <span>{lang === 'te' ? 'ప్రొఫైల్ అప్‌డేట్ చేయండి' : 'Update Farmer Profile'}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </section>

      {/* Quick Access */}
      <section className="space-y-3.5">
        <h2 className="font-display font-bold text-xl text-stone-900">{t('dashboard.quickAccess')}</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5">
          {quickLinks.map((q) => {
            const Icon = q.icon;
            return (
              <Link
                key={q.to}
                to={q.to}
                className="card-surface card-surface-hover p-4 sm:p-5 flex flex-col items-start gap-3"
              >
                <div className={`w-11 h-11 rounded-2xl flex items-center justify-center ${q.color}`}>
                  <Icon className="w-5 h-5" />
                </div>
                <span className="text-xs sm:text-sm font-bold text-stone-900">{q.label}</span>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Matched Schemes + Announcements */}
      <section id="matched-schemes-section" className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display font-bold text-xl text-stone-900">
              {t('dashboard.recentSchemes')}
            </h2>
            <Link to="/schemes" className="text-sm font-bold text-[#0f3d24] hover:underline">
              {lang === 'te' ? 'అన్నీ చూడండి' : 'See all'}
            </Link>
          </div>

          <div className="space-y-3.5">
            {displayedSchemes.map((ev) => (
              <div
                key={ev.schemeId}
                className={`card-surface card-surface-hover p-5 sm:p-6 space-y-3 border-l-4 ${
                  ev.status === 'ELIGIBLE' ? 'border-l-emerald-600' : 'border-l-amber-500'
                }`}
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 mb-1.5">
                      <LevelBadge level={ev.scheme.level} />
                      <span className="text-xs text-stone-500 font-semibold">
                        {pick(ev.scheme, 'category')}
                      </span>
                    </div>
                    <h3 className="font-display font-bold text-base sm:text-lg text-stone-900">
                      {pick(ev.scheme, 'name')}
                    </h3>
                  </div>
                  <StatusBadge status={ev.status} size="sm" />
                </div>

                <p className="text-xs sm:text-sm text-stone-600 leading-relaxed">
                  {lang === 'te' ? ev.reasonsTe[0] : ev.reasons[0]}
                </p>

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <Link
                    to={`/schemes/${ev.schemeId}`}
                    className="btn-press inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0f3d24] hover:bg-[#165b36] text-white text-xs font-bold"
                  >
                    <span>{t('common.viewDetails')}</span>
                    <ArrowRight className="w-3.5 h-3.5 text-yellow-300" />
                  </Link>
                  <a
                    href={ev.officialApplicationUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-bold text-[#0f3d24] hover:underline"
                  >
                    <span>{t('common.officialSite')}</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>
            ))}
            {!displayedSchemes.length && (
              <div className="card-surface p-6 text-sm text-stone-600">
                {schemesLoading
                  ? t('common.loading')
                  : lang === 'te'
                  ? 'పథకాల జాబితా ఇంకా అందుబాటులో లేదు. అన్ని పథకాలను చూడండి.'
                  : 'Scheme results are not available yet. Browse the full scheme list.'}{' '}
                <Link to="/schemes" className="font-bold text-[#0f3d24] hover:underline">
                  {lang === 'te' ? 'పథకాలను చూడండి' : 'View all schemes'}
                </Link>
              </div>
            )}
          </div>
        </div>

        <div className="lg:col-span-4 space-y-4">
          <h2 className="font-display font-bold text-xl text-stone-900">
            {t('dashboard.announcements')}
          </h2>
          <div className="card-surface p-6 space-y-5">
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
                <Bell className="w-4 h-4" />
              </div>
              <div className="text-xs sm:text-sm space-y-1">
                <p className="font-bold text-stone-900">
                  {lang === 'te' ? 'ఆధార్ e-KYC & NPCI లింక్' : 'Aadhaar e-KYC & NPCI Bank Seeding'}
                </p>
                <p className="text-stone-600 leading-relaxed">
                  {lang === 'te'
                    ? 'PM-KISAN మరియు రాష్ట్ర DBT పథకాల కోసం మీ బ్యాంకు ఖాతాకు ఆధార్ NPCI లింక్ తప్పనిసరి.'
                    : 'Ensure your bank account is NPCI Aadhaar-seeded before applying for DBT schemes like PM-KISAN.'}
                </p>
              </div>
            </div>

            <div className="border-t border-stone-100 pt-4 flex items-start gap-3">
              <div className="w-9 h-9 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                <Bell className="w-4 h-4" />
              </div>
              <div className="text-xs sm:text-sm space-y-1">
                <p className="font-bold text-stone-900">
                  {lang === 'te' ? 'సీజన్ పంట బీమా గడువు' : 'Seasonal PMFBY Cut-Off Check'}
                </p>
                <p className="text-stone-600 leading-relaxed">
                  {lang === 'te'
                    ? 'పంట బీమా (PMFBY) కోసం మీ జిల్లా మరియు పంట నోటిఫికేషన్‌ను pmfby.gov.in లో తనిఖీ చేయండి.'
                    : 'Verify district and crop notifications for Kharif/Rabi seasons directly on pmfby.gov.in.'}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
