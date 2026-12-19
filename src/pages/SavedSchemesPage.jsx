import React from 'react';
import { Link } from 'react-router-dom';
import {
  BookmarkCheck,
  ExternalLink,
  Trash2,
  ArrowRight,
  ShieldAlert,
} from 'lucide-react';
import { useSchemes, TRACKING_STATUSES } from '../context/SchemesContext';
import { useLanguage } from '../context/LanguageContext';
import { StatusBadge, LevelBadge } from '../components/StatusBadge';

export default function SavedSchemesPage() {
  const {
    evaluationReport,
    savedSchemes,
    updateTrackingStatus,
    toggleSaveScheme,
  } = useSchemes();
  const { lang, pick } = useLanguage();

  const savedEntries = Object.values(savedSchemes);
  const evalMap = new Map(evaluationReport.results.map((r) => [r.schemeId, r]));

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6 animate-fade-in">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-stone-900">
          {lang === 'te'
            ? 'సేవ్ చేసిన పథకాలు & దరఖాస్తు ట్రాకింగ్'
            : 'Saved Schemes & Application Tracking'}
        </h1>
        <p className="text-sm text-stone-600 mt-1">
          {lang === 'te'
            ? 'మీ ఆసక్తి ఉన్న పథకాలను ట్రాక్ చేయండి మరియు అధికారిక ప్రభుత్వ పోర్టల్ ద్వారా దరఖాస్తు చేయండి.'
            : 'Track your preparation progress and keep official application portals handy.'}
        </p>
      </div>

      <div className="p-4 rounded-2xl bg-amber-50/90 border border-amber-200 flex items-start gap-3 text-xs sm:text-sm text-amber-950">
        <ShieldAlert className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
        <p>
          {lang === 'te'
            ? 'గమనిక: ఈ ట్రాకర్ మీ వ్యక్తిగత సహాయం కోసం మాత్రమే. దరఖాస్తును అధికారిక ప్రభుత్వ వెబ్‌సైట్‌లో మాత్రమే సమర్పించాలి.'
            : 'Important: Updating status here is for your personal tracking only. RythuSetu AI does not submit applications automatically — actual submission must be completed on the official government portal.'}
        </p>
      </div>

      {savedEntries.length === 0 ? (
        <div className="card-surface p-12 text-center space-y-3">
          <BookmarkCheck className="w-10 h-10 text-stone-400 mx-auto" />
          <h2 className="font-display text-lg font-bold text-stone-900">
            {lang === 'te' ? 'ఇంకా ఏ పథకం సేవ్ చేయలేదు' : 'No saved schemes yet'}
          </h2>
          <p className="text-sm text-stone-500">
            {lang === 'te'
              ? 'పథకాల పేజీ నుండి మీకు నచ్చిన పథకాలను సేవ్ చేయండి.'
              : 'Browse schemes and click "Save Scheme" to track your application preparation here.'}
          </p>
          <Link
            to="/schemes"
            className="btn-press inline-flex items-center gap-1.5 px-5 py-2.5 rounded-2xl bg-[#0f3d24] text-white text-sm font-bold"
          >
            <span>{lang === 'te' ? 'పథకాలు చూడండి' : 'Explore Schemes'}</span>
            <ArrowRight className="w-4 h-4 text-yellow-300" />
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {savedEntries.map((entry) => {
            const ev = evalMap.get(entry.schemeId);
            if (!ev) return null;
            const s = ev.scheme;

            return (
              <div key={entry.schemeId} className="card-surface p-6 sm:p-7 space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 mb-1.5">
                      <LevelBadge level={s.level} />
                      <StatusBadge status={ev.status} size="sm" />
                    </div>
                    <h2 className="font-display text-lg sm:text-xl font-extrabold text-stone-900">
                      {pick(s, 'name')}
                    </h2>
                  </div>

                  <button
                    type="button"
                    onClick={() => toggleSaveScheme(s.id)}
                    className="p-2 rounded-xl text-stone-400 hover:text-red-700 hover:bg-red-50 cursor-pointer"
                    title="Remove from saved"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                <div className="grid sm:grid-cols-2 gap-4 items-end">
                  <div>
                    <label className="block text-xs font-extrabold uppercase tracking-wider text-stone-500 mb-1.5">
                      {lang === 'te' ? 'దరఖాస్తు స్థితి' : 'Personal Application Status'}
                    </label>
                    <select
                      value={entry.status}
                      onChange={(e) =>
                        updateTrackingStatus(s.id, e.target.value, entry.notes)
                      }
                      className="w-full px-4 py-2.5 rounded-2xl border border-stone-300/90 bg-white text-sm font-semibold outline-none focus:ring-2 focus:ring-[#0f3d24]"
                    >
                      {TRACKING_STATUSES.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 sm:justify-end">
                    <Link
                      to={`/checklist?scheme=${s.id}`}
                      className="btn-press px-4 py-2.5 rounded-2xl border border-stone-300 hover:bg-stone-50 text-xs font-bold text-stone-800"
                    >
                      {lang === 'te' ? 'పత్రాల చెక్‌లిస్ట్' : 'Checklist'}
                    </Link>
                    <a
                      href={s.officialApplicationUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="btn-press inline-flex items-center gap-1.5 px-4 py-2.5 rounded-2xl bg-[#0f3d24] hover:bg-[#165b36] text-white text-xs font-bold"
                    >
                      <span>{lang === 'te' ? 'అధికారిక పోర్టల్' : 'Official Portal'}</span>
                      <ExternalLink className="w-3.5 h-3.5 text-yellow-300" />
                    </a>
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
