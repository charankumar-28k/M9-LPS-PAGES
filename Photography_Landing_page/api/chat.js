import {
  buildSystemPrompt,
  retrieveKnowledge,
} from '../src/chatbot/knowledge/businessKnowledge.js';
import {
  ALLOWED_ACTION_IDS,
  filterAllowedActions,
} from '../src/chatbot/actions/actionRegistry.js';

const DEFAULT_GEMINI_MODEL = 'gemini-3.5-flash-lite';
const FALLBACK_MODELS = ['gemini-3.5-flash-lite', 'gemini-flash-lite-latest', 'gemini-3.1-flash-lite'];
const GEMINI_API_BASE = 'https://generativelanguage.googleapis.com/v1beta/models';

function readJsonBody(req) {
  if (req.body && typeof req.body === 'object') {
    return Promise.resolve(req.body);
  }
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', (chunk) => {
      raw += chunk;
      if (raw.length > 256 * 1024) {
        reject(new Error('Request payload too large.'));
      }
    });
    req.on('end', () => {
      if (!raw.trim()) {
        resolve({});
        return;
      }
      try {
        resolve(JSON.parse(raw));
      } catch {
        reject(new Error('Invalid JSON request body.'));
      }
    });
    req.on('error', reject);
  });
}

function sendJson(res, status, payload) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(payload));
}

function parseGeminiStructuredOutput(rawText) {
  const cleaned = String(rawText || '')
    .trim()
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/\s*```$/, '')
    .trim();

  if (!cleaned) {
    return { reply: '', suggestedActionIds: [], openEnquiryForm: false };
  }

  try {
    const parsed = JSON.parse(cleaned);
    if (parsed && typeof parsed.reply === 'string') {
      return {
        reply: parsed.reply.trim(),
        suggestedActionIds: Array.isArray(parsed.suggestedActionIds) ? parsed.suggestedActionIds : [],
        openEnquiryForm: Boolean(parsed.openEnquiryForm),
      };
    }
  } catch {
    // Model returned natural text instead of JSON
  }

  return {
    reply: cleaned,
    suggestedActionIds: [],
    openEnquiryForm: false,
  };
}

function sanitizeHistory(history) {
  if (!Array.isArray(history)) return [];
  return history
    .filter((m) => m && (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string' && m.content.trim())
    .slice(-10)
    .map((m) => ({
      role: m.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: m.content.trim().slice(0, 2000) }],
    }));
}

export async function handleChatRequest(req, res, env = process.env) {
  const apiKey = String(env.GEMINI_API_KEY || '').trim();
  const model = String(env.GEMINI_MODEL || DEFAULT_GEMINI_MODEL).trim() || DEFAULT_GEMINI_MODEL;

  if (req.method === 'GET') {
    return sendJson(res, 200, {
      ok: true,
      provider: 'gemini',
      configured: Boolean(apiKey),
      model,
    });
  }

  if (req.method !== 'POST') {
    return sendJson(res, 405, { ok: false, error: 'Method not allowed.' });
  }

  let body;
  try {
    body = await readJsonBody(req);
  } catch (err) {
    return sendJson(res, 400, { ok: false, error: err?.message || 'Bad request body.' });
  }

  const message = typeof body?.message === 'string' ? body.message.trim() : '';
  if (!message) {
    return sendJson(res, 400, { ok: false, error: 'Please enter a message.' });
  }

  if (!apiKey) {
    return sendJson(res, 503, {
      ok: false,
      code: 'MISSING_API_KEY',
      message:
        'Gemini API key is not configured yet. Add GEMINI_API_KEY to Photography_Landing_page/.env.local (local) or Vercel Project Environment Variables.',
    });
  }

  const pageContext = typeof body?.pageContext === 'string' ? body.pageContext : 'landing';
  const isAuthenticated = Boolean(body?.isAuthenticated);
  const knowledgeTopics = retrieveKnowledge(message, { maxTopics: 4 });
  const systemInstruction = buildSystemPrompt({
    knowledgeTopics,
    allowedActionIds: ALLOWED_ACTION_IDS,
    pageContext,
    isAuthenticated,
  });

  const contents = [
    ...sanitizeHistory(body?.history),
    { role: 'user', parts: [{ text: message.slice(0, 2000) }] },
  ];

  try {
    let activeModel = model;
    const callGemini = async (targetModel) => {
      const attemptController = new AbortController();
      const attemptTimeout = setTimeout(() => attemptController.abort(), 9000);
      try {
        const endpoint = `${GEMINI_API_BASE}/${encodeURIComponent(targetModel)}:generateContent`;
        const geminiRes = await fetch(endpoint, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-goog-api-key': apiKey,
          },
          body: JSON.stringify({
            system_instruction: {
              parts: [{ text: systemInstruction }],
            },
            contents,
            generationConfig: {
              temperature: 0.4,
              maxOutputTokens: 700,
              responseMimeType: 'application/json',
            },
          }),
          signal: attemptController.signal,
        });
        const payload = await geminiRes.json().catch(() => ({}));
        return { geminiRes, data: payload, timedOut: false };
      } catch (err) {
        if (err?.name === 'AbortError') {
          return { geminiRes: { ok: false, status: 504 }, data: { error: { message: 'Model timed out' } }, timedOut: true };
        }
        throw err;
      } finally {
        clearTimeout(attemptTimeout);
      }
    };

    let attempt = await callGemini(activeModel);
    const shouldFallback = (res) => {
      if (res.geminiRes.ok) return false;
      if (res.timedOut || res.geminiRes.status === 429 || res.geminiRes.status === 503) return true;
      return /no longer available|not found|deprecated|high demand|overloaded|try again/i.test(
        res.data?.error?.message || ''
      );
    };

    if (shouldFallback(attempt)) {
      for (const candidate of FALLBACK_MODELS) {
        if (candidate === activeModel) continue;
        activeModel = candidate;
        attempt = await callGemini(activeModel);
        if (attempt.geminiRes.ok || !shouldFallback(attempt)) break;
      }
    }

    const { geminiRes, data } = attempt;

    if (!geminiRes.ok) {
      const apiErrMsg = data?.error?.message || `Gemini API returned HTTP ${geminiRes.status}`;
      return sendJson(res, geminiRes.status === 401 || geminiRes.status === 403 ? 401 : 502, {
        ok: false,
        code: 'GEMINI_API_ERROR',
        message: apiErrMsg,
      });
    }

    const candidateText = data?.candidates?.[0]?.content?.parts
      ?.map((p) => p?.text || '')
      .join('')
      .trim();

    if (!candidateText) {
      return sendJson(res, 502, {
        ok: false,
        code: 'EMPTY_RESPONSE',
        message: 'Gemini returned an empty response. Please try again.',
      });
    }

    const structured = parseGeminiStructuredOutput(candidateText);
    const actions = filterAllowedActions(structured.suggestedActionIds);

    return sendJson(res, 200, {
      ok: true,
      model: activeModel,
      reply: structured.reply || 'How can I assist with your Memories 9 photography or keepsake plans?',
      actions,
      openEnquiryForm: structured.openEnquiryForm,
    });
  } catch (err) {
    return sendJson(res, 502, {
      ok: false,
      code: 'NETWORK_ERROR',
      message: err?.message || 'Failed to reach Gemini API.',
    });
  }
}

export default async function handler(req, res) {
  return handleChatRequest(req, res, process.env);
}
