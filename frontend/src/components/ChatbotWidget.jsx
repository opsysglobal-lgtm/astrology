import { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  getBotResponse,
  SUGGESTED_CATEGORIES,
  WELCOME_MESSAGE,
} from '../data/chatbotResponses';
import celestialEmblem from '../assets/figma/celestial-emblem.svg';

function ChatbotWidget() {
  const location = useLocation();
  const navigate = useNavigate();

  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');

  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    if (isOpen && !isMinimized) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen, isMinimized]);

  useEffect(() => {
    if (isOpen && !isMinimized) {
      setTimeout(() => inputRef.current?.focus(), 80);
    }
  }, [isOpen, isMinimized]);

  // Hide floating widget on admin pages
  if (location.pathname.startsWith('/admin')) {
    return null;
  }

  function handleConsultationCta(actionUrl) {
    setIsOpen(false);
    setIsMinimized(false);

    if (location.pathname === '/' || actionUrl === '/#enquiry') {
      if (location.pathname !== '/') {
        navigate('/');
        setTimeout(() => {
          const el = document.getElementById('enquiry');
          if (el) el.scrollIntoView({ behavior: 'smooth' });
        }, 100);
        return;
      }
      const el = document.getElementById('enquiry');
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
      }
      return;
    }

    navigate(actionUrl || '/contact');
  }

  function handleNewConversation() {
    setMessages([]);
    setInput('');
  }

  function sendMessage(rawText) {
    const text = rawText.trim();
    if (!text) return;

    const userMsg = {
      id: `u-${Date.now()}`,
      role: 'user',
      content: text,
    };

    const response = getBotResponse(text);
    const botMsg = {
      id: `b-${Date.now() + 1}`,
      role: 'assistant',
      content: response.reply,
      action: response.action || null,
    };

    setMessages((prev) => [...prev, userMsg, botMsg]);
    setInput('');
  }

  function handleSubmit(e) {
    e.preventDefault();
    sendMessage(input);
  }

  function handleKeyDown(e) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage(input);
    }
  }

  return (
    <div className="fixed bottom-4 right-4 z-50 sm:bottom-6 sm:right-6">
      {!isOpen && (
        <button
          type="button"
          onClick={() => {
            setIsOpen(true);
            setIsMinimized(false);
          }}
          aria-label="Open Jyotir Veda Assistant"
          title="Jyotir Veda Help"
          className="animate-float group flex h-14 w-14 cursor-pointer items-center justify-center rounded-full border-2 border-[#c6a15b] bg-[#210c13] text-[#fffaf3] shadow-[0_10px_28px_rgba(33,12,19,0.45)] ring-4 ring-[#c6a15b]/20 transition-all hover:scale-105 hover:bg-[#5a0b1d] hover:ring-[#c6a15b]/40"
        >
          <img
            src={celestialEmblem}
            alt="Jyotir Veda Assistant"
            className="h-7 w-7 transition-transform duration-300 group-hover:rotate-12"
          />
        </button>
      )}

      {isOpen && (
        <div className="flex w-[calc(100vw-2rem)] max-w-[385px] flex-col overflow-hidden rounded-[8px] border border-[#c6a15b]/60 bg-[#fffaf3] shadow-2xl">
          {/* Header */}
          <div className="flex items-center justify-between border-b border-[#37242a] bg-[#210c13] px-4 py-3 text-[#fffaf3]">
            <div className="flex items-center gap-2.5">
              <img src={celestialEmblem} alt="" aria-hidden="true" className="h-5 w-5 shrink-0" />
              <div>
                <p className="font-serif-display text-[19px] font-medium leading-tight text-[#fffaf3]">
                  Jyotir Veda
                </p>
                <p className="text-[10px] font-semibold tracking-[1.4px] text-[#c6a15b]">
                  SITE ASSISTANT
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              {messages.length > 0 && (
                <button
                  type="button"
                  onClick={handleNewConversation}
                  title="Start new conversation"
                  className="cursor-pointer rounded px-2 py-1 text-[11px] font-medium text-[#e5d3cd] transition-colors hover:bg-[#37242a] hover:text-[#c6a15b]"
                >
                  New Chat
                </button>
              )}
              <button
                type="button"
                onClick={() => setIsMinimized((prev) => !prev)}
                aria-label={isMinimized ? 'Expand chat' : 'Minimize chat'}
                className="cursor-pointer rounded px-2 py-1 text-sm font-bold text-[#e5d3cd] transition-colors hover:bg-[#37242a] hover:text-white"
              >
                {isMinimized ? '▢' : '—'}
              </button>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Close chat"
                className="cursor-pointer rounded px-2 py-1 text-sm font-bold text-[#e5d3cd] transition-colors hover:bg-[#37242a] hover:text-white"
              >
                ✕
              </button>
            </div>
          </div>

          {!isMinimized && (
            <>
              {/* Messages & Welcome Screen */}
              <div className="flex max-h-[410px] min-h-[300px] flex-col gap-3 overflow-y-auto bg-[#fffaf3] p-4">
                <div className="rounded-[6px] border border-[#e6d7c8] bg-[#f4ebe2] p-3.5 text-[13px] leading-[19.5px] text-[#251418]">
                  {WELCOME_MESSAGE}
                </div>

                {messages.length === 0 && (
                  <div className="space-y-3 pt-1">
                    {SUGGESTED_CATEGORIES.map((cat) => (
                      <div key={cat.title}>
                        <p className="mb-1.5 text-[10px] font-semibold tracking-[1.4px] text-[#87662d] uppercase">
                          {cat.title}
                        </p>
                        <div className="flex flex-wrap gap-1.5">
                          {cat.questions.map((q) => (
                            <button
                              key={q}
                              type="button"
                              onClick={() => sendMessage(q)}
                              className="cursor-pointer rounded-full border border-[#ded0c2] bg-white px-2.5 py-1 text-left text-[11.5px] font-medium text-[#5a0b1d] transition-colors hover:border-[#c6a15b] hover:bg-[#f4ebe2]"
                            >
                              {q}
                            </button>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {messages.map((msg) => {
                  const isUser = msg.role === 'user';
                  return (
                    <div
                      key={msg.id}
                      className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
                    >
                      <div
                        className={`max-w-[85%] rounded-[8px] px-3.5 py-2.5 text-[13px] leading-[19.5px] whitespace-pre-wrap ${
                          isUser
                            ? 'bg-[#5a0b1d] text-[#fffaf3]'
                            : 'border border-[#e6d7c8] bg-white text-[#251418]'
                        }`}
                      >
                        {msg.content}
                      </div>

                      {!isUser && msg.action?.type === 'consultation' && (
                        <button
                          type="button"
                          onClick={() => handleConsultationCta(msg.action.url)}
                          className="mt-2 inline-flex cursor-pointer items-center gap-1.5 rounded-[3px] bg-[#c6a15b] px-3.5 py-2 text-[12px] font-semibold text-[#101010] shadow-sm transition-colors hover:bg-[#d4b06b]"
                        >
                          <span>{msg.action.label || 'Get Personal Consultation'}</span>
                          <span aria-hidden="true">↗</span>
                        </button>
                      )}
                    </div>
                  );
                })}

                <div ref={messagesEndRef} />
              </div>

              {/* Input Bar */}
              <form
                onSubmit={handleSubmit}
                className="flex items-center gap-2 border-t border-[#e6d7c8] bg-white px-3 py-2.5"
              >
                <input
                  ref={inputRef}
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={handleKeyDown}
                  maxLength={300}
                  placeholder="Ask about services or basic astrology..."
                  className="flex-1 rounded-[3px] border border-[#ded0c2] bg-[#fffaf3] px-3 py-2 text-[13px] text-[#251418] placeholder:text-[#695b59] focus:border-[#5a0b1d] focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={!input.trim()}
                  className="cursor-pointer rounded-[3px] bg-[#5a0b1d] px-3.5 py-2 text-[12px] font-semibold text-white transition-colors hover:bg-[#430c19] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Send
                </button>
              </form>
            </>
          )}
        </div>
      )}
    </div>
  );
}

export default ChatbotWidget;
