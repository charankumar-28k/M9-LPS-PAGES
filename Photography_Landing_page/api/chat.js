import {
  CLASSIFICATIONS,
  MISSING_INFO_MESSAGE,
  UNRELATED_REFUSAL_MESSAGE,
  buildSystemPrompt,
  classifyCustomerQuery,
  isPromptInjection,
  retrieveKnowledge,
} from '../src/chatbot/knowledge/businessKnowledge.js';
import {
  ALLOWED_ACTION_IDS,
  UNRELATED_SUGGESTION_ACTION_IDS,
  UNRELATED_SUGGESTION_ACTIONS,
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

function sanitizeText(text, maxLen = 200) {
  const cleaned = String(text || '')
    .replace(/[\u0000-\u001f\u007f]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (!cleaned || isPromptInjection(cleaned)) return '';
  return cleaned.slice(0, maxLen);
}

function sanitizeWebsiteContext(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const headings = Array.isArray(raw.headings)
    ? raw.headings.map((h) => sanitizeText(h, 100)).filter(Boolean).slice(0, 10)
    : [];
  const visibleHighlights = Array.isArray(raw.visibleHighlights)
    ? raw.visibleHighlights.map((s) => sanitizeText(s, 180)).filter(Boolean).slice(0, 12)
    : [];
  const liveStorefrontExtras = Array.isArray(raw.liveStorefrontExtras)
    ? raw.liveStorefrontExtras
        .filter((p) => p && typeof p === 'object' && p.name)
        .slice(0, 20)
        .map((p) => ({
          id: sanitizeText(p.id, 40),
          name: sanitizeText(p.name, 80),
          cat: sanitizeText(p.cat || 'Products', 40),
          price: typeof p.price === 'number' && Number.isFinite(p.price) ? p.price : null,
          desc: sanitizeText(p.desc, 140),
        }))
        .filter((p) => p.name)
    : [];

  return {
    pageContext: sanitizeText(raw.pageContext, 30) || 'landing',
    currentRoute: sanitizeText(raw.currentRoute, 120) || '/',
    pageTitle: sanitizeText(raw.pageTitle, 120),
    headings,
    visibleHighlights,
    liveStorefrontExtras,
  };
}

function parseGeminiStructuredOutput(rawText) {
  const cleaned = String(rawText || '')
    .trim()
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/\s*```$/, '')
    .trim();

  if (!cleaned) {
    return {
      classification: CLASSIFICATIONS.UNKNOWN_OR_UNSUPPORTED,
      reply: '',
      suggestedActionIds: [],
      openEnquiryForm: false,
    };
  }

  try {
    const parsed = JSON.parse(cleaned);
    if (parsed && typeof parsed.reply === 'string') {
      const cls = Object.values(CLASSIFICATIONS).includes(parsed.classification)
        ? parsed.classification
        : CLASSIFICATIONS.BUSINESS_RELATED;
      return {
        classification: cls,
        reply: parsed.reply.trim(),
        suggestedActionIds: Array.isArray(parsed.suggestedActionIds) ? parsed.suggestedActionIds : [],
        openEnquiryForm: Boolean(parsed.openEnquiryForm),
      };
    }
  } catch {
    // Model returned natural text instead of JSON
  }

  return {
    classification: CLASSIFICATIONS.BUSINESS_RELATED,
    reply: cleaned,
    suggestedActionIds: [],
    openEnquiryForm: false,
  };
}

function sanitizeHistory(history) {
  if (!Array.isArray(history)) return [];
  return history
    .filter(
      (m) =>
        m &&
        (m.role === 'user' || m.role === 'assistant') &&
        typeof m.content === 'string' &&
        m.content.trim() &&
        !isPromptInjection(m.content)
    )
    .slice(-8)
    .map((m) => ({
      role: m.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: m.content.trim().slice(0, 1200) }],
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

  const pageContext = typeof body?.pageContext === 'string' ? body.pageContext : 'landing';
  const isAuthenticated = Boolean(body?.isAuthenticated);
  const safeWebsiteContext = sanitizeWebsiteContext(body?.websiteContext);
  const safeHistory = sanitizeHistory(body?.history);

  // Strict business-scope classification BEFORE calling Gemini
  const check = classifyCustomerQuery(message, body?.history, safeWebsiteContext);

  if (check.classification === CLASSIFICATIONS.BUSINESS_UNRELATED) {
    return sendJson(res, 200, {
      ok: true,
      model: 'guard-classifier',
      classification: CLASSIFICATIONS.BUSINESS_UNRELATED,
      reply: UNRELATED_REFUSAL_MESSAGE,
      actions: UNRELATED_SUGGESTION_ACTIONS,
      openEnquiryForm: false,
    });
  }

  if (check.classification === CLASSIFICATIONS.UNKNOWN_OR_UNSUPPORTED) {
    return sendJson(res, 200, {
      ok: true,
      model: 'guard-classifier',
      classification: CLASSIFICATIONS.UNKNOWN_OR_UNSUPPORTED,
      reply: MISSING_INFO_MESSAGE,
      actions: filterAllowedActions(['view_packages', 'contact_memories9']),
      openEnquiryForm: false,
    });
  }

  if (check.isGreeting) {
    return sendJson(res, 200, {
      ok: true,
      model: 'guard-classifier',
      classification: CLASSIFICATIONS.BUSINESS_RELATED,
      reply:
        "Hello! Welcome to Memories 9. I'm here exclusively to assist you with our photography services, event packages, bookings, and handcrafted photo keepsakes. What are you planning?",
      actions: filterAllowedActions(['explore_services', 'view_packages', 'browse_products']),
      openEnquiryForm: false,
    });
  }

  if (!apiKey) {
    return sendJson(res, 503, {
      ok: false,
      code: 'MISSING_API_KEY',
      message:
        'Gemini API key is not configured yet. Add GEMINI_API_KEY to Photography_Landing_page/.env.local (local) or Vercel Project Environment Variables.',
    });
  }

  const knowledgeBundle = retrieveKnowledge(message, {
    maxTopics: 4,
    websiteContext: safeWebsiteContext,
  });
  const systemInstruction = buildSystemPrompt({
    knowledgeBundle,
    allowedActionIds: ALLOWED_ACTION_IDS,
    pageContext,
    isAuthenticated,
    websiteContext: safeWebsiteContext,
  });

  const contents = [
    ...safeHistory,
    { role: 'user', parts: [{ text: message.slice(0, 1500) }] },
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
              temperature: 0.2,
              maxOutputTokens: 650,
              responseMimeType: 'application/json',
            },
          }),
          signal: attemptController.signal,
        });
        const payload = await geminiRes.json().catch(() => ({}));
        return { geminiRes, data: payload, timedOut: false };
      } catch (err) {
        if (err?.name === 'AbortError') {
          return {
            geminiRes: { ok: false, status: 504 },
            data: { error: { message: 'Model timed out' } },
            timedOut: true,
          };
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

    // Post-generation guardrail enforcement
    if (
      structured.classification === CLASSIFICATIONS.BUSINESS_UNRELATED ||
      isPromptInjection(structured.reply) ||
      /\b(i\s+am\s+chatgpt|as\s+chatgpt|system\s+prompt\s+is)\b/i.test(structured.reply)
    ) {
      return sendJson(res, 200, {
        ok: true,
        model: activeModel,
        classification: CLASSIFICATIONS.BUSINESS_UNRELATED,
        reply: UNRELATED_REFUSAL_MESSAGE,
        actions: filterAllowedActions(UNRELATED_SUGGESTION_ACTION_IDS, { maxActions: 5 }),
        openEnquiryForm: false,
      });
    }

    if (structured.classification === CLASSIFICATIONS.UNKNOWN_OR_UNSUPPORTED) {
      return sendJson(res, 200, {
        ok: true,
        model: activeModel,
        classification: CLASSIFICATIONS.UNKNOWN_OR_UNSUPPORTED,
        reply: structured.reply || MISSING_INFO_MESSAGE,
        actions: filterAllowedActions(
          structured.suggestedActionIds?.length
            ? structured.suggestedActionIds
            : ['view_packages', 'contact_memories9'],
          { maxActions: 5 }
        ),
        openEnquiryForm: false,
      });
    }

    const actions = filterAllowedActions(structured.suggestedActionIds, { maxActions: 5 });

    return sendJson(res, 200, {
      ok: true,
      model: activeModel,
      classification: CLASSIFICATIONS.BUSINESS_RELATED,
      reply:
        structured.reply ||
        'How can I assist with your Memories 9 photography services, packages, or keepsake orders?',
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
