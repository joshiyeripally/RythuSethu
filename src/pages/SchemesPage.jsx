import React, { useMemo, useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Search,
  Filter,
  ArrowRight,
  ExternalLink,
  Bookmark,
  BookmarkCheck,
  RotateCcw,
  CalendarCheck,
} from 'lucide-react';
import { useSchemes } from '../context/SchemesContext';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { StatusBadge, LevelBadge } from '../components/StatusBadge';

export default function SchemesPage() {
  const { schemes, evaluationReport, savedSchemes, toggleSaveScheme, schemesLoading } =
    useSchemes();
  const { profile } = useAuth();
  const { lang, t, pick } = useLanguage();
  const [searchParams] = useSearchParams();

  const [query, setQuery] = useState('');
  const [levelFilter, setLevelFilter] = useState('ALL');
  const [stateFilter, setStateFilter] = useState('ALL');
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState(searchParams.get('status') || 'ALL');
  const [sortBy, setSortBy] = useState('relevance');

  useEffect(() => {
    const paramStatus = searchParams.get('status');
    if (paramStatus) setStatusFilter(paramStatus);
  }, [searchParams]);

  const hasProfile = Boolean(profile?.profileCompleted);

  const items = useMemo(() => {
    if (hasProfile && evaluationReport.results.length) {
      return evaluationReport.results;
    }
    return schemes
      .filter((s) => s.isActive !== false)
      .map((s) => ({
        schemeId: s.id,
        scheme: s,
        status: null,
        reasons: [],
        reasonsTe: [],
      }));
  }, [hasProfile, evaluationReport.results, schemes]);

  const categories = useMemo(() => {
    const set = new Set();
    schemes.forEach((s) => {
      if (s.category) set.add(s.category);
    });
    return Array.from(set);
  }, [schemes]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items
      .filter((item) => {
        const s = item.scheme;
        if (q) {
          const hay = [s.name, s.nameTe, s.shortName, s.description, s.category, s.department]
            .filter(Boolean)
            .join(' ')
            .toLowerCase();
          if (!hay.includes(q)) return false;
        }
        if (levelFilter !== 'ALL' && s.level !== levelFilter) return false;
        if (stateFilter !== 'ALL') {
          const app = s.stateApplicability || ['ALL'];
          if (stateFilter === 'CENTRAL_ONLY') {
            if (!app.includes('ALL')) return false;
          } else if (!app.includes(stateFilter) && !app.includes('ALL')) {
            return false;
          }
        }
        if (categoryFilter !== 'ALL' && s.category !== categoryFilter) return false;
        if (hasProfile && statusFilter !== 'ALL' && item.status !== statusFilter) return false;
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'name') {
          return a.scheme.name.localeCompare(b.scheme.name);
        }
        if (sortBy === 'verified') {
          return (b.scheme.lastVerifiedDate || '').localeCompare(
            a.scheme.lastVerifiedDate || ''
          );
        }
        return 0;
      });
  }, [items, query, levelFilter, stateFilter, categoryFilter, statusFilter, sortBy, hasProfile]);

  const resetFilters = () => {
    setQuery('');
    setLevelFilter('ALL');
    setStateFilter('ALL');
    setCategoryFilter('ALL');
    setStatusFilter('ALL');
    setSortBy('relevance');
  };

  const selectCls =
    'px-3.5 py-2.5 rounded-2xl border border-stone-300/90 bg-white text-sm font-medium outline-none focus:ring-2 focus:ring-[#0f3d24]';

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-stone-900">
            {lang === 'te' ? 'ప్రభుత్వ వ్యవసాయ పథకాలు' : 'Government Agricultural Schemes'}
          </h1>
          <p className="text-sm text-stone-600 mt-1">
            {hasProfile
              ? lang === 'te'
                ? 'మీ రైతు ప్రొఫైల్ ఆధారంగా పథకాలు క్రమబద్ధీకరించబడ్డాయి.'
                : 'Evaluated deterministically against your verified farmer profile.'
              : lang === 'te'
              ? 'మీ వ్యక్తిగత అర్హత తెలుసుకోవడానికి దయచేసి లాగిన్ అవ్వండి.'
              : 'Sign in and complete your farm profile to see personalized eligibility statuses.'}
          </p>
        </div>
        {!hasProfile && (
          <Link
            to="/login"
            className="btn-press inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-[#0f3d24] text-white text-sm font-bold hover:bg-[#165b36] shrink-0 shadow-sm"
          >
            <span>{lang === 'te' ? 'నా అర్హత చూడండి' : 'Check My Eligibility'}</span>
            <ArrowRight className="w-4 h-4 text-yellow-300" />
          </Link>
        )}
      </div>

      {/* Search & Filters Bar */}
      <div className="card-surface p-5 space-y-4">
        <div className="grid sm:grid-cols-2 lg:grid-cols-6 gap-3">
          <div className="lg:col-span-2 flex items-center rounded-2xl border border-stone-300/90 px-3.5 bg-white focus-within:ring-2 focus-within:ring-[#0f3d24]">
            <Search className="w-4 h-4 text-stone-400 mr-2.5 shrink-0" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={
                lang === 'te'
                  ? 'పథకం పేరు లేదా పదాన్ని వెతకండి...'
                  : 'Search schemes (PM-KISAN, drip, insurance)...'
              }
              className="w-full py-2.5 text-sm outline-none bg-transparent"
            />
          </div>

          <select
            value={levelFilter}
            onChange={(e) => setLevelFilter(e.target.value)}
            className={selectCls}
          >
            <option value="ALL">
              {lang === 'te' ? 'అన్ని స్థాయిలు (కేంద్ర/రాష్ట్ర)' : 'All Levels (Central & State)'}
            </option>
            <option value="Central">{lang === 'te' ? 'కేంద్ర పథకాలు (Central)' : 'Central Schemes'}</option>
            <option value="State">{lang === 'te' ? 'రాష్ట్ర పథకాలు (State)' : 'State Schemes'}</option>
          </select>

          <select
            value={stateFilter}
            onChange={(e) => setStateFilter(e.target.value)}
            className={selectCls}
          >
            <option value="ALL">{lang === 'te' ? 'అన్ని రాష్ట్రాలు' : 'All States'}</option>
            <option value="Andhra Pradesh">Andhra Pradesh</option>
            <option value="Telangana">Telangana</option>
            <option value="CENTRAL_ONLY">Pan-India Only</option>
          </select>

          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className={selectCls}
          >
            <option value="ALL">{lang === 'te' ? 'అన్ని వర్గాలు' : 'All Categories'}</option>
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>

          {hasProfile ? (
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className={selectCls}
            >
              <option value="ALL">{lang === 'te' ? 'అన్ని అర్హత స్థితులు' : 'All Eligibility Statuses'}</option>
              <option value="ELIGIBLE">{t('status.ELIGIBLE')}</option>
              <option value="POSSIBLY ELIGIBLE">{t('status.POSSIBLY ELIGIBLE')}</option>
              <option value="NOT ELIGIBLE">{t('status.NOT ELIGIBLE')}</option>
            </select>
          ) : (
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className={selectCls}
            >
              <option value="relevance">{lang === 'te' ? 'ప్రాధాన్యత ప్రకారం' : 'Sort: Relevance'}</option>
              <option value="name">{lang === 'te' ? 'పేరు (A–Z)' : 'Sort: Name (A–Z)'}</option>
              <option value="verified">{lang === 'te' ? 'ఇటీవల తనిఖీ చేసినవి' : 'Sort: Recently Verified'}</option>
            </select>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-stone-500 pt-1">
          <span className="inline-flex items-center gap-1.5 font-medium">
            <Filter className="w-3.5 h-3.5" />
            {lang === 'te'
              ? `${filtered.length} పథకాలు చూపబడుతున్నాయి`
              : `Showing ${filtered.length} of ${items.length} active schemes`}
          </span>
          <div className="flex items-center gap-3">
            {hasProfile && (
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="px-3 py-1 rounded-xl border border-stone-200 bg-white text-xs font-medium text-stone-700"
              >
                <option value="relevance">Sort: Best Match First</option>
                <option value="name">Sort: Name (A–Z)</option>
                <option value="verified">Sort: Last Verified</option>
              </select>
            )}
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1 text-[#0f3d24] font-bold hover:underline cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>{lang === 'te' ? 'ఫిల్టర్లు రీసెట్' : 'Reset'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Results Grid */}
      {schemesLoading ? (
        <div className="py-16 text-center text-stone-500">{t('common.loading')}</div>
      ) : filtered.length === 0 ? (
        <div className="card-surface p-12 text-center space-y-3">
          <p className="font-display text-xl font-bold text-stone-900">{t('common.noResults')}</p>
          <p className="text-sm text-stone-500">
            {lang === 'te'
              ? 'దయచేసి వేరే శోధన పదాన్ని ప్రయత్నించండి లేదా ఫిల్టర్లను రీసెట్ చేయండి.'
              : 'Try clearing some filters or searching with a broader term.'}
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="btn-press inline-flex items-center gap-1.5 px-5 py-2.5 rounded-2xl bg-[#0f3d24] text-white text-sm font-bold cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>{lang === 'te' ? 'ఫిల్టర్లు క్లియర్ చేయండి' : 'Clear All Filters'}</span>
          </button>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 gap-5">
          {filtered.map((item) => {
            const s = item.scheme;
            const isSaved = Boolean(savedSchemes[s.id]);
            return (
              <div
                key={s.id}
                className="card-surface card-surface-hover p-6 flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <LevelBadge level={s.level} />
                      <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-stone-100 text-stone-700 font-semibold">
                        {pick(s, 'category')}
                      </span>
                      {!s.stateApplicability?.includes('ALL') && (
                        <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 font-semibold">
                          {s.stateApplicability.join(', ')}
                        </span>
                      )}
                    </div>
                    {item.status && <StatusBadge status={item.status} size="sm" />}
                  </div>

                  <div>
                    <h2 className="font-display text-lg sm:text-xl font-extrabold text-stone-900 leading-snug">
                      {pick(s, 'name')}
                    </h2>
                    <p className="text-xs text-stone-500 mt-0.5">{pick(s, 'department')}</p>
                  </div>

                  <p className="text-sm text-stone-600 leading-relaxed line-clamp-3">
                    {pick(s, 'description')}
                  </p>

                  <p className="inline-flex items-start gap-1.5 text-xs text-stone-700">
                    <CalendarCheck className="w-3.5 h-3.5 text-emerald-800 shrink-0 mt-0.5" />
                    <span>
                      <strong>{t('common.documentsDeadline')}:</strong>{' '}
                      {s.applicationDeadline
                        ? new Date(`${s.applicationDeadline}T00:00:00`).toLocaleDateString(
                            lang === 'te' ? 'te-IN' : 'en-IN'
                          )
                        : t('common.deadlineUnavailable')}
                    </span>
                  </p>

                  {item.reasons?.length > 0 && (
                    <div className="p-3.5 rounded-2xl bg-[#f8f7f2] border border-stone-200/80 text-xs text-stone-700">
                      <span className="font-extrabold text-stone-900">
                        {lang === 'te' ? 'నిర్ణయ కారణం: ' : 'Evaluation: '}
                      </span>
                      {lang === 'te' ? item.reasonsTe[0] : item.reasons[0]}
                    </div>
                  )}
                </div>

                <div className="pt-3.5 border-t border-stone-100 flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-[11px] text-stone-500 font-medium">
                    <CalendarCheck className="w-3.5 h-3.5" />
                    {t('common.lastVerified')}: {s.lastVerifiedDate}
                  </span>

                  <div className="flex items-center gap-2">
                    {profile && (
                      <button
                        type="button"
                        onClick={() => toggleSaveScheme(s.id)}
                        className={`btn-press inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-bold border cursor-pointer ${
                          isSaved
                            ? 'bg-amber-50 border-amber-300 text-amber-950'
                            : 'bg-white border-stone-200 text-stone-700 hover:bg-stone-50'
                        }`}
                      >
                        {isSaved ? (
                          <BookmarkCheck className="w-3.5 h-3.5" />
                        ) : (
                          <Bookmark className="w-3.5 h-3.5" />
                        )}
                        <span>{isSaved ? t('common.savedScheme') : t('common.saveScheme')}</span>
                      </button>
                    )}

                    <a
                      href={s.officialApplicationUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="p-2 rounded-xl border border-stone-200 text-stone-600 hover:text-[#0f3d24] hover:border-emerald-300"
                      title={t('common.officialSite')}
                    >
                      <ExternalLink className="w-4 h-4" />
                    </a>

                    <Link
                      to={`/schemes/${s.id}`}
                      className="btn-press inline-flex items-center gap-1 px-4 py-2 rounded-xl bg-[#0f3d24] hover:bg-[#165b36] text-white text-xs font-bold"
                    >
                      <span>{t('common.viewDetails')}</span>
                      <ArrowRight className="w-3.5 h-3.5 text-yellow-300" />
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
