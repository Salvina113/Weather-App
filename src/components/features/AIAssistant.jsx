import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiSend, FiX, FiMessageSquare, FiVolume2, FiTrash2 } from 'react-icons/fi';
import { useSettings } from '../../context/SettingsContext.jsx';
import { t } from '../../services/i18n.js';
import { generateAnswer } from '../../services/aiAssistant.js';
import { useSpeechSynthesis } from '../../hooks/useSpeech.js';
import GlassCard from '../ui/GlassCard.jsx';

const SUGGESTIONS = [
  'Will it rain today?',
  'Is it good for travelling?',
  'Should I carry an umbrella?',
  'Is today suitable for outdoor sports?',
  'What should I wear today?',
  'How is the air quality?',
];

// Rule-based AI weather assistant. Answers natural-language questions about
// the currently loaded location using deterministic logic.
export default function AIAssistant({ data, inline = false }) {
  const { language } = useSettings();
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      text: `Hi! I'm your AI weather assistant. Ask me about rain, travel, clothing, UV, air quality, and more for ${data?.location?.name || 'your city'}.`,
    },
  ]);
  const [input, setInput] = useState('');
  const [typing, setTyping] = useState(false);
  const endRef = useRef(null);
  const { speak, cancel, speaking, supported: ttsSupported } = useSpeechSynthesis();

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, typing]);

  function ask(question) {
    if (!question.trim()) return;
    const userMsg = { role: 'user', text: question };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setTyping(true);
    // simulate brief thinking time for a natural feel
    setTimeout(() => {
      const answer = generateAnswer(question, data);
      setMessages((prev) => [...prev, { role: 'assistant', text: answer }]);
      setTyping(false);
    }, 500 + Math.random() * 500);
  }

  function reset() {
    setMessages([
      {
        role: 'assistant',
        text: `Conversation cleared. Ask me anything about the weather in ${data?.location?.name || 'your city'}.`,
      },
    ]);
    cancel();
  }

  function speakLast() {
    const last = [...messages].reverse().find((m) => m.role === 'assistant');
    if (last) {
      if (speaking) cancel();
      else speak(last.text, `${language}-US`);
    }
  }

  return (
    <GlassCard hover={false} className={inline ? 'p-0' : 'p-4 sm:p-5'}>
      {!inline && (
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-sky-500 to-indigo-600 flex items-center justify-center">
              <FiMessageSquare className="text-white" size={18} />
            </div>
            <div>
              <h2 className="text-base font-semibold text-primary">{t(language, 'assistant')}</h2>
              <p className="text-xs text-tertiary">Powered by Aether AI</p>
            </div>
          </div>
          <div className="flex items-center gap-1">
            {ttsSupported && (
              <button
                onClick={speakLast}
                className={`p-2 rounded-lg transition ${speaking ? 'text-sky-400 bg-sky-400/10' : 'text-tertiary hover:text-sky-400'}`}
                title={t(language, 'speak')}
              >
                <FiVolume2 size={16} />
              </button>
            )}
            <button onClick={reset} className="p-2 rounded-lg text-tertiary hover:text-rose-400 transition" title={t(language, 'clear')}>
              <FiTrash2 size={16} />
            </button>
          </div>
        </div>
      )}

      {/* Messages */}
      <div className="h-64 overflow-y-auto no-scrollbar flex flex-col gap-3 px-1">
        {messages.map((m, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-sm ${
                m.role === 'user'
                  ? 'bg-gradient-to-br from-sky-500 to-blue-600 text-white rounded-br-md'
                  : 'glass text-primary rounded-bl-md'
              }`}
            >
              {m.text}
            </div>
          </motion.div>
        ))}
        <AnimatePresence>
          {typing && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="flex justify-start"
            >
              <div className="glass rounded-2xl rounded-bl-md px-4 py-3 flex gap-1">
                {[0, 1, 2].map((d) => (
                  <motion.span
                    key={d}
                    className="w-1.5 h-1.5 rounded-full bg-sky-400"
                    animate={{ opacity: [0.3, 1, 0.3] }}
                    transition={{ duration: 1, delay: d * 0.2, repeat: Infinity }}
                  />
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
        <div ref={endRef} />
      </div>

      {/* Suggestions */}
      {messages.length <= 1 && (
        <div className="flex flex-wrap gap-2 mt-3">
          {SUGGESTIONS.map((s) => (
            <button
              key={s}
              onClick={() => ask(s)}
              className="glass rounded-full px-3 py-1.5 text-xs text-secondary hover:text-sky-400 hover:bg-white/10 transition"
            >
              {s}
            </button>
          ))}
        </div>
      )}

      {/* Input */}
      <form
        onSubmit={(e) => { e.preventDefault(); ask(input); }}
        className="mt-3 flex items-center gap-2"
      >
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={t(language, 'askPlaceholder')}
          className="flex-1 glass rounded-xl px-4 py-2.5 text-sm text-primary placeholder:text-tertiary outline-none focus:ring-2 focus:ring-sky-400/40"
        />
        <button
          type="submit"
          disabled={!input.trim()}
          className="p-2.5 rounded-xl bg-gradient-to-r from-sky-500 to-blue-600 text-white disabled:opacity-40 hover:opacity-90 transition"
          aria-label={t(language, 'send')}
        >
          <FiSend size={18} />
        </button>
      </form>
    </GlassCard>
  );
}
