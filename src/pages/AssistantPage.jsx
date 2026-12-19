import React, { useState, useEffect, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Bot, Send, Sparkles, Trash2, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useSchemes } from '../context/SchemesContext';
import { useLanguage } from '../context/LanguageContext';
import { chatWithFarmerAI, checkAIHealth } from '../services/aiService';
import { fetchChatHistory, saveChatHistory } from '../services/localDataService';

export default function AssistantPage() {
  const { user, profile } = useAuth();
  const { schemes, evaluationReport } = useSchemes();
  const { lang } = useLanguage();
  const [searchParams] = useSearchParams();

  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [aiStatus, setAiStatus] = useState({ geminiConfigured: false });
  const endRef = useRef(null);

  useEffect(() => {
    checkAIHealth().then(setAiStatus);
  }, []);

  useEffect(() => {
    if (!user?.uid) return;
    fetchChatHistory(user.uid).then((hist) => {
      if (hist && hist.length) {
        setMessages(hist);
      } else {
        setMessages([
          {
            role: 'assistant',
            content:
              lang === 'te'
                ? `నమస్కారం ${profile?.fullName || 'రైతు గారు'}! మీ ప్రొఫైల్ మరియు ధృవీకరించబడిన ప్రభుత్వ పథకాల వివరాల ఆధారంగా మీకు సహాయం చేయడానికి సిద్ధంగా ఉన్నాను. ఏదైనా ప్రశ్న అడగండి.`
                : `Hello ${profile?.fullName || 'Farmer'}! Ask me anything about your eligible schemes, required documents, or why a scheme matched or did not match your profile.`,
            mode: 'system-greeting',
          },
        ]);
      }
    });
  }, [user?.uid]);

  useEffect(() => {
    const schemeParam = searchParams.get('scheme');
    if (schemeParam) {
      const target = schemes.find((s) => s.id === schemeParam);
      if (target) {
        setInput(
          lang === 'te'
            ? `${target.nameTe || target.shortName} పథకం నాకు ఎందుకు వర్తిస్తుంది లేదా వర్తించదు?`
            : `Explain my eligibility and required documents for ${target.shortName}.`
        );
      }
    }
  }, [searchParams, schemes, lang]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, sending]);

  const suggestedQuestions =
    lang === 'te'
      ? [
          'నాకు ఏ ప్రభుత్వ పథకాలు అందుబాటులో ఉన్నాయి?',
          'నాకు PM-KISAN ఎందుకు రాదు లేదా ఎలా వస్తుంది?',
          'నేను ఏ పత్రాలు సిద్ధం చేసుకోవాలి?',
          'పంట బీమా (PMFBY) కు ఎలా దరఖాస్తు చేయాలి?',
          'రెండు పథకాలకు కలిపి దరఖాస్తు చేయవచ్చా?',
          'నా భూమి కౌలుదైతే నేను ఏమి చేయాలి?',
        ]
      : [
          'Which government schemes are available for me?',
          'Why am I not eligible for PM-KISAN?',
          'What documents should I prepare?',
          'How do I apply for crop insurance?',
          'Can I apply for two schemes together?',
          'What should I do if my land is leased?',
        ];

  const handleSend = async (questionText) => {
    const q = (questionText ?? input).trim();
    if (!q || sending) return;

    const userMsg = { role: 'user', content: q, ts: new Date().toISOString() };
    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setInput('');
    setSending(true);

    try {
      const res = await chatWithFarmerAI({
        question: q,
        profile,
        evaluations: evaluationReport.results,
        schemes,
        history: nextHistory,
        lang,
      });

      const botMsg = {
        role: 'assistant',
        content: res.text,
        mode: res.mode,
        ts: new Date().toISOString(),
      };
      const finalMsgs = [...nextHistory, botMsg];
      setMessages(finalMsgs);
      if (user?.uid) await saveChatHistory(user.uid, finalMsgs);
    } catch (err) {
      const errMsg = {
        role: 'assistant',
        content:
          lang === 'te'
            ? `క్షమించండి, సర్వర్‌తో కనెక్ట్ కాలేకపోయాము: ${err.message}`
            : `Sorry, could not reach the AI assistant service: ${err.message}`,
        mode: 'error',
      };
      setMessages([...nextHistory, errMsg]);
    } finally {
      setSending(false);
    }
  };

  const handleClear = async () => {
    const cleared = [];
    setMessages(cleared);
    if (user?.uid) await saveChatHistory(user.uid, cleared);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-5 animate-fade-in">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-stone-900 flex items-center gap-2.5">
            <span className="w-10 h-10 rounded-2xl bg-[#0f3d24] text-yellow-300 flex items-center justify-center">
              <Bot className="w-5 h-5" />
            </span>
            <span>{lang === 'te' ? 'AI రైతు సహాయకుడు' : 'AI Farmer Assistant'}</span>
          </h1>
          <p className="text-xs sm:text-sm text-stone-600 mt-1">
            {lang === 'te'
              ? 'మీ ప్రొఫైల్ & ధృవీకరించిన పథకాల సమాచారంతో సరళమైన తెలుగు / English లో సమాధానాలు.'
              : 'Grounded answers using your farmer profile, deterministic rules, and official scheme records.'}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span
            className={`text-xs px-3.5 py-1.5 rounded-full font-bold border ${
              aiStatus.geminiConfigured
                ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                : 'bg-amber-50 text-amber-900 border-amber-200'
            }`}
          >
            {aiStatus.geminiConfigured
              ? 'Gemini AI Connected'
              : 'Demo Fallback (Set GEMINI_API_KEY)'}
          </span>
          <button
            type="button"
            onClick={handleClear}
            className="p-2 rounded-xl border border-stone-200 bg-white text-stone-500 hover:text-red-700 hover:bg-red-50 cursor-pointer"
            title="Clear chat history"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Suggested Question Chips */}
      <div className="flex flex-wrap gap-2">
        {suggestedQuestions.map((sq) => (
          <button
            key={sq}
            type="button"
            disabled={sending}
            onClick={() => handleSend(sq)}
            className="btn-press px-3.5 py-1.5 rounded-full bg-white border border-emerald-900/15 hover:border-emerald-500 hover:bg-emerald-50 text-[#072314] text-xs font-semibold shadow-xs transition-colors cursor-pointer"
          >
            {sq}
          </button>
        ))}
      </div>

      {/* Chat Container */}
      <div className="card-surface flex flex-col h-[540px] overflow-hidden">
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-4">
          {messages.map((m, idx) => {
            const isUser = m.role === 'user';
            return (
              <div
                key={idx}
                className={`flex items-start gap-3 ${isUser ? 'flex-row-reverse' : ''}`}
              >
                <div
                  className={`w-9 h-9 rounded-2xl flex items-center justify-center shrink-0 ${
                    isUser
                      ? 'bg-[#0f3d24] text-white'
                      : 'bg-amber-100 text-[#072314] border border-amber-200'
                  }`}
                >
                  {isUser ? <User className="w-4 h-4" /> : <Sparkles className="w-4 h-4" />}
                </div>
                <div
                  className={`max-w-[82%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-line shadow-xs ${
                    isUser
                      ? 'bg-[#0f3d24] text-white rounded-tr-sm'
                      : 'bg-[#f8f7f2] border border-stone-200/80 text-stone-800 rounded-tl-sm'
                  }`}
                >
                  {m.content}
                </div>
              </div>
            );
          })}

          {sending && (
            <div className="flex items-center gap-2 text-xs text-stone-500 pl-12">
              <div className="w-2 h-2 rounded-full bg-emerald-700 animate-bounce" />
              <span>{lang === 'te' ? 'సమాధానం సిద్ధం చేస్తోంది...' : 'Thinking...'}</span>
            </div>
          )}
          <div ref={endRef} />
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSend();
          }}
          className="border-t border-stone-200/80 p-3.5 sm:p-4 flex gap-2.5 bg-white"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={
              lang === 'te'
                ? 'తెలుగు లేదా English లో మీ ప్రశ్న అడగండి...'
                : 'Ask a question in simple English or Telugu...'
            }
            className="flex-1 px-4 py-3 rounded-2xl border border-stone-300/90 focus:ring-2 focus:ring-[#0f3d24] outline-none text-sm"
          />
          <button
            type="submit"
            disabled={sending || !input.trim()}
            className="btn-press inline-flex items-center gap-1.5 px-5 py-3 rounded-2xl bg-[#0f3d24] hover:bg-[#165b36] disabled:opacity-50 text-white text-sm font-bold cursor-pointer shadow-sm"
          >
            <Send className="w-4 h-4 text-yellow-300" />
            <span className="hidden sm:inline">{lang === 'te' ? 'పంపండి' : 'Send'}</span>
          </button>
        </form>
      </div>
    </div>
  );
}
