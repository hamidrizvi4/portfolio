'use client';

/**
 * AskOrb.tsx
 *
 * The AI version of Hamid, docked in the bottom-right corner of every page.
 * Closed, it is just the orb. Clicking it opens a panel in the same corner:
 * the orb grows and moves to the top, above the suggested-question chips (or
 * the conversation) and the input, with optional voice. X or Escape closes it.
 * It lives in the root layout, so a conversation survives both closing the
 * panel and moving between pages.
 *
 * Answers stream from /api/chat as plain text. If the request fails before
 * any text arrives, a clicked chip streams its pre-written answer from the
 * knowledge file instead (so the demo never looks broken); a typed question
 * gets the friendly error line with the email link.
 *
 * Orb state is derived, not stored: error > thinking > speaking > listening
 * (typing or voice) > idle. A dev panel (development, or any URL with
 * ?orb-dev) can force each state for review.
 *
 * The orb is one element throughout; its three sizes (docked, open, and
 * smaller once there are messages) are joined by a FLIP layout animation,
 * transforms only. The open panel has a fixed height, so a streaming answer
 * scrolls inside it instead of moving the orb.
 */

import { useEffect, useRef, useState } from 'react';
import { motion, useMotionValueEvent } from 'framer-motion';
import { ArrowUp, Mic, X } from 'lucide-react';
import Orb, { type OrbState } from './Orb';
import { heroLight } from '@/lib/hero-state';
import { profile } from '@/lib/personal-data';

interface Prompt {
  question: string;
  fallback: string;
}

/** Why a reply failed, so the error card says what actually happened. */
type FailReason = 'rate_limited' | 'unavailable' | 'network';

interface Message {
  id: number;
  role: 'user' | 'model';
  text: string;
  kind?: 'error';
  reason?: FailReason;
}

class ChatError extends Error {
  constructor(readonly reason: FailReason) {
    super(reason);
  }
}

const FAIL_COPY: Record<FailReason, string> = {
  rate_limited: 'This chat allows a few questions a minute, and that limit is reached. Try again in a minute, or',
  unavailable: "The AI version of me isn't available right now. The case studies cover the same ground, or you can",
  network: "That question didn't reach the server. Check your connection and try again, or",
};

type Phase = 'idle' | 'thinking' | 'speaking' | 'error';

const VISIBLE_EXCHANGES = 3;
const MAX_CHARS = 600;
// Matches the server's limit; older turns drop off the front.
const MAX_HISTORY = 12;
const ERROR_RECOVERY_MS = 1200;

const delay = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** Streams text out two words at a time with human-ish jitter. */
async function* streamText(text: string, signal: AbortSignal) {
  const words = text.match(/\S+\s*/g) ?? [];
  for (let i = 0; i < words.length; i += 2) {
    if (signal.aborted) return;
    await delay(35 + Math.random() * 70);
    yield words.slice(i, i + 2).join('');
  }
}

/** Streams the reply from /api/chat. Throws on any non-200 or an empty reply. */
async function* fetchAnswer(history: Pick<Message, 'role' | 'text'>[], fail: boolean, signal: AbortSignal) {
  if (fail) throw new ChatError('unavailable');
  let res: Response;
  try {
    res = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ messages: history }),
      signal,
    });
  } catch (err) {
    if (signal.aborted) throw err;
    throw new ChatError('network');
  }
  if (res.status === 429) throw new ChatError('rate_limited');
  if (!res.ok || !res.body) throw new ChatError('unavailable');

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let received = false;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    const text = decoder.decode(value, { stream: true });
    if (text) {
      received = true;
      yield text;
    }
  }
  if (!received) throw new ChatError('unavailable');
}

// Minimal Web Speech API types (not in TypeScript's DOM lib).
interface SpeechResultList {
  length: number;
  [index: number]: { 0: { transcript: string } };
}
interface SpeechRec {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  start(): void;
  stop(): void;
  onresult: ((e: { results: SpeechResultList }) => void) | null;
  onend: (() => void) | null;
  onerror: (() => void) | null;
}
type SpeechRecCtor = new () => SpeechRec;
const speechCtor = (): SpeechRecCtor | undefined => {
  const w = window as unknown as { SpeechRecognition?: SpeechRecCtor; webkitSpeechRecognition?: SpeechRecCtor };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition;
};

const ORB_STATES: OrbState[] = ['idle', 'listening', 'thinking', 'speaking', 'error'];
const EASE_OUT = [0.16, 1, 0.3, 1] as const;

export default function AskOrb({ prompts }: { prompts: Prompt[] }) {
  const [open, setOpen] = useState(false);
  const [overHero, setOverHero] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [phase, setPhase] = useState<Phase>('idle');
  const [input, setInput] = useState('');
  const [focused, setFocused] = useState(false);
  const [amplitude, setAmplitude] = useState(0);
  const [showOlder, setShowOlder] = useState(false);
  const [micSupported, setMicSupported] = useState(false);
  const [voiceOn, setVoiceOn] = useState(false);
  const [devEnabled, setDevEnabled] = useState(false);
  const [forced, setForced] = useState<OrbState | null>(null);
  const [devAmp, setDevAmp] = useState(0.6);
  const [failNext, setFailNext] = useState(false);

  const idRef = useRef(0);
  const busyRef = useRef(false);
  const abortRef = useRef<AbortController | null>(null);
  const rateRef = useRef({ last: 0, cps: 0 });
  const voiceRef = useRef<SpeechRec | null>(null);
  const failNextRef = useRef(false);
  const cardRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const launcherRef = useRef<HTMLButtonElement>(null);
  const sendRef = useRef<(text: string, prompt?: Prompt) => void>(() => {});

  useMotionValueEvent(heroLight, 'change', (light) => setOverHero(!!light));

  const openPanel = () => {
    setOpen(true);
    // Not on touch: the keyboard would cover the suggested questions.
    if (window.matchMedia('(pointer: fine)').matches) requestAnimationFrame(() => inputRef.current?.focus());
  };
  const closePanel = () => {
    voiceRef.current?.stop();
    setFocused(false);
    setOpen(false);
    requestAnimationFrame(() => launcherRef.current?.focus());
  };

  useEffect(() => {
    setMicSupported(!!speechCtor());
    setDevEnabled(process.env.NODE_ENV === 'development' || new URLSearchParams(window.location.search).has('orb-dev'));
    return () => {
      abortRef.current?.abort();
      voiceRef.current?.stop();
    };
  }, []);

  useEffect(() => {
    failNextRef.current = failNext;
  }, [failNext]);

  // Keep the newest text in view while it streams.
  useEffect(() => {
    const card = cardRef.current;
    if (card) card.scrollTop = card.scrollHeight;
  }, [messages, open]);

  const nextId = () => ++idRef.current;

  /** Amplitude from token arrival rate: smoothed characters per second, normalized. */
  const trackRate = (chars: number) => {
    const r = rateRef.current;
    const now = performance.now();
    const dt = Math.max(now - r.last, 16) / 1000;
    r.last = now;
    r.cps = r.cps * 0.6 + (chars / dt) * 0.4;
    setAmplitude(Math.min(r.cps / 140, 1));
  };

  const send = async (text: string, prompt?: Prompt) => {
    const question = text.trim().slice(0, MAX_CHARS);
    if (!question || busyRef.current) return;
    busyRef.current = true;
    const ctrl = new AbortController();
    abortRef.current = ctrl;
    const fail = failNextRef.current;
    if (fail) setFailNext(false);

    // History for the model: real turns only (no error cards), starting on a user turn.
    const history = [...messages, { id: 0, role: 'user' as const, text: question }]
      .filter((m) => !m.kind && m.text.trim())
      .map(({ role, text }) => ({ role, text }))
      .slice(-MAX_HISTORY);
    while (history.length && history[0].role !== 'user') history.shift();

    setInput('');
    setShowOlder(false);
    setMessages((m) => [...m, { id: nextId(), role: 'user', text: question }]);
    setPhase('thinking');
    rateRef.current = { last: performance.now(), cps: 0 };

    let modelId: number | null = null;
    const onChunk = (chunk: string) => {
      if (modelId === null) {
        const id = nextId();
        modelId = id;
        setPhase('speaking');
        setMessages((m) => [...m, { id, role: 'model', text: chunk }]);
      } else {
        const id = modelId;
        setMessages((m) => m.map((msg) => (msg.id === id ? { ...msg, text: msg.text + chunk } : msg)));
      }
      trackRate(chunk.length);
    };

    try {
      for await (const chunk of fetchAnswer(history, fail, ctrl.signal)) onChunk(chunk);
    } catch (err) {
      if (!ctrl.signal.aborted) {
        const reason: FailReason = err instanceof ChatError ? err.reason : 'unavailable';
        if (prompt && modelId === null) {
          // A chip's pre-written answer, so the demo never looks broken.
          for await (const chunk of streamText(prompt.fallback, ctrl.signal)) onChunk(chunk);
        } else {
          setPhase('error');
          setMessages((m) => [...m, { id: nextId(), role: 'model', text: '', kind: 'error', reason }]);
          await delay(ERROR_RECOVERY_MS);
        }
      }
    } finally {
      busyRef.current = false;
      setPhase('idle');
      setAmplitude(0);
    }
  };
  sendRef.current = send;

  const toggleVoice = () => {
    if (voiceRef.current) {
      voiceRef.current.stop();
      return;
    }
    const Ctor = speechCtor();
    if (!Ctor) return;
    const rec = new Ctor();
    rec.lang = 'en-US';
    rec.interimResults = true;
    rec.continuous = false;
    let transcript = '';
    rec.onresult = (e) => {
      transcript = Array.from({ length: e.results.length }, (_, i) => e.results[i][0].transcript).join('');
      setInput(transcript);
    };
    rec.onerror = () => {};
    rec.onend = () => {
      voiceRef.current = null;
      setVoiceOn(false);
      if (transcript.trim()) sendRef.current(transcript);
    };
    voiceRef.current = rec;
    setVoiceOn(true);
    rec.start();
  };

  const busy = phase !== 'idle';
  const liveState: OrbState =
    phase === 'error'
      ? 'error'
      : phase === 'thinking'
        ? 'thinking'
        : phase === 'speaking'
          ? 'speaking'
          : voiceOn || (focused && input.trim())
            ? 'listening'
            : 'idle';
  const orbState = forced ?? liveState;
  const orbAmplitude = forced === 'speaking' ? devAmp : amplitude;

  // Group into exchanges (a question plus its answer); older ones collapse.
  const exchanges: Message[][] = [];
  for (const m of messages) {
    if (m.role === 'user' || exchanges.length === 0) exchanges.push([m]);
    else exchanges[exchanges.length - 1].push(m);
  }
  const hiddenCount = showOlder ? 0 : Math.max(exchanges.length - VISIBLE_EXCHANGES, 0);
  const lastMessage = messages[messages.length - 1];

  const status =
    phase === 'thinking' ? 'Thinking' : phase === 'error' ? 'Something went wrong' : voiceOn ? 'Listening' : '';
  const conversing = messages.length > 0;

  return (
    // layoutRoot: this box is fixed, so the orb's layout animation must ignore page scroll.
    <motion.aside
      layoutRoot
      id="ask-orb"
      aria-label="Ask the AI version of Hamid"
      onKeyDown={(e) => {
        if (e.key === 'Escape' && open) closePanel();
      }}
      className={`fixed z-30 ${
        open
          ? 'bottom-3 right-3 flex h-[min(37rem,calc(100svh-var(--header-h)-1rem))] w-[min(25rem,calc(100vw-1.5rem))] flex-col md:bottom-6 md:right-6'
          : 'bottom-9 right-5 md:right-[max(var(--gutter),2rem)]'
      }`}
    >
      {open && (
        <div
          aria-hidden="true"
          className="ask-panel absolute inset-0 rounded-[1.75rem] border border-rule bg-ink-2 shadow-[0_24px_80px_-12px_rgb(10_9_8/0.55)]"
        />
      )}

      <motion.div
        layout
        transition={{ duration: 0.5, ease: EASE_OUT }}
        className={`relative shrink-0 ${
          open
            ? conversing
              ? 'mx-auto mt-5 w-20'
              : 'mx-auto mt-9 w-[min(11rem,24svh)]'
            : 'group w-[3.75rem] md:w-[4.75rem]'
        }`}
      >
        <div
          className={
            open
              ? ''
              : 'transition-transform duration-fast ease-out group-active:scale-95 [@media(hover:hover)]:group-hover:scale-105'
          }
        >
          <Orb state={orbState} amplitude={orbAmplitude} className="w-full" />
        </div>
        {!open && (
          <button
            ref={launcherRef}
            type="button"
            onClick={openPanel}
            aria-expanded={false}
            className="absolute -inset-1 rounded-full focus-visible:rounded-full"
          >
            {/* Always shown over the hero; elsewhere on hover or focus, so it never sits on content. */}
            <span
              className={`pointer-events-none absolute left-1/2 top-full mt-0.5 -translate-x-1/2 whitespace-nowrap rounded-full bg-white/90 px-2 py-0.5 text-[0.75rem] leading-tight text-ink transition-opacity duration-fast group-focus-within:opacity-100 [@media(hover:hover)]:group-hover:opacity-100 ${
                overHero ? '' : 'opacity-0'
              }`}
            >
              ask me anything
            </span>
          </button>
        )}
      </motion.div>
      <p className="sr-only" role="status">
        {status}
      </p>

      {open && (
        <div className="ask-body relative flex min-h-0 flex-1 flex-col px-4 pb-4">
          {conversing ? (
            <div
              ref={cardRef}
              data-lenis-prevent
              tabIndex={0}
              role="log"
              aria-label="Conversation"
              aria-live="polite"
              aria-busy={phase === 'thinking' || phase === 'speaking'}
              className="mt-4 min-h-0 flex-1 overflow-y-auto overscroll-contain px-1"
            >
              {hiddenCount > 0 && (
                <button type="button" onClick={() => setShowOlder(true)} className="label mb-4 hover:!text-beige">
                  [ Show {hiddenCount} earlier {hiddenCount === 1 ? 'question' : 'questions'} ]
                </button>
              )}
              <ol className="flex flex-col gap-5">
                {exchanges.slice(hiddenCount).map((exchange) => (
                  <li key={exchange[0].id} className="flex flex-col gap-2">
                    {exchange.map((m) =>
                      m.role === 'user' ? (
                        <p key={m.id} className="text-sm italic text-camel">
                          {m.text}
                        </p>
                      ) : m.kind === 'error' ? (
                        <p key={m.id} className="leading-relaxed text-beige">
                          {FAIL_COPY[m.reason ?? 'unavailable']}{' '}
                          <a
                            href={`mailto:${profile.email}`}
                            className="underline decoration-burgundy-bright underline-offset-4"
                          >
                            email me
                          </a>
                          .
                        </p>
                      ) : (
                        <p key={m.id} className="whitespace-pre-line leading-relaxed text-beige">
                          {m.text}
                          {phase === 'speaking' && m === lastMessage && (
                            <span
                              aria-hidden="true"
                              className="ml-0.5 inline-block h-[1em] w-[2px] translate-y-[2px] animate-pulse bg-burgundy-bright"
                            />
                          )}
                        </p>
                      ),
                    )}
                  </li>
                ))}
              </ol>
              {phase === 'thinking' && (
                <p className="label mt-4" aria-hidden="true">
                  [ Thinking ]
                </p>
              )}
            </div>
          ) : (
            <div className="flex-1" />
          )}

          {/* Wrapped to start with; one scrolling row once there is a conversation to make room for. */}
          <div
            data-lenis-prevent
            className={`mt-3 flex gap-2 pb-1 ${
              conversing ? '-mx-4 overflow-x-auto px-4 [scrollbar-width:none]' : 'flex-wrap justify-center'
            }`}
          >
            {prompts.map((p) => (
              <button
                key={p.question}
                type="button"
                disabled={busy}
                onClick={() => send(p.question, p)}
                className="shrink-0 rounded-full border border-rule px-3.5 py-1.5 text-sm text-camel transition-colors duration-fast hover:border-camel hover:text-beige disabled:opacity-50"
              >
                {p.question}
              </button>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              send(input);
            }}
            className="mt-3 flex items-center gap-1.5 rounded-full border border-rule bg-ink/60 py-1.5 pl-5 pr-1.5 transition-colors duration-fast focus-within:border-camel"
          >
            <label htmlFor="ask-orb-input" className="sr-only">
              Ask the AI version of Hamid a question
            </label>
            <input
              ref={inputRef}
              id="ask-orb-input"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onFocus={() => setFocused(true)}
              onBlur={() => setFocused(false)}
              maxLength={MAX_CHARS}
              autoComplete="off"
              placeholder="Ask me anything"
              className="min-w-0 flex-1 bg-transparent py-1.5 text-base text-beige placeholder:text-camel focus:outline-none"
            />
            {micSupported && (
              <button
                type="button"
                onClick={toggleVoice}
                disabled={busy}
                aria-pressed={voiceOn}
                aria-label={voiceOn ? 'Stop voice input' : 'Ask by voice'}
                className="grid h-10 w-10 shrink-0 place-items-center rounded-full text-camel transition-colors duration-fast hover:text-beige disabled:opacity-40 aria-pressed:bg-burgundy aria-pressed:text-beige"
              >
                <Mic size={18} aria-hidden="true" />
              </button>
            )}
            <button
              type="submit"
              disabled={!input.trim() || busy}
              aria-label="Send question"
              className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-beige text-ink transition-opacity duration-fast disabled:opacity-40"
            >
              <ArrowUp size={18} aria-hidden="true" />
            </button>
          </form>

          <p className="label mt-3 text-center !text-[0.68rem] normal-case tracking-[0.02em]">
            AI version of Hamid · answers only from my résumé and case studies · can be wrong
          </p>
        </div>
      )}

      {open && (
        <button
          type="button"
          onClick={closePanel}
          aria-label="Close chat"
          className="ask-body absolute right-3 top-3 grid h-10 w-10 place-items-center rounded-full text-camel transition-colors duration-fast hover:text-beige"
        >
          <X size={18} aria-hidden="true" />
        </button>
      )}

      {devEnabled && (
        <div className="fixed bottom-4 left-4 z-[70] w-64 rounded-xl border border-rule bg-ink-2 p-3 font-mono text-xs text-camel">
          <p className="mb-2 uppercase tracking-[0.12em]">[ Orb dev ]</p>
          <div className="flex flex-wrap gap-1">
            {[null, ...ORB_STATES].map((s) => (
              <button
                key={s ?? 'auto'}
                type="button"
                aria-pressed={forced === s}
                onClick={() => setForced(s)}
                className="rounded border border-rule px-2 py-1 hover:text-beige aria-pressed:border-camel aria-pressed:text-beige"
              >
                {s ?? 'auto'}
              </button>
            ))}
          </div>
          <label className="mt-3 flex items-center gap-2">
            amp
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={devAmp}
              onChange={(e) => setDevAmp(Number(e.target.value))}
              className="flex-1 accent-[var(--burgundy-bright)]"
            />
          </label>
          <label className="mt-2 flex items-center gap-2">
            <input type="checkbox" checked={failNext} onChange={(e) => setFailNext(e.target.checked)} />
            fail next request
          </label>
        </div>
      )}
    </motion.aside>
  );
}
