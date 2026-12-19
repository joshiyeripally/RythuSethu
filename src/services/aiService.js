/**
 * Client-side wrapper for Server-Side Gemini AI API endpoints.
 * Keeps GEMINI_API_KEY strictly on the backend server.
 */

export async function explainSchemeWithAI({
  scheme,
  evaluation,
  profile,
  lang = 'en',
}) {
  const res = await fetch('/api/ai/explain', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ scheme, evaluation, profile, lang }),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || 'Failed to get AI explanation');
  }
  return res.json();
}

export async function chatWithFarmerAI({
  question,
  profile,
  evaluations,
  schemes,
  history = [],
  lang = 'en',
}) {
  const res = await fetch('/api/ai/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      question,
      profile,
      evaluations,
      schemes,
      history,
      lang,
    }),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || 'AI Assistant request failed');
  }
  return res.json();
}

export async function checkAIHealth() {
  try {
    const res = await fetch('/api/health');
    if (!res.ok) return { ok: false, geminiConfigured: false };
    return res.json();
  } catch {
    return { ok: false, geminiConfigured: false };
  }
}
