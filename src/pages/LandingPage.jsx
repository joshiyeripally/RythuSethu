import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  ClipboardList,
  Globe,
  HelpCircle,
  Layers,
  ShieldCheck,
  Sparkles,
  Sprout,
  ChevronDown,
  FileCheck2,
  ExternalLink,
  Bot,
  Award,
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';

export default function LandingPage() {
  const { lang, toggleLanguage, t } = useLanguage();
  const { user, profile } = useAuth();
  const [openFaq, setOpenFaq] = useState(0);

  const faqs =
    lang === 'te'
      ? [
          {
            q: 'రైతుసేతు AI నాకు ప్రభుత్వం నుండి పథకం వస్తుందని గ్యారెంటీ ఇస్తుందా?',
            a: 'లేదు. మేము ప్రభుత్వ అధికారిక నిబంధనల ఆధారంగా పారదర్శకంగా మీ అర్హతను చూపిస్తాము. ఏవైనా వివరాలు లేకపోతే "అర్హత అవకాశం ఉంది" అని స్పష్టంగా చెబుతాము. తుది ఆమోదం అధికారిక ప్రభుత్వ పోర్టల్ ద్వారానే జరుగుతుంది.',
          },
          {
            q: 'కౌలు రైతులకు ఏ పథకాలు వర్తిస్తాయో తెలుసుకోవచ్చా?',
            a: 'అవును. భూమి యాజమాన్యంలో "కౌలు (Leased)" ఎంచుకుంటే, CCRC కార్డు లేదా కౌలు ఒప్పందం అవసరమయ్యే పథకాలు ఏవో మరియు సొంత భూమి తప్పనిసరి అయిన పథకాలు ఏవో స్పష్టంగా చూపిస్తుంది.',
          },
          {
            q: 'ఇది తెలుగులో పనిచేస్తుందా?',
            a: 'అవును! పైన ఉన్న భాష బటన్ ద్వారా ఎప్పుడైనా తెలుగు లేదా English కు మారవచ్చు. AI సహాయకుడు కూడా సరళమైన తెలుగులో సమాధానాలు ఇస్తుంది.',
          },
          {
            q: 'నా వ్యక్తిగత సమాచారం సురక్షితంగా ఉంటుందా?',
            a: 'మీ మొబైల్ OTP లాగిన్ ద్వారా మీ ప్రొఫైల్ మీ ఖాతాకు మాత్రమే పరిమితం చేయబడి ఉంటుంది. ఇతర రైతులు మీ వివరాలను చూడలేరు.',
          },
        ]
      : [
          {
            q: 'Does RythuSetu AI guarantee that I will receive a government benefit?',
            a: 'No. RythuSetu AI evaluates your profile against verified official rules transparently. If any detail is missing or requires state portal verification, we mark it as "Possibly Eligible" instead of guessing. Final approval always happens on the official government portal.',
          },
          {
            q: 'Can tenant farmers with leased land use RythuSetu AI?',
            a: 'Yes! Selecting "Leased" land ownership accurately separates landowner-only schemes (like PM-KISAN) from tenant-inclusive schemes (like PMFBY, KCC, or AP CCRC-supported schemes).',
          },
          {
            q: 'Does the platform support both Telugu and English?',
            a: 'Yes. You can switch between English and తెలుగు anytime from the navigation bar, and our Gemini-powered assistant explains complex rules in simple farmer-friendly Telugu or English.',
          },
          {
            q: 'Does RythuSetu AI submit applications on my behalf?',
            a: 'No. We help you check eligibility, prepare your personalized document checklist, track progress, and direct you to the verified official government portal for safe submission.',
          },
        ];

  const primaryHref = user
    ? profile?.profileCompleted
      ? '/dashboard'
      : '/wizard'
    : '/login';

  return (
    <div>
      {/* Modern Editorial Hero */}
      <section className="hero-spotlight relative overflow-hidden text-white">
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24 lg:py-28">
          <div className="grid lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-7 space-y-6 animate-fade-in">
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/10 backdrop-blur border border-white/15 text-yellow-300 text-xs sm:text-sm font-semibold">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                <span>{t('landing.badge')}</span>
              </div>

              <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.08]">
                {t('landing.heroTitle')}
              </h1>

              <p className="text-base sm:text-lg text-emerald-100/90 max-w-2xl leading-relaxed">
                {t('landing.heroSub')}
              </p>

              <div className="flex flex-col sm:flex-row gap-3.5 pt-2">
                <Link
                  to={primaryHref}
                  className="btn-press inline-flex items-center justify-center gap-2.5 px-7 py-4 rounded-2xl bg-yellow-400 hover:bg-yellow-300 text-[#072314] font-extrabold text-base shadow-[0_10px_30px_rgba(250,204,21,0.3)]"
                >
                  <span>{t('landing.ctaPrimary')}</span>
                  <ArrowRight className="w-5 h-5" />
                </Link>
                <Link
                  to="/schemes"
                  className="btn-press inline-flex items-center justify-center gap-2 px-7 py-4 rounded-2xl bg-white/10 hover:bg-white/18 backdrop-blur border border-white/20 text-white font-semibold text-base"
                >
                  <span>{t('landing.ctaSecondary')}</span>
                </Link>
              </div>

              <div className="flex flex-wrap items-center gap-x-6 gap-y-2.5 pt-3 text-xs sm:text-sm text-emerald-100/85">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-yellow-300" />
                  {lang === 'te' ? 'పారదర్శక నియమ ఆధారిత అర్హత' : 'Deterministic Rule Engine'}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-yellow-300" />
                  {lang === 'te' ? 'తెలుగు & English మద్దతు' : 'Telugu & English Support'}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-yellow-300" />
                  {lang === 'te' ? 'అధికారిక ప్రభుత్వ లింకులు' : 'Verified Official Sources'}
                </span>
              </div>
            </div>

            {/* Glassmorphic Live Preview Card */}
            <div className="lg:col-span-5 animate-fade-in">
              <div className="glass-panel rounded-3xl p-6 sm:p-7 text-stone-900 space-y-5">
                <div className="flex items-center justify-between border-b border-stone-200/80 pb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-2xl bg-[#0f3d24] text-yellow-300 flex items-center justify-center font-extrabold text-sm">
                      VR
                    </div>
                    <div>
                      <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-800">
                        {lang === 'te' ? 'ప్రత్యక్ష అర్హత ప్రివ్యూ' : 'Live Eligibility Preview'}
                      </p>
                      <p className="font-bold text-stone-900 text-sm sm:text-base">
                        {lang === 'te' ? 'వెంకట రావు • గుంటూరు, AP' : 'Venkata Rao • Guntur, AP'}
                      </p>
                    </div>
                  </div>
                  <span className="px-3 py-1 rounded-full bg-emerald-100 text-emerald-900 text-xs font-extrabold">
                    3.5 Acres
                  </span>
                </div>

                <div className="space-y-3">
                  <div className="flex items-center justify-between p-3.5 rounded-2xl bg-emerald-50/90 border border-emerald-200/80">
                    <div>
                      <p className="font-bold text-sm text-stone-900">PM-KISAN</p>
                      <p className="text-xs text-stone-600">
                        {lang === 'te' ? 'సొంత సాగు భూమి అర్హత సరిపోయింది' : 'Owned cultivable land & KYC matched'}
                      </p>
                    </div>
                    <span className="px-2.5 py-1 rounded-full bg-emerald-600 text-white text-[11px] font-bold shrink-0">
                      {t('status.ELIGIBLE')}
                    </span>
                  </div>

                  <div className="flex items-center justify-between p-3.5 rounded-2xl bg-amber-50/90 border border-amber-200/80">
                    <div>
                      <p className="font-bold text-sm text-stone-900">PMFBY Crop Insurance</p>
                      <p className="text-xs text-stone-600">
                        {lang === 'te' ? 'సీజన్ పంట నోటిఫికేషన్ తనిఖీ అవసరం' : 'Seasonal crop notification check pending'}
                      </p>
                    </div>
                    <span className="px-2.5 py-1 rounded-full bg-amber-500 text-white text-[11px] font-bold shrink-0">
                      {t('status.POSSIBLY ELIGIBLE')}
                    </span>
                  </div>

                  <div className="flex items-center justify-between p-3.5 rounded-2xl bg-stone-100/80 border border-stone-200">
                    <div>
                      <p className="font-bold text-sm text-stone-900">Telangana Rythu Bima</p>
                      <p className="text-xs text-stone-600">
                        {lang === 'te' ? 'తెలంగాణ రాష్ట్రానికి మాత్రమే వర్తిస్తుంది' : 'Applicable to Telangana residents only'}
                      </p>
                    </div>
                    <span className="px-2.5 py-1 rounded-full bg-stone-500 text-white text-[11px] font-bold shrink-0">
                      {t('status.NOT ELIGIBLE')}
                    </span>
                  </div>
                </div>

                <div className="p-3 rounded-2xl bg-[#0f3d24]/5 border border-[#0f3d24]/10 flex items-center gap-2.5 text-xs text-stone-700">
                  <Sparkles className="w-4 h-4 text-amber-500 shrink-0" />
                  <span>
                    {lang === 'te'
                      ? 'Gemini AI పథకాలను సరళమైన తెలుగులో వివరిస్తుంది — అర్హత నియమాలు 100% పారదర్శకం.'
                      : 'Gemini AI simplifies rules in your language while eligibility stays 100% deterministic.'}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Metrics Trust Strip */}
      <section className="bg-white border-b border-stone-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center md:text-left">
            {[
              {
                val: '11+',
                label: lang === 'te' ? 'ధృవీకరించిన కేంద్ర & రాష్ట్ర పథకాలు' : 'Verified Central & State Schemes',
              },
              {
                val: 'EN / తెలుగు',
                label: lang === 'te' ? 'ద్విభాషా రైతు సహాయకుడు' : 'Bilingual Farmer Experience',
              },
              {
                val: '100%',
                label: lang === 'te' ? 'నియమ ఆధారిత అర్హత నిర్ధారణ' : 'Deterministic Rule Transparency',
              },
              {
                val: '0%',
                label: lang === 'te' ? 'అసంపూర్తి వివరాలపై అబద్ధపు హామీలు' : 'Guesswork on Missing Information',
              },
            ].map((stat) => (
              <div key={stat.label} className="space-y-0.5">
                <p className="font-display text-2xl sm:text-3xl font-extrabold text-[#0f3d24]">
                  {stat.val}
                </p>
                <p className="text-xs sm:text-sm text-stone-500 font-medium">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* The Problem Farmers Face */}
      <section className="soft-grid-bg py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mx-auto text-center space-y-3 mb-14">
            <span className="inline-block px-3 py-1 rounded-full bg-emerald-100/80 text-emerald-900 text-xs font-extrabold uppercase tracking-widest">
              {lang === 'te' ? 'అసలు సమస్య' : 'The Challenge'}
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-stone-900">
              {t('landing.problemTitle')}
            </h2>
            <p className="text-stone-600 leading-relaxed">{t('landing.problemDesc')}</p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {[
              {
                icon: Layers,
                accent: 'bg-emerald-100 text-emerald-900',
                title: lang === 'te' ? 'చెల్లాచెదురైన వెబ్‌సైట్లు' : 'Scattered Portals & Rules',
                desc:
                  lang === 'te'
                    ? 'కేంద్ర మరియు రాష్ట్ర ప్రభుత్వ పథకాల వివరాలు వేర్వేరు పోర్టల్స్‌లో ఉండటంతో రైతులకు గందరగోళం కలుగుతుంది.'
                    : 'Central and state rules live across dozens of separate portals with frequent policy revisions.',
              },
              {
                icon: HelpCircle,
                accent: 'bg-amber-100 text-amber-900',
                title: lang === 'te' ? 'క్లిష్టమైన అర్హత షరతులు' : 'Opaque Eligibility Criteria',
                desc:
                  lang === 'te'
                    ? 'భూమి విస్తీర్ణం, కౌలు హక్కులు, వయస్సు లేదా పన్ను మినహాయింపులు సామాన్య రైతుకు సులభంగా అర్థం కావు.'
                    : 'Land ceilings, tenant CCRC requirements, and age limits are buried inside dense PDF notifications.',
              },
              {
                icon: FileCheck2,
                accent: 'bg-green-900/10 text-green-900',
                title: lang === 'te' ? 'పత్రాల లోపంతో తిరస్కరణ' : 'Document Confusion',
                desc:
                  lang === 'te'
                    ? 'సరైన పత్రాలు ముందుగా సిద్ధం చేయకపోవడం వల్ల దరఖాస్తులు తిరస్కరించబడుతున్నాయి.'
                    : 'Farmers make repeated trips to offices because scheme-specific document lists are unclear upfront.',
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="card-surface card-surface-hover p-7 space-y-4">
                  <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${item.accent}`}>
                    <Icon className="w-6 h-6" />
                  </div>
                  <h3 className="font-display font-bold text-xl text-stone-900">{item.title}</h3>
                  <p className="text-sm text-stone-600 leading-relaxed">{item.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* How RythuSetu AI Works - 3 Steps */}
      <section className="bg-white border-y border-stone-200/80 py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-14 space-y-3">
            <span className="inline-block px-3 py-1 rounded-full bg-yellow-100 text-amber-950 text-xs font-extrabold uppercase tracking-widest">
              {lang === 'te' ? '3 సులభమైన దశలు' : 'Three Simple Steps'}
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-stone-900">
              {t('landing.howTitle')}
            </h2>
          </div>

          <div className="grid md:grid-cols-3 gap-7">
            {[
              {
                step: '01',
                icon: Sprout,
                title: t('landing.step1Title'),
                desc: t('landing.step1Desc'),
              },
              {
                step: '02',
                icon: ShieldCheck,
                title: t('landing.step2Title'),
                desc: t('landing.step2Desc'),
              },
              {
                step: '03',
                icon: ClipboardList,
                title: t('landing.step3Title'),
                desc: t('landing.step3Desc'),
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.step}
                  className="relative rounded-3xl bg-[#f8f7f2] border border-stone-200/80 p-7 space-y-4"
                >
                  <div className="flex items-center justify-between">
                    <div className="w-12 h-12 rounded-2xl bg-[#0f3d24] text-yellow-300 flex items-center justify-center shadow-sm">
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className="font-display text-3xl font-extrabold text-stone-300">
                      {item.step}
                    </span>
                  </div>
                  <h3 className="font-display font-bold text-xl text-[#072314]">{item.title}</h3>
                  <p className="text-sm text-stone-600 leading-relaxed">{item.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Trust & Bilingual Bento Showcase */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="grid lg:grid-cols-12 gap-8 items-stretch">
          <div className="lg:col-span-6 rounded-3xl bg-gradient-to-br from-[#072314] to-[#134e2e] text-white p-8 sm:p-10 space-y-5 shadow-lg">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-yellow-300 font-bold text-xs">
              <ShieldCheck className="w-4 h-4" />
              <span>{t('landing.trustTitle')}</span>
            </div>
            <h3 className="font-display text-2xl sm:text-3xl font-extrabold leading-tight">
              {lang === 'te'
                ? 'అబద్ధపు హామీలు లేవు — పూర్తి నిజాయితీ & ఆధారాలు'
                : 'Zero Hallucinated Rules. Zero False Promises.'}
            </h3>
            <p className="text-emerald-100/90 text-sm sm:text-base leading-relaxed">
              {t('landing.trustDesc')}
            </p>
            <div className="space-y-3 pt-2 text-sm text-emerald-50">
              <div className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-yellow-300 mt-0.5 shrink-0" />
                <span>
                  {lang === 'te'
                    ? 'సమాచారం లేకపోతే అనర్హులుగా చూపదు — "అర్హత అవకాశం"గా చూపిస్తుంది.'
                    : 'Missing profile fields are never treated as failed eligibility checks.'}
                </span>
              </div>
              <div className="flex items-start gap-2.5">
                <ExternalLink className="w-4 h-4 text-yellow-300 mt-0.5 shrink-0" />
                <span>
                  {lang === 'te'
                    ? 'ప్రతి పథకానికి అధికారిక ప్రభుత్వ సోర్స్ URL మరియు చివరిగా తనిఖీ చేసిన తేదీ ఉంటుంది.'
                    : 'Every scheme displays verified official source URLs and last-verified dates.'}
                </span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6 card-surface p-8 sm:p-10 space-y-5 flex flex-col justify-between">
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-2">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-[#0f3d24] font-bold text-xs">
                  <Bot className="w-4 h-4 text-emerald-700" />
                  <span>{lang === 'te' ? 'రైతు భాషలో AI సహాయం' : 'Bilingual AI Assistant'}</span>
                </div>
                <button
                  type="button"
                  onClick={toggleLanguage}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-800 hover:underline cursor-pointer"
                >
                  <Globe className="w-3.5 h-3.5" />
                  <span>{lang === 'en' ? 'Preview in తెలుగు' : 'Switch to English'}</span>
                </button>
              </div>

              <h3 className="font-display text-2xl sm:text-3xl font-extrabold text-stone-900">
                {lang === 'te'
                  ? 'తెలుగు & English లో తక్షణ సమాధానాలు'
                  : 'Simple Telugu & English Explanations'}
              </h3>
              <p className="text-stone-600 text-sm sm:text-base leading-relaxed">
                {lang === 'te'
                  ? 'రైతు సహాయకుడు మీ ప్రొఫైల్ మరియు ధృవీకరించబడిన పథకాల వివరాలను ఉపయోగించి, "నాకు PM-KISAN ఎందుకు రాదు?", "నేను ఏ పత్రాలు సిద్ధం చేయాలి?" వంటి ప్రశ్నలకు సరళమైన తెలుగులో సమాధానం ఇస్తుంది.'
                  : 'Ask questions in plain English or Telugu — from "Why am I not eligible for PM-KISAN?" to "What should I do if my land is leased?" — and get grounded, practical answers.'}
              </p>
            </div>

            <div className="pt-3 flex flex-wrap gap-2">
              {[
                'PM-KISAN',
                'PMFBY',
                'Kisan Credit Card',
                'PMKSY Drip',
                'AP Annadata Sukhibhava',
                'TS Rythu Bharosa',
                'TS Rythu Bima',
              ].map((tag) => (
                <span
                  key={tag}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#f8f7f2] border border-stone-200 text-[#0f3d24] text-xs font-bold"
                >
                  <Award className="w-3 h-3 text-amber-500" />
                  {tag}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* FAQs */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
        <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-stone-900 text-center mb-8">
          {t('landing.faqTitle')}
        </h2>
        <div className="space-y-3">
          {faqs.map((item, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div key={item.q} className="card-surface overflow-hidden">
                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                  className="w-full flex items-center justify-between gap-4 p-5 sm:p-6 text-left font-bold text-stone-900 cursor-pointer hover:bg-stone-50/70 transition-colors"
                >
                  <span>{item.q}</span>
                  <ChevronDown
                    className={`w-5 h-5 text-stone-500 transition-transform duration-200 shrink-0 ${
                      isOpen ? 'rotate-180 text-[#0f3d24]' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="px-5 sm:px-6 pb-5 text-sm text-stone-600 leading-relaxed border-t border-stone-100 pt-3.5 animate-fade-in">
                    {item.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
