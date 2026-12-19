import React, { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Bookmark,
  BookmarkCheck,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  ClipboardCheck,
  Sparkles,
  ExternalLink,
  CalendarCheck,
  Building2,
  FileText,
  Bot,
  Info,
} from 'lucide-react';
import { useSchemes } from '../context/SchemesContext';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { StatusBadge, LevelBadge } from '../components/StatusBadge';
import { evaluateSchemeEligibility } from '../eligibility/engine';
import { explainSchemeWithAI } from '../services/aiService';

export default function SchemeDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { schemes, savedSchemes, toggleSaveScheme } = useSchemes();
  const { user, profile } = useAuth();
  const { lang, t, pick } = useLanguage();

  const [aiResult, setAiResult] = useState(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState('');

  const scheme = useMemo(() => schemes.find((s) => s.id === id), [schemes, id]);

  const evaluation = useMemo(() => {
    if (!scheme || !profile?.profileCompleted) return null;
    return evaluateSchemeEligibility(profile, scheme);
  }, [scheme, profile]);

  if (!scheme) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center space-y-4">
        <p className="font-display text-xl font-bold text-stone-900">Scheme not found</p>
        <Link to="/schemes" className="text-[#0f3d24] font-bold hover:underline">
          ← Back to all schemes
        </Link>
      </div>
    );
  }

  const isSaved = Boolean(savedSchemes[scheme.id]);
  const benefits = (lang === 'te' ? scheme.verifiedBenefitsTe : scheme.verifiedBenefits) || [];
  const processSteps =
    (lang === 'te' ? scheme.applicationProcessTe : scheme.applicationProcess) || [];

  const handleExplainWithAI = async () => {
    setAiLoading(true);
    setAiError('');
    try {
      const evalToUse = evaluation || evaluateSchemeEligibility(profile || {}, scheme);
      const res = await explainSchemeWithAI({
        scheme,
        evaluation: evalToUse,
        profile: profile || {},
        lang,
      });
      setAiResult(res);
    } catch (err) {
      setAiError(err.message || 'Unable to generate explanation right now.');
    } finally {
      setAiLoading(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6 animate-fade-in">
      <button
        type="button"
        onClick={() => navigate(-1)}
        className="inline-flex items-center gap-1.5 text-sm font-bold text-stone-600 hover:text-[#072314] cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>{lang === 'te' ? 'వెనుకకు వెళ్ళండి' : 'Back'}</span>
      </button>

      {/* Header Card */}
      <div className="card-surface p-6 sm:p-9 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center gap-2">
              <LevelBadge level={scheme.level} />
              <span className="px-3 py-0.5 rounded-full text-xs font-semibold bg-stone-100 text-stone-700">
                {pick(scheme, 'category')}
              </span>
              <span className="px-3 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200">
                {scheme.stateApplicability?.includes('ALL')
                  ? lang === 'te'
                    ? 'అన్ని రాష్ట్రాలు (కేంద్రం)'
                    : 'All India'
                  : scheme.stateApplicability?.join(', ')}
              </span>
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-stone-900">
              {pick(scheme, 'name')}
            </h1>
            <p className="inline-flex items-center gap-1.5 text-sm text-stone-600 font-medium">
              <Building2 className="w-4 h-4 text-emerald-800" />
              <span>{pick(scheme, 'department')}</span>
            </p>
          </div>

          {evaluation && <StatusBadge status={evaluation.status} />}
        </div>

        <p className="text-stone-700 leading-relaxed">{pick(scheme, 'description')}</p>

        {/* Action Buttons */}
        <div className="flex flex-wrap gap-3 pt-2">
          {user && (
            <button
              type="button"
              onClick={() => toggleSaveScheme(scheme.id)}
              className={`btn-press inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl text-sm font-bold border cursor-pointer ${
                isSaved
                  ? 'bg-amber-50 border-amber-300 text-amber-950'
                  : 'bg-white border-stone-300 text-stone-800 hover:bg-stone-50'
              }`}
            >
              {isSaved ? <BookmarkCheck className="w-4 h-4" /> : <Bookmark className="w-4 h-4" />}
              <span>{isSaved ? t('common.savedScheme') : t('common.saveScheme')}</span>
            </button>
          )}

          {user && (
            <Link
              to={`/checklist?scheme=${scheme.id}`}
              className="btn-press inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl border border-stone-300 hover:bg-stone-50 text-stone-800 text-sm font-bold"
            >
              <ClipboardCheck className="w-4 h-4 text-emerald-800" />
              <span>{t('common.viewChecklist')}</span>
            </Link>
          )}

          <button
            type="button"
            onClick={handleExplainWithAI}
            disabled={aiLoading}
            className="btn-press inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-yellow-400 hover:bg-yellow-300 text-[#072314] text-sm font-extrabold shadow-sm cursor-pointer"
          >
            <Sparkles className="w-4 h-4" />
            <span>
              {aiLoading
                ? lang === 'te'
                  ? 'AI వివరిస్తోంది...'
                  : 'Explaining...'
                : t('common.askAi')}
            </span>
          </button>

          <a
            href={scheme.officialApplicationUrl}
            target="_blank"
            rel="noreferrer"
            className="btn-press inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-[#0f3d24] hover:bg-[#165b36] text-white text-sm font-bold shadow-sm"
          >
            <span>
              {lang === 'te' ? 'అధికారిక దరఖాస్తు వెబ్‌సైట్' : 'Visit Official Application Website'}
            </span>
            <ExternalLink className="w-4 h-4 text-yellow-300" />
          </a>
        </div>
      </div>

      {/* AI Explanation Panel */}
      {(aiResult || aiError) && (
        <div className="card-surface p-6 sm:p-7 border-l-4 border-l-yellow-400 space-y-3 animate-fade-in">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 font-display font-bold text-[#072314]">
              <Bot className="w-5 h-5 text-emerald-800" />
              <span>
                {lang === 'te' ? 'రైతుసేతు AI సరళ వివరణ' : 'RythuSetu AI Farmer Explanation'}
              </span>
            </div>
            {aiResult && (
              <span
                className={`text-xs px-3 py-1 rounded-full font-bold ${
                  aiResult.mode === 'gemini-live'
                    ? 'bg-emerald-100 text-emerald-800'
                    : 'bg-amber-100 text-amber-800'
                }`}
              >
                {aiResult.mode === 'gemini-live'
                  ? 'Gemini AI Grounded Response'
                  : 'Verified Rule Summary (Demo Fallback)'}
              </span>
            )}
          </div>
          {aiError ? (
            <p className="text-sm text-red-700">{aiError}</p>
          ) : (
            <div className="text-sm text-stone-800 whitespace-pre-line leading-relaxed">
              {aiResult.text}
            </div>
          )}
          <div className="pt-2">
            <Link
              to={`/assistant?scheme=${scheme.id}`}
              className="text-xs font-extrabold text-[#0f3d24] hover:underline"
            >
              {lang === 'te'
                ? 'AI సహాయకుడితో మరింత చాట్ చేయండి →'
                : 'Ask follow-up questions in AI Assistant →'}
            </Link>
          </div>
        </div>
      )}

      {/* Deterministic Eligibility Breakdown */}
      {evaluation ? (
        <div className="card-surface p-6 sm:p-7 space-y-4">
          <h2 className="font-display text-lg sm:text-xl font-extrabold text-stone-900">
            {lang === 'te'
              ? 'మీ అర్హత పరిశీలన వివరాలు (నియమ ఆధారిత)'
              : 'Your Transparent Eligibility Breakdown'}
          </h2>
          <p className="text-sm text-stone-700 font-medium">
            {lang === 'te' ? evaluation.reasonsTe[0] : evaluation.reasons[0]}
          </p>

          <div className="space-y-2.5">
            {evaluation.conditionsEvaluated.map((c) => {
              const Icon =
                c.state === 'satisfied'
                  ? CheckCircle2
                  : c.state === 'unknown'
                  ? AlertTriangle
                  : XCircle;
              const boxClass =
                c.state === 'satisfied'
                  ? 'bg-emerald-50/70 border-emerald-200'
                  : c.state === 'unknown'
                  ? 'bg-amber-50/70 border-amber-200'
                  : 'bg-red-50/70 border-red-200';
              const iconClass =
                c.state === 'satisfied'
                  ? 'text-emerald-600'
                  : c.state === 'unknown'
                  ? 'text-amber-600'
                  : 'text-red-600';

              return (
                <div
                  key={c.key}
                  className={`flex items-start gap-3 p-4 rounded-2xl border ${boxClass}`}
                >
                  <Icon className={`w-5 h-5 shrink-0 mt-0.5 ${iconClass}`} />
                  <div className="text-sm">
                    <p className="font-bold text-stone-900">
                      {lang === 'te' ? c.labelTe : c.label}
                    </p>
                    <p className="text-stone-700 text-xs sm:text-sm mt-0.5">
                      {lang === 'te' ? c.detailTe : c.detail}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="card-surface p-5 flex items-center justify-between gap-4 bg-emerald-50/60 border-emerald-200">
          <div className="flex items-center gap-3 text-sm text-[#072314]">
            <Info className="w-5 h-5 text-emerald-800 shrink-0" />
            <span>
              {lang === 'te'
                ? 'ఈ పథకానికి మీ వ్యక్తిగత అర్హత తెలుసుకోవడానికి లాగిన్ అయి ప్రొఫైల్ పూర్తి చేయండి.'
                : 'Sign in and complete your farmer profile to run a personalized eligibility check for this scheme.'}
            </span>
          </div>
          <Link
            to="/login"
            className="px-4 py-2 rounded-xl bg-[#0f3d24] text-white text-xs font-bold shrink-0"
          >
            {t('nav.login')}
          </Link>
        </div>
      )}

      <div className="card-surface p-5 flex flex-wrap items-center justify-between gap-3 border-l-4 border-l-amber-400 bg-amber-50/60">
        <div className="flex items-start gap-2.5 text-sm text-stone-800">
          <CalendarCheck className="w-5 h-5 text-amber-700 shrink-0" />
          <div>
            <p className="font-bold">{t('common.documentsDeadline')}</p>
            <p className="text-stone-600">
              {scheme.applicationDeadline
                ? new Date(`${scheme.applicationDeadline}T00:00:00`).toLocaleDateString(
                    lang === 'te' ? 'te-IN' : 'en-IN'
                  )
                : t('common.deadlineUnavailable')}
            </p>
          </div>
        </div>
        <a
          href={scheme.officialApplicationUrl}
          target="_blank"
          rel="noreferrer"
          className="text-sm font-bold text-[#0f3d24] hover:underline"
        >
          {t('common.officialSite')}
        </a>
      </div>

      {/* Benefits & Documents */}
      <div className="grid md:grid-cols-2 gap-6">
        <div className="card-surface p-6 sm:p-7 space-y-3.5">
          <h2 className="font-display text-lg font-extrabold text-stone-900">
            {lang === 'te' ? 'ధృవీకరించబడిన ప్రయోజనాలు' : 'Verified Scheme Benefits'}
          </h2>
          <ul className="space-y-2.5 text-sm text-stone-700">
            {benefits.map((b) => (
              <li key={b} className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>{b}</span>
              </li>
            ))}
          </ul>
          {scheme.combinationRules && (
            <div className="mt-4 pt-3.5 border-t border-stone-100 text-xs text-stone-600 leading-relaxed">
              <strong className="text-stone-800">
                {lang === 'te' ? 'ఇతర పథకాలతో కలయిక: ' : 'Scheme Combination Note: '}
              </strong>
              {scheme.combinationRules}
            </div>
          )}
        </div>

        <div className="card-surface p-6 sm:p-7 space-y-3.5">
          <h2 className="font-display text-lg font-extrabold text-stone-900">
            {lang === 'te' ? 'అవసరమైన పత్రాలు' : 'Required Documents'}
          </h2>
          <ul className="space-y-3">
            {(scheme.requiredDocuments || []).map((doc) => (
              <li key={doc.id} className="flex items-start gap-2.5 text-sm">
                <FileText className="w-4 h-4 text-emerald-800 shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold text-stone-900">
                    {lang === 'te' && doc.nameTe ? doc.nameTe : doc.name}
                  </p>
                  <p className="text-xs text-stone-500">
                    {lang === 'te' && doc.whyTe ? doc.whyTe : doc.why}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Application Process & Official Metadata */}
      <div className="card-surface p-6 sm:p-7 space-y-4">
        <h2 className="font-display text-lg font-extrabold text-stone-900">
          {lang === 'te' ? 'అధికారిక దరఖాస్తు విధానం' : 'Official Application Procedure'}
        </h2>
        <ol className="space-y-2.5 text-sm text-stone-700 list-decimal list-inside">
          {processSteps.map((st, idx) => (
            <li key={idx} className="leading-relaxed">
              {st}
            </li>
          ))}
        </ol>

        <div className="pt-4 border-t border-stone-200 flex flex-wrap items-center justify-between gap-3 text-xs text-stone-600">
          <div className="space-y-1">
            <p>
              <strong>{lang === 'te' ? 'నియమాల వెర్షన్:' : 'Rule Version:'}</strong>{' '}
              {scheme.ruleVersion || 'Verified Baseline'}
            </p>
            <p className="inline-flex items-center gap-1.5">
              <CalendarCheck className="w-3.5 h-3.5 text-emerald-800" />
              <strong>{t('common.lastVerified')}:</strong> {scheme.lastVerifiedDate}
            </p>
          </div>

          <a
            href={scheme.officialSourceUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 text-[#0f3d24] font-bold hover:underline"
          >
            <span>{lang === 'te' ? 'అధికారిక సమాచార మూలం' : 'Official Source Link'}</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>
    </div>
  );
}
