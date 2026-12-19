import React, { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  CheckSquare,
  Square,
  ClipboardCheck,
  ExternalLink,
  AlertCircle,
} from 'lucide-react';
import { useSchemes } from '../context/SchemesContext';
import { useLanguage } from '../context/LanguageContext';
import { StatusBadge } from '../components/StatusBadge';

export default function ChecklistPage() {
  const { evaluationReport, checklistProgress, toggleChecklistItem } = useSchemes();
  const { lang, pick } = useLanguage();
  const [searchParams] = useSearchParams();
  const [selectedSchemeId, setSelectedSchemeId] = useState(
    searchParams.get('scheme') || 'ALL'
  );

  const actionableSchemes = useMemo(() => {
    return evaluationReport.results.filter(
      (r) => r.status === 'ELIGIBLE' || r.status === 'POSSIBLY ELIGIBLE'
    );
  }, [evaluationReport.results]);

  const displayed = useMemo(() => {
    if (selectedSchemeId === 'ALL') return actionableSchemes;
    return actionableSchemes.filter((r) => r.schemeId === selectedSchemeId);
  }, [actionableSchemes, selectedSchemeId]);

  const stats = useMemo(() => {
    let total = 0;
    let done = 0;
    actionableSchemes.forEach((ev) => {
      (ev.requiredDocuments || []).forEach((doc) => {
        total += 1;
        if (checklistProgress[`${ev.schemeId}__${doc.id}`]) done += 1;
      });
    });
    return {
      total,
      done,
      pending: Math.max(0, total - done),
      pct: total ? Math.round((done / total) * 100) : 0,
    };
  }, [actionableSchemes, checklistProgress]);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-stone-900">
            {lang === 'te' ? 'వ్యక్తిగత పత్రాల చెక్‌లిస్ట్' : 'Personalized Document Checklist'}
          </h1>
          <p className="text-sm text-stone-600 mt-1">
            {lang === 'te'
              ? 'మీకు అర్హత లేదా అవకాశం ఉన్న పథకాలకు మాత్రమే అవసరమైన పత్రాలు ఇక్కడ చూపబడతాయి.'
              : 'Tailored scheme-by-scheme document checklist for your Eligible and Possibly Eligible schemes.'}
          </p>
        </div>

        <select
          value={selectedSchemeId}
          onChange={(e) => setSelectedSchemeId(e.target.value)}
          className="px-4 py-2.5 rounded-2xl border border-stone-300/90 bg-white text-sm font-semibold outline-none focus:ring-2 focus:ring-[#0f3d24]"
        >
          <option value="ALL">
            {lang === 'te' ? 'అన్ని అర్హత పథకాలు' : 'All Actionable Schemes'}
          </option>
          {actionableSchemes.map((ev) => (
            <option key={ev.schemeId} value={ev.schemeId}>
              {pick(ev.scheme, 'shortName') || pick(ev.scheme, 'name')}
            </option>
          ))}
        </select>
      </div>

      {/* Overall Completion Card */}
      <div className="card-surface p-6 sm:p-7 space-y-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 font-display font-bold text-stone-900 text-lg">
            <div className="w-9 h-9 rounded-xl bg-emerald-100 text-[#0f3d24] flex items-center justify-center">
              <ClipboardCheck className="w-5 h-5" />
            </div>
            <span>
              {lang === 'te' ? 'మొత్తం పత్రాల సిద్ధత' : 'Overall Checklist Completion'}
            </span>
          </div>
          <span className="font-display text-sm sm:text-base font-extrabold text-[#0f3d24]">
            {stats.done} / {stats.total} {lang === 'te' ? 'సిద్ధం' : 'prepared'} ({stats.pct}%)
          </span>
        </div>

        <div className="w-full h-3.5 rounded-full bg-stone-100 overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-[#0f3d24] to-emerald-500 transition-all duration-300 rounded-full"
            style={{ width: `${stats.pct}%` }}
          />
        </div>
        <p className="text-xs text-stone-500 font-medium">
          {lang === 'te'
            ? `ఇంకా ${stats.pending} పత్రాలు సిద్ధం చేయాల్సి ఉంది.`
            : `${stats.pending} document item(s) still pending preparation across your matched schemes.`}
        </p>
      </div>

      {displayed.length === 0 ? (
        <div className="card-surface p-10 text-center space-y-3">
          <AlertCircle className="w-8 h-8 text-amber-600 mx-auto" />
          <p className="font-display font-bold text-stone-900">
            {lang === 'te'
              ? 'ప్రస్తుతం అర్హత లేదా అవకాశం ఉన్న పథకాలు లేవు.'
              : 'No Eligible or Possibly Eligible schemes found for your current profile.'}
          </p>
          <Link to="/schemes" className="text-sm font-bold text-[#0f3d24] hover:underline">
            {lang === 'te' ? 'అన్ని పథకాలు చూడండి →' : 'Explore all schemes →'}
          </Link>
        </div>
      ) : (
        <div className="space-y-5">
          {displayed.map((ev) => {
            const docs = ev.requiredDocuments || [];
            const schemeDone = docs.filter(
              (d) => checklistProgress[`${ev.schemeId}__${d.id}`]
            ).length;

            return (
              <div key={ev.schemeId} className="card-surface p-6 sm:p-7 space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-stone-100 pb-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 mb-1.5">
                      <StatusBadge status={ev.status} size="sm" />
                      <span className="text-xs font-bold text-stone-500">
                        {schemeDone}/{docs.length} {lang === 'te' ? 'పూర్తి' : 'ready'}
                      </span>
                    </div>
                    <h2 className="font-display text-lg sm:text-xl font-extrabold text-stone-900">
                      {pick(ev.scheme, 'name')}
                    </h2>
                  </div>

                  <div className="flex items-center gap-3 text-xs font-bold">
                    <Link
                      to={`/schemes/${ev.schemeId}`}
                      className="text-[#0f3d24] hover:underline"
                    >
                      {lang === 'te' ? 'పథకం వివరాలు' : 'Scheme Details'}
                    </Link>
                    <a
                      href={ev.officialApplicationUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-stone-600 hover:text-[#0f3d24]"
                    >
                      <span>{lang === 'te' ? 'పోర్టల్' : 'Portal'}</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                </div>

                <div className="space-y-2.5">
                  {docs.map((doc) => {
                    const checked = Boolean(checklistProgress[`${ev.schemeId}__${doc.id}`]);
                    return (
                      <button
                        key={doc.id}
                        type="button"
                        onClick={() => toggleChecklistItem(ev.schemeId, doc.id)}
                        className={`btn-press w-full text-left flex items-start gap-3.5 p-4 rounded-2xl border transition-colors cursor-pointer ${
                          checked
                            ? 'bg-emerald-50/80 border-emerald-200'
                            : 'bg-white border-stone-200 hover:bg-stone-50/80'
                        }`}
                      >
                        {checked ? (
                          <CheckSquare className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                        ) : (
                          <Square className="w-5 h-5 text-stone-400 shrink-0 mt-0.5" />
                        )}
                        <div>
                          <p
                            className={`text-sm font-bold ${
                              checked ? 'line-through text-emerald-900' : 'text-stone-900'
                            }`}
                          >
                            {lang === 'te' && doc.nameTe ? doc.nameTe : doc.name}
                          </p>
                          <p className="text-xs text-stone-600 mt-0.5">
                            <span className="font-bold">
                              {lang === 'te' ? 'ఎందుకు అవసరం: ' : 'Why required: '}
                            </span>
                            {lang === 'te' && doc.whyTe ? doc.whyTe : doc.why}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
