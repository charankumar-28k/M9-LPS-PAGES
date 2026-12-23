const CHAT_API_URL = '/api/chat';

export async function getChatbotStatus(signal) {
  try {
    const res = await fetch(CHAT_API_URL, { method: 'GET', signal });
    const data = await res.json().catch(() => null);
    if (!res.ok || !data) {
      return { reachable: false, configured: false, model: '' };
    }
    return {
      reachable: true,
      configured: Boolean(data.configured),
      model: data.model || '',
    };
  } catch {
    return { reachable: false, configured: false, model: '' };
  }
}

export async function sendChatMessage({
  message,
  history = [],
  pageContext = 'landing',
  isAuthenticated = false,
  signal,
}) {
  const res = await fetch(CHAT_API_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      message,
      history,
      pageContext,
      isAuthenticated,
    }),
    signal,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data?.ok) {
    const err = new Error(data?.message || data?.error || 'Unable to reach Gemini Assistant.');
    err.code = data?.code || 'REQUEST_FAILED';
    err.status = res.status;
    throw err;
  }

  return {
    reply: data.reply || '',
    actions: Array.isArray(data.actions) ? data.actions : [],
    openEnquiryForm: Boolean(data.openEnquiryForm),
    model: data.model || '',
  };
}
