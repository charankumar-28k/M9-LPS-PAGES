import React, { useEffect, useRef, useState } from 'react';
import BubbleBotAvatar from './BubbleBotAvatar';
import EnquiryDraftForm from './EnquiryDraftForm';
import {
  executeAllowedAction,
  UNRELATED_SUGGESTION_ACTIONS,
  filterAllowedActions,
} from '../actions/actionRegistry';
import {
  CLASSIFICATIONS,
  MISSING_INFO_MESSAGE,
  UNRELATED_REFUSAL_MESSAGE,
  buildDeterministicBusinessReply,
  classifyCustomerQuery,
} from '../knowledge/businessKnowledge';
import { getClientWebsiteContext } from '../knowledge/websiteContext';
import { getChatbotStatus, sendChatMessage } from '../services/chatClient';
import './MemoriesChatbot.css';

const QUICK_SUGGESTIONS = [
  'What photography services do you offer?',
  'What wedding packages do you offer?',
  'How do event enquiries and bookings work?',
  'Tell me about your products',
  'Can I customize my albums and frames?',
  'How can I track my event booking?',
  'How can I track my photo keepsake order?',
  'How can I contact your team?',
  'What are your shipping and return policies?',
];

const WELCOME_MESSAGE = {
  id: 'welcome',
  role: 'assistant',
  content:
    'Hello! I am the Memories 9 Business Assistant. Ask me about our photography services, event packages, bookings, or handcrafted photo keepsakes!',
};

export default function MemoriesChatbot({
  isAuthenticated = false,
  showAfterHeroScroll = false,
  pageContext = 'landing',
  onNavigateDashboardTab,
  onNavigatePath,
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolledPastHero, setScrolledPastHero] = useState(!showAfterHeroScroll);
  const [inputValue, setInputValue] = useState('');
  const [messages, setMessages] = useState([WELCOME_MESSAGE]);
  const [isLoading, setIsLoading] = useState(false);
  const [errorInfo, setErrorInfo] = useState(null);
  const [apiStatus, setApiStatus] = useState({ checked: false, configured: true, model: 'gemini-3.5-flash-lite' });

  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);
  const activeAbortRef = useRef(null);
  const lastFailedMessageRef = useRef('');

  useEffect(() => {
    if (!showAfterHeroScroll) {
      setScrolledPastHero(true);
      return undefined;
    }

    const checkScroll = () => {
      const threshold = Math.max(420, window.innerHeight * 0.72);
      setScrolledPastHero(window.scrollY > threshold);
    };

    checkScroll();
    window.addEventListener('scroll', checkScroll, { passive: true });
    window.addEventListener('resize', checkScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', checkScroll);
      window.removeEventListener('resize', checkScroll);
    };
  }, [showAfterHeroScroll]);

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen, isLoading]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const prevBodyOverflow = document.body.style.overflow;
    const prevHtmlOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = 'hidden';
    document.documentElement.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevBodyOverflow;
      document.documentElement.style.overflow = prevHtmlOverflow;
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen || apiStatus.checked) return undefined;
    const controller = new AbortController();
    getChatbotStatus(controller.signal).then((status) => {
      if (status.reachable) {
        setApiStatus({
          checked: true,
          configured: status.configured,
          model: status.model || 'gemini-3.5-flash-lite',
        });
      }
    });
    return () => controller.abort();
  }, [isOpen, apiStatus.checked]);

  useEffect(() => () => activeAbortRef.current?.abort(), []);

  const removeMessage = (id) => {
    setMessages((prev) => prev.filter((m) => m.id !== id));
  };

  const requestAssistantReply = async (text, historySnapshot) => {
    activeAbortRef.current?.abort();

    const websiteContext = getClientWebsiteContext({ pageContext });
    const classificationCheck = classifyCustomerQuery(text, historySnapshot, websiteContext);

    if (classificationCheck.classification === CLASSIFICATIONS.BUSINESS_UNRELATED) {
      setErrorInfo(null);
      lastFailedMessageRef.current = '';
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          content: UNRELATED_REFUSAL_MESSAGE,
          actions: UNRELATED_SUGGESTION_ACTIONS,
        },
      ]);
      return;
    }

    if (classificationCheck.classification === CLASSIFICATIONS.UNKNOWN_OR_UNSUPPORTED) {
      setErrorInfo(null);
      lastFailedMessageRef.current = '';
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          content: MISSING_INFO_MESSAGE,
          actions: filterAllowedActions(['view_packages', 'contact_memories9']),
        },
      ]);
      return;
    }

    const controller = new AbortController();
    activeAbortRef.current = controller;

    setIsLoading(true);
    setErrorInfo(null);
    lastFailedMessageRef.current = '';

    try {
      const result = await sendChatMessage({
        message: text,
        history: historySnapshot,
        pageContext,
        isAuthenticated,
        websiteContext,
        signal: controller.signal,
      });

      setApiStatus((prev) => ({
        checked: true,
        configured: true,
        model: result.model || prev.model,
      }));

      const assistantMsg = {
        id: `a-${Date.now()}`,
        role: 'assistant',
        content: result.reply,
        actions: result.actions,
      };

      setMessages((prev) => {
        const next = [...prev, assistantMsg];
        if (result.openEnquiryForm) {
          next.push({ id: `enquiry-${Date.now() + 1}`, role: 'enquiry_form' });
        }
        return next;
      });
    } catch (err) {
      if (err?.name === 'AbortError') return;

      if (err?.code === 'MISSING_API_KEY') {
        setApiStatus((prev) => ({ ...prev, checked: true, configured: false }));
        const grounded = buildDeterministicBusinessReply(text, { websiteContext, isAuthenticated });
        const fallbackActions = filterAllowedActions(grounded.suggestedActionIds, { maxActions: 5 });

        setMessages((prev) => [
          ...prev,
          {
            id: `a-${Date.now()}`,
            role: 'assistant',
            content: grounded.reply,
            actions: fallbackActions,
          },
        ]);
        return;
      }

      lastFailedMessageRef.current = text;
      setErrorInfo({ message: err?.message || 'Unable to get a response. Please try again.' });
    } finally {
      if (activeAbortRef.current === controller) {
        activeAbortRef.current = null;
        setIsLoading(false);
      }
    }
  };

  const sendMessage = (rawText) => {
    const text = (rawText || '').trim();
    if (!text || isLoading) return;

    const historySnapshot = messages
      .filter((m) => m.role === 'user' || m.role === 'assistant')
      .slice(-10)
      .map((m) => ({ role: m.role, content: m.content }));

    const userMsg = { id: `u-${Date.now()}`, role: 'user', content: text };
    setMessages((prev) => [...prev, userMsg]);
    requestAssistantReply(text, historySnapshot);
  };

  const appendEnquiryForm = () => {
    setMessages((prev) => {
      const filtered = prev.filter((m) => m.role !== 'enquiry_form');
      return [...filtered, { id: `enquiry-${Date.now()}`, role: 'enquiry_form' }];
    });
  };

  const clearConversation = () => {
    activeAbortRef.current?.abort();
    setIsLoading(false);
    setErrorInfo(null);
    lastFailedMessageRef.current = '';
    setMessages([WELCOME_MESSAGE]);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!inputValue.trim() || isLoading) return;
    const text = inputValue;
    setInputValue('');
    sendMessage(text);
  };

  const handleEnquiryPrepared = (formMsgId, draft) => {
    removeMessage(formMsgId);
    const notesPart = draft.specialRequirements ? ` Notes: ${draft.specialRequirements}` : '';
    sendMessage(
      `Event enquiry draft: ${draft.eventCategory} in ${draft.cityOrVenue} on ${draft.eventDate} (${draft.packageTier} tier).${notesPart}`
    );
  };

  const handleActionClick = (action) => {
    const outcome = executeAllowedAction(action.id, {
      isAuthenticated,
      onNavigateDashboardTab,
      onNavigatePath,
    });
    if (!outcome.ok) {
      setMessages((prev) => [
        ...prev,
        { id: `sys-${Date.now()}`, role: 'assistant', content: outcome.message },
      ]);
    }
  };

  if (!isOpen && !scrolledPastHero) {
    return null;
  }

  return (
    <>
      {isOpen ? (
        <div
          className="m9-chatbot-backdrop"
          aria-hidden="true"
          onWheel={(e) => e.preventDefault()}
          onTouchMove={(e) => e.preventDefault()}
        />
      ) : null}
      <div className="m9-chatbot-root">
        {isOpen ? (
          <section
            aria-label="Memories 9 Assistant"
            className="m9-chatbot-panel"
          >
            {/* Header */}
            <header className="m9-chatbot-header">
              <div className="m9-chatbot-header-left">
                <div className="m9-chatbot-avatar-wrap">
                  <BubbleBotAvatar size={36} active={isOpen} />
                </div>
                <div>
                  <h2 className="m9-chatbot-title">Memories 9 Assistant</h2>
                  <p className="m9-chatbot-subtitle">
                    {apiStatus.configured
                      ? 'AI Assistant'
                      : 'Setup Required (GEMINI_API_KEY)'}
                  </p>
                </div>
              </div>
              <div className="m9-chatbot-header-actions">
                <button
                  type="button"
                  onClick={clearConversation}
                  title="Clear conversation"
                  className="m9-chatbot-header-btn"
                >
                  Clear
                </button>
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  aria-label="Minimize chat"
                  className="m9-chatbot-header-btn"
                >
                  ✕
                </button>
              </div>
            </header>

            {apiStatus.checked && !apiStatus.configured ? (
              <div className="m9-chatbot-banner" role="status">
                <span>
                  Add <code>GEMINI_API_KEY</code> in <code>.env.local</code> or Vercel Environment Variables to enable live Gemini AI replies.
                </span>
              </div>
            ) : null}

            {/* Messages */}
            <div className="m9-chatbot-messages">
              {messages.map((msg) => {
                if (msg.role === 'enquiry_form') {
                  return (
                    <EnquiryDraftForm
                      key={msg.id}
                      onClose={() => removeMessage(msg.id)}
                      onPrepared={(draft) => handleEnquiryPrepared(msg.id, draft)}
                    />
                  );
                }
                return (
                  <div
                    key={msg.id}
                    className={`m9-chatbot-msg ${msg.role === 'user' ? 'm9-chatbot-msg--user' : 'm9-chatbot-msg--assistant'}`}
                  >
                    <div
                      className={`m9-chatbot-bubble ${
                        msg.role === 'user'
                          ? 'm9-chatbot-bubble--user'
                          : 'm9-chatbot-bubble--assistant'
                      }`}
                    >
                      {msg.content}
                    </div>
                    {Array.isArray(msg.actions) && msg.actions.length > 0 ? (
                      <div className="m9-chatbot-actions">
                        {msg.actions.map((action) => (
                          <button
                            key={action.id}
                            type="button"
                            onClick={() => handleActionClick(action)}
                            className="m9-chatbot-action-chip"
                          >
                            {action.label}
                          </button>
                        ))}
                      </div>
                    ) : null}
                  </div>
                );
              })}

              {isLoading ? (
                <div className="m9-chatbot-msg m9-chatbot-msg--assistant" aria-live="polite">
                  <div className="m9-chatbot-bubble m9-chatbot-bubble--assistant m9-chatbot-typing">
                    <span className="m9-chatbot-dot" />
                    <span className="m9-chatbot-dot" />
                    <span className="m9-chatbot-dot" />
                  </div>
                </div>
              ) : null}

              {errorInfo ? (
                <div className="m9-chatbot-alert m9-chatbot-alert--error" role="alert">
                  <div>{errorInfo.message}</div>
                  {lastFailedMessageRef.current ? (
                    <button
                      type="button"
                      className="m9-chatbot-retry-btn"
                      onClick={() => {
                        const retryText = lastFailedMessageRef.current;
                        const historySnapshot = messages
                          .filter((m) => m.role === 'user' || m.role === 'assistant')
                          .slice(0, -1)
                          .slice(-10)
                          .map((m) => ({ role: m.role, content: m.content }));
                        requestAssistantReply(retryText, historySnapshot);
                      }}
                    >
                      Retry
                    </button>
                  ) : null}
                </div>
              ) : null}

              <div ref={messagesEndRef} />
            </div>

            {/* Quick Suggestions & Enquiry Draft Trigger */}
            <div className="m9-chatbot-footer">
              <div className="m9-chatbot-suggestions">
                <button
                  type="button"
                  onClick={appendEnquiryForm}
                  disabled={isLoading}
                  className="m9-chatbot-suggestion-pill m9-chatbot-suggestion-pill--primary"
                >
                  + Prepare Event Enquiry
                </button>
                {QUICK_SUGGESTIONS.map((q) => (
                  <button
                    key={q}
                    type="button"
                    disabled={isLoading}
                    onClick={() => sendMessage(q)}
                    className="m9-chatbot-suggestion-pill"
                  >
                    {q}
                  </button>
                ))}
              </div>

              <form onSubmit={handleSubmit} className="m9-chatbot-form">
                <input
                  ref={inputRef}
                  type="text"
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  placeholder="Type a message..."
                  disabled={isLoading}
                  className="m9-chatbot-input"
                />
                <button
                  type="submit"
                  disabled={!inputValue.trim() || isLoading}
                  className="m9-chatbot-send"
                >
                  {isLoading ? '...' : 'Send'}
                </button>
              </form>
            </div>
          </section>
        ) : (
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '4px',
            }}
          >
            <button
              type="button"
              onClick={() => setIsOpen(true)}
              aria-label="Open Memories 9 Assistant"
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: '60px',
                height: '60px',
                borderRadius: '9999px',
                border: 'none',
                backgroundColor: 'transparent',
                padding: 0,
                boxShadow: 'none',
                cursor: 'pointer',
              }}
            >
              <BubbleBotAvatar size={56} active={!isOpen} />
            </button>
            <span
              style={{
                fontSize: '11px',
                fontWeight: 600,
                lineHeight: 1.2,
                color: '#3F2512',
                backgroundColor: 'rgba(255, 255, 255, 0.94)',
                border: '1px solid rgba(63, 37, 18, 0.14)',
                borderRadius: '9999px',
                padding: '2px 8px',
                boxShadow: '0 2px 6px rgba(0, 0, 0, 0.12)',
                pointerEvents: 'none',
              }}
            >
              Ask AI
            </span>
          </div>
        )}
      </div>
    </>
  );
}
