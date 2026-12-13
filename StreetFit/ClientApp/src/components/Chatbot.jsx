import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { INITIAL_MESSAGE, SCENARIOS } from '../chatbot/scenarios';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';

function formatText(text) {
  // Convert **bold** and \n to JSX
  const lines = text.split('\n');
  return lines.map((line, li) => {
    const parts = line.split(/(\*\*[^*]+\*\*)/g);
    return (
      <span key={li}>
        {parts.map((part, pi) =>
          part.startsWith('**') && part.endsWith('**')
            ? <strong key={pi} className="text-brand-500">{part.slice(2, -2)}</strong>
            : <span key={pi}>{part}</span>
        )}
        {li < lines.length - 1 && <br />}
      </span>
    );
  });
}

export default function Chatbot() {
  const navigate = useNavigate();
  const { t } = useLanguage();
  const { user } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([INITIAL_MESSAGE]);
  const [isTyping, setIsTyping] = useState(false);
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  const handleOption = (option) => {
    // Add user message
    const userMsg = { id: Date.now(), from: 'user', text: option.label };
    setMessages(prev => [...prev, userMsg]);
    setIsTyping(true);

    setTimeout(() => {
      const nextNode = SCENARIOS[option.nextId];
      if (!nextNode) return;

      const botMsg = {
        id: Date.now() + 1,
        from: 'bot',
        text: nextNode.text,
        options: nextNode.options || [],
      };

      setMessages(prev => [...prev, botMsg]);
      setIsTyping(false);

      // Navigate if the scenario says to
      if (nextNode.navigate) {
        setTimeout(() => {
          if (!user && (nextNode.navigate === '/store' || nextNode.navigate === '/booking')) {
            navigate('/auth', { state: { returnTo: nextNode.navigate } });
          } else {
            navigate(nextNode.navigate);
          }
          setIsOpen(false);
        }, 800);
      }
    }, 700);
  };

  const handleReset = () => {
    setMessages([INITIAL_MESSAGE]);
    setIsTyping(false);
  };

  return (
    <>
      {/* Floating Bubble Button */}
      <button
        onClick={() => setIsOpen(o => !o)}
        id="chatbot-toggle"
        aria-label="Open StreetBot Chat"
        className={`fixed bottom-6 right-6 z-50 w-16 h-16 rounded-full flex items-center justify-center shadow-[0_0_25px_rgba(204,255,0,0.5)] transition-all duration-300 ${isOpen ? 'bg-street-200 rotate-45 scale-95' : 'bg-brand-500 hover:scale-110'}`}
        style={{ transition: 'all 0.3s cubic-bezier(0.34,1.56,0.64,1)' }}
      >
        {isOpen ? (
          <svg xmlns="http://www.w3.org/2000/svg" className="w-7 h-7 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" /></svg>
        ) : (
          <svg xmlns="http://www.w3.org/2000/svg" className="w-8 h-8 text-street-900" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" /></svg>
        )}
      </button>

      {/* Notification Badge */}
      {!isOpen && (
        <span className="fixed bottom-20 right-6 z-50 bg-brand-500 text-street-900 text-xs font-bold px-2 py-0.5 rounded-full shadow-lg animate-bounce pointer-events-none">
          {t('askMe')}
        </span>
      )}

      {/* Chat Window */}
      <div
        className={`fixed bottom-28 right-6 z-50 w-96 max-w-[calc(100vw-1.5rem)] bg-[#111111] border border-street-200 rounded-2xl shadow-2xl flex flex-col overflow-hidden transition-all duration-400 origin-bottom-right ${isOpen ? 'opacity-100 scale-100 translate-y-0' : 'opacity-0 scale-90 translate-y-4 pointer-events-none'}`}
        style={{ maxHeight: '75vh', transition: 'all 0.35s cubic-bezier(0.34,1.56,0.64,1)' }}
        id="chatbot-window"
      >
        {/* Header */}
        <div className="flex items-center gap-3 px-5 py-4 bg-street-900 border-b border-street-200 shrink-0">
          <div className="w-10 h-10 rounded-full bg-brand-500 flex items-center justify-center text-street-900 font-bold text-lg shrink-0 shadow-[0_0_10px_rgba(204,255,0,0.5)]">
            S
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-heading font-bold uppercase tracking-wide text-sm text-white">{t('streetBot')}</p>
            <p className="text-xs text-brand-500">{t('onlineReady')}</p>
          </div>
          <button onClick={handleReset} title="Restart conversation" className="text-gray-500 hover:text-brand-500 transition-colors p-1 rounded">
            <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" /></svg>
          </button>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-thin scrollbar-thumb-street-200 scrollbar-track-transparent">
          {messages.map((msg) => (
            <div key={msg.id} className={`flex flex-col ${msg.from === 'user' ? 'items-end' : 'items-start'}`}>
              <div className={`max-w-[85%] px-4 py-3 rounded-2xl text-sm leading-relaxed ${msg.from === 'user' ? 'bg-brand-500 text-street-900 font-bold rounded-br-none' : 'bg-street-900 text-gray-200 border border-street-200 rounded-bl-none'}`}>
                {formatText(msg.text)}
              </div>
              {/* Quick Reply Options */}
              {msg.from === 'bot' && msg.options && msg.options.length > 0 && (
                <div className="mt-3 flex flex-col gap-2 w-full">
                  {msg.options.map((opt, i) => (
                    <button
                      key={i}
                      onClick={() => handleOption(opt)}
                      className="text-left px-4 py-2.5 rounded-xl border border-street-200 text-sm font-bold text-gray-300 hover:border-brand-500 hover:text-brand-500 hover:bg-brand-500/5 transition-all duration-200 active:scale-95"
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              )}
            </div>
          ))}

          {/* Typing indicator */}
          {isTyping && (
            <div className="flex items-start">
              <div className="bg-street-900 border border-street-200 px-4 py-3 rounded-2xl rounded-bl-none flex gap-1.5 items-center">
                <span className="w-2 h-2 bg-brand-500 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></span>
                <span className="w-2 h-2 bg-brand-500 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></span>
                <span className="w-2 h-2 bg-brand-500 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></span>
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        {/* Footer */}
        <div className="px-4 py-3 border-t border-street-200 bg-street-900 shrink-0">
          <p className="text-xs text-gray-500 text-center">{t('poweredBy')}</p>
        </div>
      </div>
    </>
  );
}
