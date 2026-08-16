import { useCallback, useEffect, useRef, useState } from 'react';
import Reveal from '../components/Reveal.jsx';
import { api } from '../api.js';

function useAIStatus() {
  const [configured, setConfigured] = useState(null);
  useEffect(() => {
    api.aiStatus().then((s) => setConfigured(s.configured)).catch(() => setConfigured(false));
  }, []);
  return configured;
}

function StoryGenerator({ storyGen }) {
  const [memory, setMemory] = useState('');
  const [output, setOutput] = useState('');
  const [busy, setBusy] = useState(false);
  const options = storyGen?.options || [];

  useEffect(() => {
    if (!memory && options.length) setMemory(options[0]);
  }, [memory, options]);

  const run = useCallback(async () => {
    if (!memory || busy) return;
    setBusy(true);
    setOutput('');
    try {
      const res = await api.rewriteMemory(memory);
      setOutput(res.text);
    } catch (e) {
      setOutput(e.message);
    } finally {
      setBusy(false);
    }
  }, [memory, busy]);

  return (
    <article className="card glass" aria-label="Memory to story generator">
      <h3 className="card__title">{storyGen?.title}</h3>
      <p className="card__desc">{storyGen?.desc}</p>
      <div className="generator__controls">
        <label className="label" htmlFor="story-memory">
          {storyGen?.fieldLabel}
        </label>
        <select className="field" id="story-memory" value={memory} onChange={(e) => setMemory(e.target.value)}>
          {options.map((o) => (
            <option key={o} value={o}>
              {o}
            </option>
          ))}
        </select>
        <button className="btn" type="button" onClick={run} disabled={busy}>
          {busy ? 'writing...' : storyGen?.buttonLabel}
        </button>
      </div>
      <div className="generator__output" aria-live="polite">
        {output || storyGen?.placeholder}
      </div>
    </article>
  );
}

function Reasons({ reasons }) {
  const [items, setItems] = useState(reasons?.seed || []);
  const [busy, setBusy] = useState(false);
  const listRef = useRef(null);

  useEffect(() => {
    if (Array.isArray(reasons?.seed)) setItems(reasons.seed);
  }, [reasons]);

  const run = useCallback(async () => {
    if (busy) return;
    setBusy(true);
    try {
      const res = await api.generateReason();
      setItems((prev) => [...prev, res.text]);
    } catch (e) {
      setItems((prev) => [...prev, e.message]);
    } finally {
      setBusy(false);
    }
  }, [busy]);

  useEffect(() => {
    if (listRef.current) listRef.current.scrollTop = listRef.current.scrollHeight;
  }, [items]);

  return (
    <article className="card glass" aria-label="Infinite reasons">
      <h3 className="card__title">{reasons?.title}</h3>
      <p className="card__desc">{reasons?.desc}</p>
      <div className="reasons__button-wrap">
        <button className="btn" type="button" onClick={run} disabled={busy}>
          {busy ? 'thinking of one...' : reasons?.buttonLabel}
        </button>
      </div>
      <div className="reasons__list" ref={listRef} aria-label="Reasons">
        {items.map((text, i) => (
          <div className="reason-line" key={i}>
            <span className="reason-line__num">{String(i + 1).padStart(2, '0')}</span>
            <span>{text}</span>
          </div>
        ))}
      </div>
    </article>
  );
}

function Chat({ chat }) {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const threadRef = useRef(null);

  useEffect(() => {
    if (Array.isArray(chat?.seed)) setMessages(chat.seed);
  }, [chat]);

  useEffect(() => {
    if (threadRef.current) threadRef.current.scrollTop = threadRef.current.scrollHeight;
  }, [messages]);

  const send = useCallback(async () => {
    const text = input.trim();
    if (!text || busy) return;
    const history = [
      ...messages.map((m) => ({ role: m.from === 'you' ? 'user' : 'assistant', content: m.text })),
      { role: 'user', content: text }
    ];
    setMessages((prev) => [...prev, { from: 'mehuu', text }]);
    setInput('');
    setBusy(true);
    try {
      const res = await api.chat(history);
      setMessages((prev) => [...prev, { from: 'you', text: res.text }]);
    } catch (e) {
      setMessages((prev) => [...prev, { from: 'you', text: e.message }]);
    } finally {
      setBusy(false);
    }
  }, [input, busy, messages]);

  return (
    <article className="card glass" aria-label="Ask anything">
      <h3 className="card__title">{chat?.title}</h3>
      <p className="card__desc">{chat?.desc}</p>
      <div className="chat">
        <div className="chat__thread" ref={threadRef} aria-label="Messages">
          {messages.map((msg, i) => (
            <div className={`chat__bubble chat__bubble--${msg.from}`} key={i}>
              <b>{msg.from}</b>
              <span>{msg.text}</span>
            </div>
          ))}
          {busy && (
            <div className="chat__bubble chat__bubble--you chat__bubble--typing">
              <b>you</b>
              <span>typing...</span>
            </div>
          )}
        </div>
        <div className="chat__input">
          <input
            className="field"
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && send()}
            placeholder={chat?.placeholder}
            aria-label="Message"
          />
          <button className="btn" type="button" onClick={send} disabled={busy}>
            SEND
          </button>
        </div>
        <p className="chat__status">{chat?.status}</p>
      </div>
    </article>
  );
}

export default function Magic({ magic, storyGen, reasons, chat, aiReady }) {
  return (
    <section id="magic" className="section" aria-label="Little things">
      <p className="eyebrow">
        <Reveal>{magic?.eyebrow}</Reveal>
      </p>
      <Reveal delay={90}>
        <h2 className="script-title">{magic?.title}</h2>
      </Reveal>

      <div className="card-grid">
        <Reveal>
          <StoryGenerator storyGen={storyGen} />
        </Reveal>
        <Reveal delay={120}>
          <Reasons reasons={reasons} />
        </Reveal>
        <Reveal delay={240}>
          <Chat chat={chat} />
        </Reveal>
      </div>
    </section>
  );
}
