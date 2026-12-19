import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 5000;
const GEMINI_API_KEY = process.env.GEMINI_API_KEY || '';
const GEMINI_MODEL = process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite';

app.use(cors());
app.use(express.json({ limit: '1mb' }));

function buildDeterministicExplanation({ scheme, evaluation, lang }) {
  const isTe = lang === 'te';
  if (!scheme || !evaluation) {
    return isTe
      ? 'పథకం వివరాలు అందుబాటులో లేవు.'
      : 'Scheme details are unavailable.';
  }

  const name = isTe && scheme.nameTe ? scheme.nameTe : scheme.name;
  const desc = isTe && scheme.descriptionTe ? scheme.descriptionTe : scheme.description;
  const statusLabel = isTe
    ? evaluation.status === 'ELIGIBLE'
      ? 'అర్హులు'
      : evaluation.status === 'POSSIBLY ELIGIBLE'
      ? 'అర్హత అవకాశం ఉంది (వివరాలు / అధికారిక నిర్ధారణ అవసరం)'
      : 'అర్హులు కారు'
    : evaluation.status;

  const reasons = (isTe ? evaluation.reasonsTe : evaluation.reasons) || [];
  const unknown = (evaluation.unknownConditions || []).map((c) =>
    isTe ? c.detailTe || c.labelTe : c.detail || c.label
  );
  const failed = (evaluation.failedConditions || []).map((c) =>
    isTe ? c.detailTe || c.labelTe : c.detail || c.label
  );
  const steps = (isTe ? scheme.applicationProcessTe : scheme.applicationProcess) || [];
  const docs = (scheme.requiredDocuments || []).map((d) => (isTe && d.nameTe ? d.nameTe : d.name));

  if (isTe) {
    return [
      `### ${name}`,
      `**నిర్ధారించబడిన అర్హత స్థితి:** ${statusLabel}`,
      '',
      `**సరళమైన వివరణ:** ${desc}`,
      '',
      `**కారణం:** ${reasons.join(' ')}`,
      failed.length ? `\n**సరిపోని నిబంధనలు:**\n- ${failed.join('\n- ')}` : '',
      unknown.length ? `\n**ఇంకా నిర్ధారించాల్సిన అంశాలు:**\n- ${unknown.join('\n- ')}` : '',
      docs.length ? `\n**అవసరమైన పత్రాలు:**\n- ${docs.join('\n- ')}` : '',
      steps.length ? `\n**దరఖాస్తు విధానం:**\n1. ${steps.join('\n2. ').replace(/2\. /g, (m, i) => '')}` : '',
      '',
      `_గమనిక: ఇది Gemini API కీ లేని డెమో మోడ్‌లో ధృవీకరించిన నిబంధనల ఆధారంగా చూపబడుతోంది. దరఖాస్తు చేసే ముందు అధికారిక వెబ్‌సైట్ (${scheme.officialSourceUrl}) లో చివరిగా నిర్ధారించుకోండి._`,
    ]
      .filter(Boolean)
      .join('\n');
  }

  return [
    `### ${name}`,
    `**Verified Eligibility Status:** ${statusLabel}`,
    '',
    `**Simple Overview:** ${desc}`,
    '',
    `**Why this result:** ${reasons.join(' ')}`,
    failed.length ? `\n**Unmet Mandatory Conditions:**\n- ${failed.join('\n- ')}` : '',
    unknown.length ? `\n**Missing / Pending Official Verification:**\n- ${unknown.join('\n- ')}` : '',
    docs.length ? `\n**Required Documents:**\n- ${docs.join('\n- ')}` : '',
    steps.length ? `\n**How to Apply:**\n${steps.map((s, idx) => `${idx + 1}. ${s}`).join('\n')}` : '',
    '',
    `_Note: Showing verified rule-based summary (Gemini API key is not configured on the server). Always verify final eligibility on the official source (${scheme.officialSourceUrl}) before applying._`,
  ]
    .filter(Boolean)
    .join('\n');
}

function buildDeterministicChatFallback({ question, profile, evaluations = [], lang }) {
  const isTe = lang === 'te';
  const q = (question || '').toLowerCase();

  const eligible = evaluations.filter((e) => e.status === 'ELIGIBLE');
  const possibly = evaluations.filter((e) => e.status === 'POSSIBLY ELIGIBLE');
  const notElig = evaluations.filter((e) => e.status === 'NOT ELIGIBLE');

  // Check if question mentions a specific scheme
  const matchedEval = evaluations.find((e) => {
    const name = (e.scheme?.name || '').toLowerCase();
    const shortName = (e.scheme?.shortName || '').toLowerCase();
    const id = (e.scheme?.id || '').toLowerCase();
    return q.includes(id) || q.includes(shortName) || name.split(' ').some((w) => w.length > 4 && q.includes(w));
  });

  if (matchedEval) {
    return buildDeterministicExplanation({
      scheme: matchedEval.scheme,
      evaluation: matchedEval,
      lang,
    });
  }

  if (q.includes('document') || q.includes('పత్ర') || q.includes('కాగిత')) {
    const target = [...eligible, ...possibly];
    if (target.length === 0) {
      return isTe
        ? 'ప్రస్తుతం మీ ప్రొఫైల్‌కు అర్హత ఉన్న పథకాలు కనుగొనబడలేదు. దయచేసి మీ ప్రొఫైల్ వివరాలను తనిఖీ చేయండి.'
        : 'No Eligible or Possibly Eligible schemes were found for your current profile. Please review your profile details.';
    }
    const docSet = new Map();
    target.forEach((ev) => {
      (ev.requiredDocuments || []).forEach((d) => {
        if (!docSet.has(d.name)) docSet.set(d.name, isTe && d.nameTe ? d.nameTe : d.name);
      });
    });
    const list = Array.from(docSet.values())
      .map((d) => `- ${d}`)
      .join('\n');
    return isTe
      ? `మీకు అర్హత లేదా అవకాశం ఉన్న ${target.length} పథకాల కోసం సిద్ధం చేయాల్సిన ప్రధాన పత్రాలు:\n${list}\n\n_(అధికారిక పత్రాల జాబితాను Document Checklist పేజీలో పథకం వారీగా చూడవచ్చు.)_`
      : `Based on your ${target.length} Eligible/Possibly Eligible schemes, here are the key documents to prepare:\n${list}\n\n_(Open Document Checklist for scheme-by-scheme details.)_`;
  }

  if (q.includes('leased') || q.includes('tenant') || q.includes('కౌలు')) {
    const leasedFriendly = evaluations.filter((e) =>
      e.scheme?.rules?.allowedOwnerships?.includes('leased')
    );
    const names = leasedFriendly.map((e) => (isTe && e.scheme.nameTe ? e.scheme.nameTe : e.scheme.name));
    return isTe
      ? `కౌలు రైతుల కోసం (భూమి యాజమాన్యం లేనివారు) సాధారణంగా కౌలు ఒప్పంద పత్రం లేదా APలో CCRC కార్డు అవసరం అవుతుంది. మీ ప్రస్తుత డేటాబేస్ ప్రకారం కౌలు రైతులు పరిశీలించదగిన పథకాలు:\n- ${names.join('\n- ')}\n\nగమనిక: PM-KISAN వంటి సొంత భూమి తప్పనిసరి అయిన పథకాలకు కౌలు రైతులకు అర్హత ఉండదు.`
      : `For tenant / leased-land farmers, schemes requiring land title (such as PM-KISAN or landowner-only state schemes) do not apply unless official tenant rules exist. Schemes in our verified database that cover leased cultivators (with valid lease agreement or AP CCRC card) include:\n- ${names.join('\n- ')}`;
  }

  if (isTe) {
    return [
      `నమస్కారం ${profile?.fullName || 'రైతు గారు'}! మీ ప్రొఫైల్ (${profile?.state || 'రాష్ట్రం తెలియదు'}, ${profile?.landSize || '?'} ${profile?.landUnit || 'ఎకరాలు'}) ఆధారంగా:`,
      `- **అర్హత ఉన్న పథకాలు (${eligible.length}):** ${eligible.map((e) => e.scheme?.nameTe || e.scheme?.shortName).join(', ') || 'లేవు'}`,
      `- **అర్హత అవకాశం ఉన్నవి (${possibly.length}):** ${possibly.map((e) => e.scheme?.nameTe || e.scheme?.shortName).join(', ') || 'లేవు'}`,
      `- **అర్హత లేనివి (${notElig.length}):** ${notElig.map((e) => e.scheme?.nameTe || e.scheme?.shortName).join(', ') || 'లేవు'}`,
      '',
      'ఏదైనా నిర్దిష్ట పథకం పేరు అడిగితే దాని అర్హత, పత్రాలు మరియు దరఖాస్తు విధానం వివరిస్తాను. _(ప్రస్తుతం Gemini API కీ లేకపోవడంతో ధృవీకరించిన డేటాబేస్ ఆధారిత సమాధానం చూపబడింది.)_',
    ].join('\n');
  }

  return [
    `Hello ${profile?.fullName || 'Farmer'}! Based on your verified profile (${profile?.state || 'State unspecified'}, ${profile?.landSize || '?'} ${profile?.landUnit || 'acres'}, ${profile?.landOwnership || 'ownership unspecified'}):`,
    `- **Eligible (${eligible.length}):** ${eligible.map((e) => e.scheme?.shortName).join(', ') || 'None'}`,
    `- **Possibly Eligible (${possibly.length}):** ${possibly.map((e) => e.scheme?.shortName).join(', ') || 'None'}`,
    `- **Not Eligible (${notElig.length}):** ${notElig.map((e) => e.scheme?.shortName).join(', ') || 'None'}`,
    '',
    'Ask about any specific scheme (for example: "Why am I not eligible for PM-KISAN?" or "How do I apply for PMFBY?") for exact rules and next steps. _(Note: GEMINI_API_KEY is not configured on the server, so this response uses the verified deterministic fallback.)_',
  ].join('\n');
}

async function callGeminiAPI({ systemPrompt, userPrompt }) {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    GEMINI_MODEL
  )}:generateContent?key=${encodeURIComponent(GEMINI_API_KEY)}`;

  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      systemInstruction: {
        parts: [{ text: systemPrompt }],
      },
      contents: [
        {
          role: 'user',
          parts: [{ text: userPrompt }],
        },
      ],
      generationConfig: {
        temperature: 0.2,
        maxOutputTokens: 900,
      },
    }),
  });

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`Gemini API HTTP ${response.status}: ${errText.slice(0, 200)}`);
  }

  const data = await response.json();
  const text =
    data?.candidates?.[0]?.content?.parts
      ?.map((p) => p.text || '')
      .join('')
      .trim() || '';

  if (!text) {
    throw new Error('Gemini API returned an empty response');
  }
  return text;
}

const STRICT_GROUNDING_SYSTEM_PROMPT = `You are RythuSetu AI, a trustworthy, farmer-friendly agricultural government scheme assistant.
CRITICAL RULES YOU MUST NEVER VIOLATE:
1. ONLY use the verified scheme data, farmer profile, and deterministic eligibility evaluation supplied in the context.
2. NEVER invent, guess, or fabricate benefit amounts, deadlines, eligibility rules, or scheme names not present in the provided data.
3. NEVER override or contradict the deterministic eligibility status ('ELIGIBLE', 'POSSIBLY ELIGIBLE', or 'NOT ELIGIBLE').
4. NEVER guarantee government benefit approval. Always remind the farmer to verify final eligibility on the official government portal or with their local agriculture officer (RBK/Rythu Vedika/CSC) before applying.
5. If required information is missing or marked unknown, clearly state that you cannot verify that condition until the farmer provides it or checks the official portal.
6. Keep answers clear, concise, practical, and respectful.
7. Language rule:
   - If target language is 'te', respond in simple, natural everyday Telugu suitable for farmers (avoid overly Sanskritized or bureaucratic jargon; keep official scheme acronyms like PM-KISAN, PMFBY, KCC clear).
   - If target language is 'en', respond in clear, simple English.`;

app.get('/api/health', (req, res) => {
  res.json({
    ok: true,
    service: 'rythusetu-ai-server',
    geminiConfigured: Boolean(GEMINI_API_KEY),
    model: GEMINI_API_KEY ? GEMINI_MODEL : null,
  });
});

app.post('/api/ai/explain', async (req, res) => {
  try {
    const { scheme, evaluation, profile, lang = 'en' } = req.body || {};
    if (!scheme || !evaluation) {
      return res.status(400).json({ error: 'scheme and evaluation are required' });
    }

    if (!GEMINI_API_KEY) {
      return res.json({
        mode: 'deterministic-fallback',
        geminiConfigured: false,
        text: buildDeterministicExplanation({ scheme, evaluation, lang }),
      });
    }

    const userPrompt = `Target language: ${lang === 'te' ? 'Telugu (తెలుగు)' : 'English'}

Farmer Profile:
${JSON.stringify(profile || {}, null, 2)}

Verified Scheme Record:
${JSON.stringify(
  {
    name: scheme.name,
    level: scheme.level,
    category: scheme.category,
    department: scheme.department,
    description: scheme.description,
    verifiedBenefits: scheme.verifiedBenefits,
    combinationRules: scheme.combinationRules,
    requiredDocuments: (scheme.requiredDocuments || []).map((d) => d.name),
    applicationProcess: scheme.applicationProcess,
    officialApplicationUrl: scheme.officialApplicationUrl,
    officialSourceUrl: scheme.officialSourceUrl,
    lastVerifiedDate: scheme.lastVerifiedDate,
  },
  null,
  2
)}

Deterministic Eligibility Evaluation (DO NOT CHANGE STATUS):
${JSON.stringify(
  {
    status: evaluation.status,
    reasons: evaluation.reasons,
    satisfiedConditions: evaluation.satisfiedConditions,
    unknownConditions: evaluation.unknownConditions,
    failedConditions: evaluation.failedConditions,
  },
  null,
  2
)}

Task:
Explain this scheme in simple farmer-friendly ${lang === 'te' ? 'Telugu' : 'English'}:
1. What the scheme does (only verified benefits).
2. Exactly why the farmer received the status "${evaluation.status}".
3. Any missing/unknown conditions that must be verified (if any).
4. Personalized step-by-step next actions and documents to prepare.`;

    const text = await callGeminiAPI({
      systemPrompt: STRICT_GROUNDING_SYSTEM_PROMPT,
      userPrompt,
    });

    return res.json({
      mode: 'gemini-live',
      geminiConfigured: true,
      text,
    });
  } catch (err) {
    console.error('AI /explain error:', err.message);
    const { scheme, evaluation, lang = 'en' } = req.body || {};
    return res.json({
      mode: 'deterministic-fallback',
      geminiConfigured: Boolean(GEMINI_API_KEY),
      warning: 'Gemini API request failed; showing verified deterministic explanation.',
      text: buildDeterministicExplanation({ scheme, evaluation, lang }),
    });
  }
});

app.post('/api/ai/chat', async (req, res) => {
  try {
    const {
      question,
      profile,
      evaluations = [],
      schemes = [],
      history = [],
      lang = 'en',
    } = req.body || {};

    if (!question || !String(question).trim()) {
      return res.status(400).json({ error: 'question is required' });
    }

    if (!GEMINI_API_KEY) {
      return res.json({
        mode: 'deterministic-fallback',
        geminiConfigured: false,
        text: buildDeterministicChatFallback({ question, profile, evaluations, lang }),
      });
    }

    const condensedEvals = evaluations.map((ev) => ({
      schemeId: ev.schemeId,
      name: ev.scheme?.name,
      level: ev.scheme?.level,
      status: ev.status,
      reasons: ev.reasons,
      satisfied: (ev.satisfiedConditions || []).map((c) => c.detail),
      unknown: (ev.unknownConditions || []).map((c) => c.detail),
      failed: (ev.failedConditions || []).map((c) => c.detail),
      verifiedBenefits: ev.scheme?.verifiedBenefits,
      requiredDocuments: (ev.requiredDocuments || []).map((d) => d.name),
      applicationProcess: ev.scheme?.applicationProcess,
      combinationRules: ev.scheme?.combinationRules,
      officialApplicationUrl: ev.scheme?.officialApplicationUrl,
      officialSourceUrl: ev.scheme?.officialSourceUrl,
      lastVerifiedDate: ev.scheme?.lastVerifiedDate,
    }));

    const recentHistory = history
      .slice(-6)
      .map((m) => `${m.role === 'user' ? 'Farmer' : 'Assistant'}: ${m.content}`)
      .join('\n');

    const userPrompt = `Target language: ${lang === 'te' ? 'Telugu (తెలుగు)' : 'English'}

Farmer Profile:
${JSON.stringify(profile || {}, null, 2)}

Evaluated Schemes & Deterministic Eligibility Results (${condensedEvals.length} total):
${JSON.stringify(condensedEvals, null, 2)}

${schemes.length > condensedEvals.length ? `Additional active schemes count: ${schemes.length}` : ''}

Recent Conversation:
${recentHistory || 'None'}

Farmer Question:
"${question}"

Answer concisely and accurately in ${lang === 'te' ? 'simple natural Telugu' : 'simple English'} using ONLY the verified facts above.`;

    const text = await callGeminiAPI({
      systemPrompt: STRICT_GROUNDING_SYSTEM_PROMPT,
      userPrompt,
    });

    return res.json({
      mode: 'gemini-live',
      geminiConfigured: true,
      text,
    });
  } catch (err) {
    console.error('AI /chat error:', err.message);
    const { question, profile, evaluations = [], lang = 'en' } = req.body || {};
    return res.json({
      mode: 'deterministic-fallback',
      geminiConfigured: Boolean(GEMINI_API_KEY),
      warning: 'Gemini API request failed; showing verified deterministic answer.',
      text: buildDeterministicChatFallback({ question, profile, evaluations, lang }),
    });
  }
});

// Serve Vite production build if present
const distDir = path.resolve(__dirname, '../dist');
if (fs.existsSync(distDir)) {
  app.use(express.static(distDir));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api')) return next();
    res.sendFile(path.join(distDir, 'index.html'));
  });
}

app.listen(PORT, () => {
  console.log(
    `[RythuSetu AI Server] listening on http://localhost:${PORT} (Gemini configured: ${Boolean(
      GEMINI_API_KEY
    )})`
  );
});
