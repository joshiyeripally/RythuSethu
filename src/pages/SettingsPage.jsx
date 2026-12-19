import React, { useEffect, useState } from 'react';
import { Globe, ShieldCheck, Server, LogOut } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { checkAIHealth } from '../services/aiService';

export default function SettingsPage() {
  const { lang, setLang } = useLanguage();
  const { user, logout } = useAuth();
  const [serverHealth, setServerHealth] = useState(null);

  useEffect(() => {
    checkAIHealth().then(setServerHealth);
  }, []);

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <h1 className="text-2xl sm:text-3xl font-extrabold text-stone-900">
        {lang === 'te' ? 'సెట్టింగ్స్' : 'Settings'}
      </h1>

      <div className="card-surface p-6 space-y-4">
        <div className="flex items-center gap-2 font-bold text-stone-900">
          <Globe className="w-5 h-5 text-green-800" />
          <span>{lang === 'te' ? 'భాషా ఎంపిక' : 'Language Preference'}</span>
        </div>
        <div className="flex gap-3">
          <button
            type="button"
            onClick={() => setLang('en')}
            className={`px-4 py-2.5 rounded-xl border text-sm font-bold cursor-pointer ${
              lang === 'en'
                ? 'bg-green-900 text-white border-green-900'
                : 'bg-white text-stone-700 border-stone-300'
            }`}
          >
            English
          </button>
          <button
            type="button"
            onClick={() => setLang('te')}
            className={`px-4 py-2.5 rounded-xl border text-sm font-bold cursor-pointer ${
              lang === 'te'
                ? 'bg-green-900 text-white border-green-900'
                : 'bg-white text-stone-700 border-stone-300'
            }`}
          >
            తెలుగు (Telugu)
          </button>
        </div>
      </div>

      <div className="card-surface p-6 space-y-3 text-sm">
        <div className="flex items-center gap-2 font-bold text-stone-900">
          <Server className="w-5 h-5 text-green-800" />
          <span>System & Integration Status</span>
        </div>
        <p className="text-stone-600">
          <strong>Account:</strong> {user?.phoneNumber} ({user?.uid})
        </p>
        <p className="text-stone-600">
          <strong>Authentication & Data:</strong> Demo OTP (123456) with local browser storage
        </p>
        <p className="text-stone-600">
          <strong>Gemini AI Backend:</strong>{' '}
          {serverHealth?.geminiConfigured
            ? `Connected (${serverHealth.model})`
            : 'Controlled Demo Fallback (GEMINI_API_KEY not set on server)'}
        </p>
      </div>

      <div className="card-surface p-6 flex items-center justify-between">
        <div className="flex items-center gap-2 text-sm text-stone-700">
          <ShieldCheck className="w-5 h-5 text-green-800" />
          <span>Sign out of this device</span>
        </div>
        <button
          type="button"
          onClick={logout}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-red-50 hover:bg-red-100 text-red-700 text-sm font-bold cursor-pointer"
        >
          <LogOut className="w-4 h-4" />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );
}
