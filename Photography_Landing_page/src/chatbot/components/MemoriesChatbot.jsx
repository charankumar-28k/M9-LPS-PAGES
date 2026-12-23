import React, { useEffect, useRef, useState } from 'react';
import BubbleBotAvatar from './BubbleBotAvatar';
import EnquiryDraftForm from './EnquiryDraftForm';
import './MemoriesChatbot.css';

const QUICK_SUGGESTIONS = [
  'What photography services do you offer?',
  'How do event enquiries and bookings work?',
  'What photography packages are available?',
  'What photo keepsakes are available?',
  'Can I customize my albums and frames?',
  'How can I track my event booking?',
  'How can I track my photo keepsake order?',
  'How can I contact your team?',
  'How can I prepare for my photoshoot?',
];

const WELCOME_MESSAGE = {
  id: 'welcome',
  role: 'assistant',
  content: 'Hello! I am the Memories 9 assistant. How can I help you today?',
};

export default function MemoriesChatbot({ showAfterHeroScroll = false }) {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolledPastHero, setScrolledPastHero] = useState(!showAfterHeroScroll);
  const [inputValue, setInputValue] = useState('');
  const [messages, setMessages] = useState([WELCOME_MESSAGE]);

  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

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
  }, [messages, isOpen]);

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

  const sendMessage = (rawText) => {
    const text = (rawText || '').trim();
    if (!text) return;
    const userMsg = { id: `u-${Date.now()}`, role: 'user', content: text };
    setMessages((prev) => [...prev, userMsg]);
  };

  const appendEnquiryForm = () => {
    setMessages((prev) => [
      ...prev,
      { id: `enquiry-${Date.now()}`, role: 'enquiry_form' },
    ]);
  };

  const clearConversation = () => {
    setMessages([WELCOME_MESSAGE]);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!inputValue.trim()) return;
    sendMessage(inputValue);
    setInputValue('');
  };

  const handleEnquiryPrepared = (draft) => {
    sendMessage(
      `Event enquiry draft: ${draft.eventCategory} in ${draft.cityOrVenue} on ${draft.eventDate} (${draft.packageTier} tier).`
    );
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
                  <p className="m9-chatbot-subtitle">Assistant</p>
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

            {/* Messages */}
            <div className="m9-chatbot-messages">
              {messages.map((msg) => {
                if (msg.role === 'enquiry_form') {
                  return (
                    <EnquiryDraftForm
                      key={msg.id}
                      onPrepared={handleEnquiryPrepared}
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
                  </div>
                );
              })}

              <div ref={messagesEndRef} />
            </div>

            {/* Quick Suggestions & Enquiry Draft Trigger */}
            <div className="m9-chatbot-footer">
              <div className="m9-chatbot-suggestions">
                <button
                  type="button"
                  onClick={appendEnquiryForm}
                  className="m9-chatbot-suggestion-pill m9-chatbot-suggestion-pill--primary"
                >
                  + Prepare Event Enquiry
                </button>
                {QUICK_SUGGESTIONS.map((q) => (
                  <button
                    key={q}
                    type="button"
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
                  className="m9-chatbot-input"
                />
                <button
                  type="submit"
                  disabled={!inputValue.trim()}
                  className="m9-chatbot-send"
                >
                  Send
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
