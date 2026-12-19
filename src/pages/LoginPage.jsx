import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Phone,
  Lock,
  ArrowRight,
  RefreshCw,
  AlertCircle,
  Sparkles,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { DEMO_PROFILES } from '../data/demoProfiles';

export default function LoginPage() {
  const { lang, t } = useLanguage();
  const {
    user,
    profile,
    sendOtp,
    verifyOtp,
    signInWithDemoPreset,
  } = useAuth();
  const navigate = useNavigate();

  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [step, setStep] = useState('phone');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [infoMsg, setInfoMsg] = useState('');

  useEffect(() => {
    if (user) {
      if (profile?.profileCompleted) {
        navigate('/dashboard', { replace: true });
      } else {
        navigate('/wizard', { replace: true });
      }
    }
  }, [user, profile, navigate]);

  const handleSendOtp = async (e) => {
    if (e) e.preventDefault();
    setError('');
    setInfoMsg('');
    setBusy(true);
    try {
      const res = await sendOtp(phone);
      setStep('otp');
      setInfoMsg(
        lang === 'te'
          ? `డెమో OTP సిద్ధంగా ఉంది: ${res.demoOtp} (SMS పంపబడలేదు)`
          : `Demo OTP ready: ${res.demoOtp}. No SMS was sent.`
      );
    } catch (err) {
      setError(err.message || 'Failed to send OTP.');
    } finally {
      setBusy(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      const { isFirstTime } = await verifyOtp(otp);
      navigate(isFirstTime ? '/wizard' : '/dashboard', { replace: true });
    } catch (err) {
      setError(err.message || 'Invalid OTP. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  const handleDemoPreset = async (preset, asAdmin = false) => {
    setError('');
    setBusy(true);
    try {
      await signInWithDemoPreset(preset?.profile || null, asAdmin);
      navigate(asAdmin ? '/admin' : '/dashboard', { replace: true });
    } catch (err) {
      setError(err.message || 'Failed to start demo session.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="soft-grid-bg py-12 sm:py-16">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-12 gap-8 items-start">
          {/* Login Card */}
          <div className="lg:col-span-6 card-surface p-7 sm:p-9 space-y-6 animate-fade-in">
            <div className="space-y-2.5">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-[#0f3d24] text-xs font-bold">
                <Phone className="w-3.5 h-3.5 text-emerald-700" />
                <span>
                  {t('auth.demoNotice')}
                </span>
              </div>
              <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-stone-900">
                {t('auth.title')}
              </h1>
              <p className="text-sm text-stone-600">{t('auth.subtitle')}</p>
            </div>

            <div className="p-4 rounded-2xl bg-amber-50/90 border border-amber-200 text-amber-950 text-xs leading-relaxed">
              <p className="font-bold mb-1">{t('auth.demoNotice')}</p>
              <p>{t('auth.demoHint')}</p>
            </div>

            {error && (
              <div className="flex items-start gap-2.5 p-3.5 rounded-2xl bg-red-50 border border-red-200 text-red-800 text-sm">
                <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            {infoMsg && (
              <div className="flex items-start gap-2.5 p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-sm">
                <Sparkles className="w-5 h-5 shrink-0 mt-0.5 text-emerald-700" />
                <span>{infoMsg}</span>
              </div>
            )}

            {step === 'phone' ? (
              <form onSubmit={handleSendOtp} className="space-y-5">
                <div>
                  <label className="block text-sm font-bold text-stone-700 mb-2">
                    {t('auth.phoneLabel')}
                  </label>
                  <div className="flex rounded-2xl border border-stone-300 focus-within:ring-2 focus-within:ring-[#0f3d24] focus-within:border-[#0f3d24] overflow-hidden bg-white shadow-xs">
                    <span className="inline-flex items-center px-4 bg-[#f8f7f2] text-[#0f3d24] font-extrabold text-sm border-r border-stone-200">
                      +91
                    </span>
                    <input
                      type="tel"
                      inputMode="numeric"
                      maxLength={10}
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
                      placeholder="9876543210"
                      className="flex-1 px-4 py-3.5 text-base font-medium outline-none bg-transparent"
                    />
                  </div>
                  <p className="text-xs text-stone-500 mt-2">
                    {lang === 'te'
                      ? 'మొదటిసారి లాగిన్ అయితే రైతు ప్రొఫైల్ ఫారం వస్తుంది.'
                      : 'First-time users are guided to the 4-step Farmer Profile Wizard.'}
                  </p>
                </div>

                <button
                  type="submit"
                  disabled={busy || phone.length !== 10}
                  className="btn-press w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-2xl bg-[#0f3d24] hover:bg-[#165b36] disabled:opacity-50 text-white font-bold text-base shadow-md cursor-pointer"
                >
                  <span>{busy ? t('common.loading') : t('auth.sendOtp')}</span>
                  <ArrowRight className="w-5 h-5 text-yellow-300" />
                </button>
              </form>
            ) : (
              <form onSubmit={handleVerifyOtp} className="space-y-5">
                <div>
                  <label className="block text-sm font-bold text-stone-700 mb-2">
                    {t('auth.otpLabel')} (+91 {phone})
                  </label>
                  <div className="flex items-center rounded-2xl border border-stone-300 focus-within:ring-2 focus-within:ring-[#0f3d24] px-4 bg-white shadow-xs">
                    <Lock className="w-4 h-4 text-stone-400 mr-3" />
                    <input
                      type="text"
                      inputMode="numeric"
                      maxLength={6}
                      required
                      value={otp}
                      onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                      placeholder="123456"
                      className="flex-1 py-3.5 text-xl tracking-[0.3em] font-extrabold outline-none bg-transparent"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={busy || otp.length !== 6}
                  className="btn-press w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-2xl bg-[#0f3d24] hover:bg-[#165b36] disabled:opacity-50 text-white font-bold text-base shadow-md cursor-pointer"
                >
                  <span>{busy ? t('common.loading') : t('auth.verifyOtp')}</span>
                  <ArrowRight className="w-5 h-5 text-yellow-300" />
                </button>

                <div className="flex items-center justify-between text-xs sm:text-sm pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      setStep('phone');
                      setOtp('');
                      setError('');
                      setInfoMsg('');
                    }}
                    className="text-stone-600 hover:text-stone-900 underline cursor-pointer"
                  >
                    {lang === 'te' ? 'నంబర్ మార్చండి' : 'Change number'}
                  </button>

                  <button
                    type="button"
                    onClick={() => handleSendOtp()}
                    className="inline-flex items-center gap-1 text-[#0f3d24] font-bold hover:underline cursor-pointer"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>{t('auth.resendOtp')}</span>
                  </button>
                </div>
              </form>
            )}
          </div>

          {/* Hackathon Demo Profiles Panel */}
          <div className="lg:col-span-6 card-surface p-7 sm:p-8 space-y-4 animate-fade-in">
            <div className="flex items-center gap-2 text-[#0f3d24] font-bold text-sm">
              <UserCheck className="w-5 h-5 text-emerald-700" />
              <span>
                {lang === 'te'
                  ? 'హ్యాకథాన్ డెమో రైతు ప్రొఫైల్స్ (త్వరిత పరీక్ష)'
                  : 'Quick Hackathon Test Profiles (Controlled Demo)'}
              </span>
            </div>
            <p className="text-xs sm:text-sm text-stone-600 leading-relaxed">
              {lang === 'te'
                ? 'వివిధ అర్హత పరిస్థితులను (అర్హత, అసంపూర్తి వివరాలు, అనర్హత, కౌలు రైతు, ఇతర రాష్ట్రం) వెంటనే పరీక్షించండి:'
                : 'Test all 5 deterministic eligibility scenarios immediately — including multi-scheme eligible, missing data, excluded criteria, leased land, and out-of-state farmers:'}
            </p>

            <div className="space-y-2.5">
              {DEMO_PROFILES.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  disabled={busy}
                  onClick={() => handleDemoPreset(item, false)}
                  className="btn-press w-full text-left p-4 rounded-2xl border border-stone-200/90 hover:border-emerald-400 hover:bg-emerald-50/40 transition-all cursor-pointer flex items-center justify-between gap-3 group"
                >
                  <div>
                    <p className="font-bold text-sm text-stone-900 group-hover:text-[#0f3d24]">
                      {lang === 'te' ? item.labelTe : item.label}
                    </p>
                    <p className="text-xs text-stone-500 mt-0.5">
                      {item.profile.fullName} • {item.profile.state} • {item.profile.landSize}{' '}
                      {item.profile.landUnit} ({item.profile.landOwnership})
                    </p>
                  </div>
                  <ArrowRight className="w-4 h-4 text-emerald-800 shrink-0 group-hover:translate-x-0.5 transition-transform" />
                </button>
              ))}
            </div>

            <div className="pt-2 border-t border-stone-100">
              <button
                type="button"
                disabled={busy}
                onClick={() => handleDemoPreset(null, true)}
                className="btn-press w-full p-3.5 rounded-2xl bg-[#072314] hover:bg-[#0f3d24] text-white text-xs sm:text-sm font-bold flex items-center justify-center gap-2 cursor-pointer shadow-sm"
              >
                <ShieldCheck className="w-4 h-4 text-yellow-300" />
                <span>
                  {lang === 'te'
                    ? 'డెమో అడ్మిన్ ఖాతాతో లాగిన్ అవ్వండి (+919999999999)'
                    : 'Sign in as Demo Administrator (+919999999999)'}
                </span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
