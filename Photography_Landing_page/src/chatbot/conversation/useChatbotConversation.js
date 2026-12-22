import { useCallback, useMemo, useState } from 'react';
import { retrieveKnowledge } from '../knowledge/businessKnowledge';
import { FrontendKnowledgeProvider } from '../providers/knowledgeProvider';
import {
  checkWebGPUSupport,
  getOrCreateWebLLMEngine,
  isWebLLMEngineReady,
} from '../engine/webllmEngine';

const MAX_HISTORY_TURNS = 8;

const WELCOME_MESSAGE = {
  id: 'welcome',
  role: 'assistant',
  content:
    'Hello! I am the Memories 9 assistant. I can help you explore our event photography services, photo keepsakes, and how to use the customer portal or prepare an event enquiry.',
  suggestedActions: ['navigate_event_booking', 'navigate_products'],
};

function buildSystemPrompt({ isAuthenticated, retrievedTopics }) {
  const knowledgeBlock = retrievedTopics
    .map((t) => `[${t.title}]\n${t.content}`)
    .join('\n\n');

  return [
    'You are the Memories 9 customer assistant.',
    'STRICT RULES:',
    '1. Answer ONLY using the verified business information below. If information is unavailable, clearly say you do not have that information.',
    '2. NEVER invent product prices, photography packages, availability, booking confirmations, order statuses, or company policies.',
    '3. An event enquiry is NOT a confirmed booking. Bookings are only confirmed after RM/Admin verification.',
    isAuthenticated
      ? '4. The user is signed in, but live backend APIs are not connected yet. Direct them to the relevant dashboard tab (My Enquiries, My Bookings, My Orders, My Support).'
      : '4. The user is a GUEST. NEVER reveal or claim access to private enquiries, bookings, orders, profiles, quotations, or notifications. Tell them to sign in first.',
    '5. Keep answers concise, friendly, and accurate.',
    '',
    'VERIFIED BUSINESS INFORMATION:',
    knowledgeBlock,
  ].join('\n');
}

function detectSuggestedActions(query, isAuthenticated) {
  const q = (query || '').toLowerCase();
  const actions = [];
  if (q.includes('event') || q.includes('wedding') || q.includes('enquir') || q.includes('shoot')) {
    actions.push('navigate_event_booking');
  }
  if (q.includes('product') || q.includes('album') || q.includes('frame') || q.includes('print') || q.includes('keepsake')) {
    actions.push('navigate_products');
  }
  if (isAuthenticated) {
    if (q.includes('enquir') || q.includes('quote')) actions.push('navigate_enquiries');
    if (q.includes('booking')) actions.push('navigate_bookings');
    if (q.includes('order')) actions.push('navigate_orders');
    if (q.includes('support') || q.includes('help') || q.includes('ticket')) actions.push('navigate_support');
    if (q.includes('dashboard')) actions.push('navigate_dashboard');
  }
  return Array.from(new Set(actions)).slice(0, 3);
}

function buildFallbackReply(query, { isAuthenticated, retrievedTopics }) {
  const q = (query || '').toLowerCase();
  const asksPrivate =
    q.includes('my booking') ||
    q.includes('my order') ||
    q.includes('my enquir') ||
    q.includes('my profile') ||
    q.includes('quotation') ||
    q.includes('order status') ||
    q.includes('booking status');

  if (asksPrivate && !isAuthenticated) {
    return 'You are currently browsing as a guest. Please sign in to your Memories 9 account to view your private enquiries, bookings, orders, quotations, or profile.';
  }

  if (asksPrivate && isAuthenticated) {
    return 'Live backend data is not connected to the assistant yet. You can view your up-to-date details directly in your Customer Dashboard tabs (My Enquiries, My Bookings, or My Orders).';
  }

  const summary = retrievedTopics.map((t) => `${t.title}: ${t.content}`).join('\n\n');
  return `${summary}\n\n(Note: Running in guided knowledge mode without local WebGPU AI inference.)`;
}

export function useChatbotConversation({ isAuthenticated }) {
  const [messages, setMessages] = useState([WELCOME_MESSAGE]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState(null);
  const [lastFailedInput, setLastFailedInput] = useState(null);

  // WebLLM lifecycle state
  const [aiMode, setAiMode] = useState('idle'); // 'idle' | 'initializing' | 'ready' | 'unsupported' | 'error'
  const [initProgress, setInitProgress] = useState({ progress: 0, text: '' });
  const [aiError, setAiError] = useState(null);

  const knowledgeProvider = useMemo(
    () => new FrontendKnowledgeProvider({ isAuthenticated }),
    [isAuthenticated]
  );

  const initializeLocalAI = useCallback(async () => {
    if (isWebLLMEngineReady()) {
      setAiMode('ready');
      return true;
    }
    setAiError(null);
    setAiMode('initializing');
    setInitProgress({ progress: 0, text: 'Checking WebGPU support...' });

    try {
      const gpu = await checkWebGPUSupport();
      if (!gpu.supported) {
        setAiMode('unsupported');
        setAiError(gpu.reason);
        return false;
      }

      await getOrCreateWebLLMEngine((report) => {
        setInitProgress(report);
      });
      setAiMode('ready');
      return true;
    } catch (err) {
      setAiMode('error');
      setAiError(err?.message || 'Failed to initialize local AI model.');
      return false;
    }
  }, []);

  const sendMessage = useCallback(
    async (rawText) => {
      const text = (rawText || '').trim();
      if (!text || isGenerating) return;

      setError(null);
      setLastFailedInput(null);

      const userMsg = {
        id: `u-${Date.now()}`,
        role: 'user',
        content: text,
      };

      const nextHistory = [...messages, userMsg];
      setMessages(nextHistory);
      setIsGenerating(true);

      try {
        const retrievedTopics = retrieveKnowledge(text, { maxTopics: 3 });
        const suggestedActions = detectSuggestedActions(text, isAuthenticated);

        // Enforce guest privacy before even calling the model
        const q = text.toLowerCase();
        const asksPrivate =
          q.includes('my booking') ||
          q.includes('my order') ||
          q.includes('my enquir') ||
          q.includes('my profile') ||
          q.includes('quotation');

        let replyText = '';

        if (asksPrivate && !isAuthenticated) {
          replyText =
            'You are currently browsing as a guest. Please sign in to your Memories 9 account to access your private enquiries, bookings, orders, quotations, or profile.';
        } else if (isWebLLMEngineReady()) {
          const engine = await getOrCreateWebLLMEngine();
          const systemPrompt = buildSystemPrompt({ isAuthenticated, retrievedTopics });
          const boundedTurns = nextHistory
            .filter((m) => m.id !== 'welcome')
            .slice(-MAX_HISTORY_TURNS)
            .map((m) => ({ role: m.role, content: m.content }));

          const completion = await engine.chat.completions.create({
            messages: [{ role: 'system', content: systemPrompt }, ...boundedTurns],
            temperature: 0.3,
            max_tokens: 320,
          });

          replyText =
            completion?.choices?.[0]?.message?.content?.trim() ||
            buildFallbackReply(text, { isAuthenticated, retrievedTopics });
        } else {
          // Guided fallback when WebLLM is not yet loaded or WebGPU is unsupported
          await knowledgeProvider.getBusinessFAQs();
          replyText = buildFallbackReply(text, { isAuthenticated, retrievedTopics });
        }

        const assistantMsg = {
          id: `a-${Date.now()}`,
          role: 'assistant',
          content: replyText,
          suggestedActions,
        };
        setMessages((prev) => [...prev, assistantMsg]);
      } catch (err) {
        setError(err?.message || 'Unable to generate a response.');
        setLastFailedInput(text);
      } finally {
        setIsGenerating(false);
      }
    },
    [isAuthenticated, isGenerating, knowledgeProvider, messages]
  );

  const retryLastMessage = useCallback(() => {
    if (!lastFailedInput) return;
    const text = lastFailedInput;
    setMessages((prev) => prev.slice(0, -1));
    sendMessage(text);
  }, [lastFailedInput, sendMessage]);

  const clearConversation = useCallback(() => {
    setMessages([WELCOME_MESSAGE]);
    setError(null);
    setLastFailedInput(null);
  }, []);

  return {
    messages,
    isGenerating,
    error,
    aiMode,
    initProgress,
    aiError,
    initializeLocalAI,
    sendMessage,
    retryLastMessage,
    clearConversation,
    canRetry: Boolean(lastFailedInput),
  };
}
