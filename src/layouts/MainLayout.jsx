import React from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import { ShieldCheck, Sprout } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

export default function MainLayout({ children }) {
  const { lang } = useLanguage();

  return (
    <div className="min-h-screen flex flex-col bg-[#f8f7f2]">
      <Navbar />
      <main className="flex-1">{children}</main>
      <footer className="border-t border-stone-200/80 bg-white mt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid md:grid-cols-12 gap-8 items-start pb-8 border-b border-stone-100">
            <div className="md:col-span-6 space-y-3">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-[#0f3d24] text-yellow-300 flex items-center justify-center">
                  <Sprout className="w-5 h-5" />
                </div>
                <div>
                  <p className="font-display font-extrabold text-[#072314] text-base">
                    RythuSetu AI
                  </p>
                  <p className="text-xs text-stone-500">Bridging Farmers to Their Benefits</p>
                </div>
              </div>
              <p className="text-xs sm:text-sm text-stone-600 max-w-md leading-relaxed">
                {lang === 'te'
                  ? 'గమనిక: ఇది సమాచార మరియు అర్హత సహాయ వేదిక. దరఖాస్తు చేసే ముందు అధికారిక ప్రభుత్వ పోర్టల్‌లో తుది నిర్ధారణ చేసుకోండి.'
                  : 'Built for transparency in agricultural welfare discovery. Eligibility is computed deterministically from verified official rules — always verify and submit on official government portals.'}
              </p>
            </div>

            <div className="md:col-span-3 space-y-2 text-sm">
              <p className="font-bold text-stone-900 text-xs uppercase tracking-wider">
                {lang === 'te' ? 'త్వరిత లింకులు' : 'Platform'}
              </p>
              <div className="flex flex-col gap-1.5 text-stone-600 text-xs sm:text-sm">
                <Link to="/schemes" className="hover:text-[#0f3d24]">
                  {lang === 'te' ? 'ప్రభుత్వ పథకాలు' : 'Explore Schemes'}
                </Link>
                <Link to="/login" className="hover:text-[#0f3d24]">
                  {lang === 'te' ? 'రైతు లాగిన్' : 'Farmer Login'}
                </Link>
                <Link to="/assistant" className="hover:text-[#0f3d24]">
                  {lang === 'te' ? 'AI రైతు సహాయకుడు' : 'AI Farmer Assistant'}
                </Link>
              </div>
            </div>

            <div className="md:col-span-3 space-y-3">
              <p className="font-bold text-stone-900 text-xs uppercase tracking-wider">
                {lang === 'te' ? 'విశ్వసనీయత' : 'Trust Guarantee'}
              </p>
              <div className="inline-flex items-center gap-2 text-xs text-[#0f3d24] font-bold bg-emerald-50 border border-emerald-200 px-3.5 py-2 rounded-xl">
                <ShieldCheck className="w-4 h-4 text-emerald-700 shrink-0" />
                <span>Rule-Based & Source-Backed</span>
              </div>
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-stone-500">
            <p>AI for Agriculture &amp; Sustainability • RythuSetu AI</p>
            <p>English &amp; తెలుగు (Telugu) Bilingual Platform</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
