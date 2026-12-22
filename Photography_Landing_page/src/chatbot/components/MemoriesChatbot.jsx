import React, { useEffect, useRef, useState } from 'react';
import BubbleBotAvatar from './BubbleBotAvatar';
import EnquiryDraftForm from './EnquiryDraftForm';
import { useChatbotConversation } from '../conversation/useChatbotConversation';
import { ALLOWED_ACTIONS, executeAllowedAction } from '../actions/actionRegistry';
import { SELECTED_MODEL_INFO } from '../engine/webllmEngine';

const QUICK_SUGGESTIONS = [
  'What photography services do you offer?',
  'How do event enquiries and bookings work?',
  'What photo keepsakes are available?',
  'How do I track my order or booking?',
];

export default function MemoriesChatbot({
  isAuthenticated = false,
  onNavigateDashboardTab,
  onNavigatePath,
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [inputValue, setInputValue] = useState('');
  const [showEnquiryForm, setShowEnquiryForm] = useState(false);
  const [actionFeedback, setActionFeedback] = useState(null);

  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  const {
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
    canRetry,
  } = useChatbotConversation({ isAuthenticated });

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen, showEnquiryForm]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!inputValue.trim() || isGenerating) return;
    sendMessage(inputValue);
    setInputValue('');
  };

  const handleActionClick = (actionId) => {
    const result = executeAllowedAction(actionId, {
      isAuthenticated,
      onNavigateDashboardTab: (tab) => {
        setIsOpen(false);
        onNavigateDashboardTab?.(tab);
      },
      onNavigatePath: (path) => {
        setIsOpen(false);
        onNavigatePath?.(path);
      },
    });
    setActionFeedback(result.message);
    setTimeout(() => setActionFeedback(null), 4000);
  };

  const handleEnquiryPrepared = (draft) => {
    setShowEnquiryForm(false);
    sendMessage(
      `I prepared an event enquiry draft: ${draft.eventCategory} in ${draft.cityOrVenue} on ${draft.eventDate} (${draft.packageTier} tier${draft.guestCount ? `, ${draft.guestCount} guests` : ''}${draft.budgetInr ? `, budget ₹${draft.budgetInr}` : ''}).`
    );
  };

  const pct = Math.round((initProgress?.progress || 0) * 100);

  return (
    <div
      className="fixed bottom-4 left-4 z-[1000] font-sans"
      style={{ position: 'fixed', bottom: '16px', left: '16px', zIndex: 1000 }}
    >
      {isOpen ? (
        <section
          aria-label="Memories 9 Assistant"
          className="flex h-[min(600px,calc(100vh-2rem))] w-[min(390px,calc(100vw-2rem))] flex-col overflow-hidden rounded-2xl border border-[#E5E7EB] bg-white shadow-2xl"
        >
          {/* Header */}
          <header className="flex items-center justify-between border-b border-[#E5E7EB] bg-[#3F2512] px-4 py-3 text-white">
            <div className="flex items-center gap-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#1E1712]/60">
                <BubbleBotAvatar size={36} active={isOpen} />
              </div>
              <div>
                <h2 className="text-sm font-semibold leading-tight">Memories 9 Assistant</h2>
                <p className="text-[11px] text-[#FFEEDD]/90">
                  {aiMode === 'ready'
                    ? 'Local WebGPU AI Ready'
                    : isAuthenticated
                      ? 'Signed-in Customer'
                      : 'Guest Guide'}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={clearConversation}
                title="Clear conversation"
                className="rounded-lg px-2 py-1 text-xs text-[#FFEEDD] hover:bg-white/10"
              >
                Clear
              </button>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Minimize chat"
                className="rounded-lg px-2 py-1 text-sm font-semibold text-white hover:bg-white/10"
              >
                ✕
              </button>
            </div>
          </header>

          {/* Local AI Activation / Progress Banner */}
          <div className="border-b border-[#E5E7EB] bg-[#F7F6F3] px-3 py-2 text-xs text-[#4A3320]">
            {aiMode === 'idle' ? (
              <div className="flex items-center justify-between gap-2">
                <span className="leading-snug">
                  Enable on-device AI ({SELECTED_MODEL_INFO.displayName}, {SELECTED_MODEL_INFO.estimatedDownloadSize})
                </span>
                <button
                  type="button"
                  onClick={initializeLocalAI}
                  className="shrink-0 rounded-lg bg-[#B88846] px-2.5 py-1 font-medium text-[#1E1712] hover:bg-[#9B6E2F] hover:text-white"
                >
                  Load AI
                </button>
              </div>
            ) : null}

            {aiMode === 'initializing' ? (
              <div>
                <div className="mb-1 flex justify-between text-[11px] font-medium">
                  <span>Downloading / Initializing WebLLM...</span>
                  <span>{pct}%</span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#E5E7EB]">
                  <div
                    className="h-full bg-[#B88846] transition-all duration-200"
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <p className="mt-1 truncate text-[11px] text-[#4A3320]">{initProgress?.text}</p>
              </div>
            ) : null}

            {aiMode === 'unsupported' || aiMode === 'error' ? (
              <div className="flex items-center justify-between gap-2 text-[#690004]">
                <span className="leading-snug">
                  {aiError || 'Local WebGPU AI unavailable.'} Using guided knowledge mode.
                </span>
                {aiMode === 'error' ? (
                  <button
                    type="button"
                    onClick={initializeLocalAI}
                    className="shrink-0 rounded-lg border border-[#BA1A1A] px-2 py-0.5 text-[11px] font-medium text-[#BA1A1A] hover:bg-[#FFEDEA]"
                  >
                    Retry
                  </button>
                ) : null}
              </div>
            ) : null}
          </div>

          {/* Messages */}
          <div className="flex-1 space-y-3 overflow-y-auto px-3.5 py-3">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-[85%] whitespace-pre-wrap rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed ${
                    msg.role === 'user'
                      ? 'rounded-br-sm bg-[#3F2512] text-white'
                      : 'rounded-bl-sm bg-[#EFECE6] text-[#1E1712]'
                  }`}
                >
                  {msg.content}
                </div>

                {msg.suggestedActions?.length ? (
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {msg.suggestedActions.map((actionId) => {
                      const action = ALLOWED_ACTIONS[actionId];
                      if (!action) return null;
                      return (
                        <button
                          key={actionId}
                          type="button"
                          onClick={() => handleActionClick(actionId)}
                          className="rounded-full border border-[#B88846]/50 bg-[#FFEEDD] px-2.5 py-1 text-[11px] font-medium text-[#462B00] hover:bg-[#B88846] hover:text-[#1E1712]"
                        >
                          {action.label} →
                        </button>
                      );
                    })}
                  </div>
                ) : null}
              </div>
            ))}

            {isGenerating ? (
              <div className="flex items-start">
                <div className="rounded-2xl rounded-bl-sm bg-[#EFECE6] px-3.5 py-2 text-xs text-[#4A3320]">
                  Thinking...
                </div>
              </div>
            ) : null}

            {error ? (
              <div className="rounded-xl border border-[#BA1A1A]/30 bg-[#FFEDEA] px-3 py-2 text-xs text-[#690004]">
                <p>{error}</p>
                {canRetry ? (
                  <button
                    type="button"
                    onClick={retryLastMessage}
                    className="mt-1 font-semibold underline"
                  >
                    Retry last message
                  </button>
                ) : null}
              </div>
            ) : null}

            {actionFeedback ? (
              <div className="rounded-xl bg-[#EDF3EC] px-3 py-2 text-xs text-[#233822]">
                {actionFeedback}
              </div>
            ) : null}

            {showEnquiryForm ? (
              <EnquiryDraftForm
                onClose={() => setShowEnquiryForm(false)}
                onPrepared={handleEnquiryPrepared}
              />
            ) : null}

            <div ref={messagesEndRef} />
          </div>

          {/* Quick Suggestions & Enquiry Draft Trigger */}
          <div className="border-t border-[#E5E7EB] bg-[#F7F6F3] px-3 py-2">
            <div className="mb-1.5 flex gap-1.5 overflow-x-auto pb-1">
              <button
                type="button"
                onClick={() => setShowEnquiryForm((v) => !v)}
                className="shrink-0 rounded-full border border-[#3F2512] bg-white px-2.5 py-1 text-[11px] font-medium text-[#3F2512] hover:bg-[#3F2512] hover:text-white"
              >
                + Prepare Event Enquiry
              </button>
              {QUICK_SUGGESTIONS.map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => sendMessage(q)}
                  disabled={isGenerating}
                  className="shrink-0 rounded-full border border-[#E5E7EB] bg-white px-2.5 py-1 text-[11px] text-[#4A3320] hover:border-[#B88846] disabled:opacity-50"
                >
                  {q}
                </button>
              ))}
            </div>

            <form onSubmit={handleSubmit} className="flex items-center gap-2">
              <input
                ref={inputRef}
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                placeholder="Ask about services, enquiries, orders..."
                disabled={isGenerating}
                className="flex-1 rounded-xl border border-[#E5E7EB] bg-white px-3 py-2 text-xs text-[#1E1712] placeholder:text-[#4A3320]/60 focus:border-[#B88846] focus:outline-none disabled:opacity-60"
              />
              <button
                type="submit"
                disabled={isGenerating || !inputValue.trim()}
                className="rounded-xl bg-[#3F2512] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#1E1712] disabled:opacity-50"
              >
                Send
              </button>
            </form>
          </div>
        </section>
      ) : (
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          aria-label="Open Memories 9 Assistant"
          className="group flex items-center gap-2 rounded-full border border-[#B88846]/40 bg-[#3F2512] p-2 pr-3.5 text-white shadow-xl transition hover:bg-[#1E1712] focus:outline-none focus:ring-2 focus:ring-[#B88846]"
        >
          <BubbleBotAvatar size={44} active={!isOpen} />
          <span className="hidden text-xs font-semibold tracking-wide sm:inline">
            Ask Memories 9
          </span>
        </button>
      )}
    </div>
  );
}
