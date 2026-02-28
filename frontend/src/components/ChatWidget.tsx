import { useState, useRef, useEffect } from 'react';
import { aiApi } from '../api/client';
import './ChatWidget.css';

type Message = { role: 'user' | 'assistant'; text: string };

const BENDER_AVATAR = '🤖'; // Bender-style: robot

export default function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (open && listRef.current) listRef.current.scrollTop = listRef.current.scrollHeight;
  }, [open, messages]);

  const send = async () => {
    const text = input.trim();
    if (!text || loading) return;
    setInput('');
    setError(null);
    setMessages((m) => [...m, { role: 'user', text }]);
    setLoading(true);
    try {
      const { response } = await aiApi.chat(text);
      setMessages((m) => [...m, { role: 'assistant', text: response }]);
    } catch (e) {
      const msg = e instanceof Error ? e.message : 'No se pudo conectar con Bender. ¿OPENAI_API_KEY configurada?';
      setError(msg);
      setMessages((m) => [...m, { role: 'assistant', text: `❌ ${msg}` }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <button
        type="button"
        className="chat-widget-fab"
        onClick={() => setOpen(true)}
        aria-label="Abrir chat con Bender"
        title="Chatear con Bender (Futurama)"
      >
        <span className="chat-fab-icon">{BENDER_AVATAR}</span>
        <span className="chat-fab-label">Bender</span>
      </button>
      {open && (
        <div className="chat-widget-panel" role="dialog" aria-label="Chat con Bender">
          <div className="chat-widget-header">
            <span className="chat-widget-avatar">{BENDER_AVATAR}</span>
            <div className="chat-widget-title">
              <strong>Bender</strong>
              <span>Asistente Futurama · Planet Express</span>
            </div>
            <button type="button" className="chat-widget-close" onClick={() => setOpen(false)} aria-label="Cerrar chat">
              ×
            </button>
          </div>
          <div className="chat-widget-messages" ref={listRef}>
            {messages.length === 0 && (
              <div className="chat-widget-welcome">
                <p>¡Hola, carne bag! Soy Bender.</p>
                <p>Pregúntame lo que sea del universo Futurama: personajes, planetas, la nave, envíos…</p>
              </div>
            )}
            {messages.map((msg, i) => (
              <div key={i} className={`chat-msg chat-msg-${msg.role}`}>
                {msg.role === 'assistant' && <span className="chat-msg-avatar">{BENDER_AVATAR}</span>}
                <div className="chat-msg-bubble">
                  <span className="chat-msg-text">{msg.text}</span>
                </div>
              </div>
            ))}
            {loading && (
              <div className="chat-msg chat-msg-assistant">
                <span className="chat-msg-avatar">{BENDER_AVATAR}</span>
                <div className="chat-msg-bubble chat-msg-typing">
                  <span>...</span>
                </div>
              </div>
            )}
          </div>
          <div className="chat-widget-footer">
            {error && <p className="chat-widget-error">{error}</p>}
            <div className="chat-widget-input-wrap">
              <input
                type="text"
                placeholder="Escribe algo..."
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && send()}
                disabled={loading}
              />
              <button type="button" className="chat-widget-send" onClick={send} disabled={loading || !input.trim()}>
                Enviar
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
