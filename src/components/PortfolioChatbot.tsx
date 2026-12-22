import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
} from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  AlertCircle,
  ArrowUpRight,
  Check,
  Copy,
  MessageSquareText,
  RotateCcw,
  Send,
  Sparkles,
  Square,
  X,
} from 'lucide-react';
import { usePreferences } from '../context/PreferencesContext';
import type { Language } from '../types/portfolio';

interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  isError?: boolean;
}

interface QuickAction {
  id: string;
  label: string;
  targetSection?: string;
  openPricing?: boolean;
}

const CHAT_COPY: Record<
  Language,
  {
    launcherLabel: string;
    launcherAria: string;
    closeAria: string;
    resetAria: string;
    title: string;
    subtitle: string;
    welcome: string;
    placeholder: string;
    sendAria: string;
    stopAria: string;
    thinking: string;
    copyAria: string;
    copiedLabel: string;
    quickPromptsTitle: string;
    quickPrompts: string[];
    jumpLabel: string;
    jumpProjects: string;
    jumpPricing: string;
    jumpSkills: string;
    jumpContact: string;
    genericError: string;
  }
> = {
  en: {
    launcherLabel: 'Ask AI Guide',
    launcherAria: "Open Samia's AI Portfolio Assistant",
    closeAria: 'Close chat assistant',
    resetAria: 'Start new conversation',
    title: "Samia's AI Guide",
    subtitle: 'Projects · Services · Pricing · Contact',
    welcome:
      "Hello! I'm Samia Hassan's AI guide. Ask me anything about her Data Analysis & Machine Learning projects, Aviation Information Systems background, ITI/NTI trainings, pricing packages, or how to collaborate.",
    placeholder: 'Ask about projects, skills, pricing...',
    sendAria: 'Send message',
    stopAria: 'Stop generating',
    thinking: 'Thinking...',
    copyAria: 'Copy response',
    copiedLabel: 'Copied',
    quickPromptsTitle: 'Try asking:',
    quickPrompts: [
      'What projects has Samia built?',
      'What are her service packages & pricing?',
      'Tell me about her ITI & NTI training',
      'How can I contact or hire Samia?',
    ],
    jumpLabel: 'Quick Jump',
    jumpProjects: 'Projects',
    jumpPricing: 'Pricing',
    jumpSkills: 'Skills',
    jumpContact: 'Contact',
    genericError: 'Unable to get a response right now. Please try again.',
  },
  ar: {
    launcherLabel: 'اسأل المساعد الذكي',
    launcherAria: 'فتح المساعد الذكي لبورتفوليو سامية',
    closeAria: 'إغلاق المساعد الذكي',
    resetAria: 'بدء محادثة جديدة',
    title: 'مساعد سامية الذكي',
    subtitle: 'المشاريع · الخدمات · الأسعار · التواصل',
    welcome:
      'أهلًا بك! أنا المساعد الذكي الخاص ببورتفوليو سامية حسن. تقدر تسألني عن أي حاجة: مشاريع تحليل البيانات وتعلم الآلة، دراسة نظم معلومات الطيران، تدريبات ITI و NTI، باقات الأسعار، أو طرق التواصل والشغل معاها.',
    placeholder: 'اسأل عن المشاريع، المهارات، الأسعار...',
    sendAria: 'إرسال الرسالة',
    stopAria: 'إيقاف الرد',
    thinking: 'جاري التفكير...',
    copyAria: 'نسخ الرد',
    copiedLabel: 'تم النسخ',
    quickPromptsTitle: 'جرّب تسأل عن:',
    quickPrompts: [
      'إيه أبرز مشاريع سامية؟',
      'إيه الخدمات وباقات الأسعار المتاحة؟',
      'احكيلي عن تدريبات ITI و NTI والشهادات',
      'إزاي أتواصل مع سامية لمشروع أو شغل؟',
    ],
    jumpLabel: 'انتقال سريع',
    jumpProjects: 'المشاريع',
    jumpPricing: 'الأسعار',
    jumpSkills: 'المهارات',
    jumpContact: 'التواصل',
    genericError: 'تعذر الحصول على رد حاليًا. حاول مرة أخرى بعد لحظة.',
  },
};

function detectContextualActions(messages: ChatMessage[], lang: Language): QuickAction[] {
  const copy = CHAT_COPY[lang];
  const lastModel = [...messages].reverse().find((m) => m.role === 'model' && !m.isError);
  if (!lastModel || messages.length <= 1) return [];

  const text = lastModel.text.toLowerCase();
  const actions: QuickAction[] = [];

  if (
    text.includes('project') ||
    text.includes('aircraft') ||
    text.includes('adult census') ||
    text.includes('home credit') ||
    text.includes('smartdoc') ||
    text.includes('مشروع') ||
    text.includes('مشاريع') ||
    text.includes('طيران')
  ) {
    actions.push({ id: 'jump-projects', label: copy.jumpProjects, targetSection: 'projects' });
  }

  if (
    text.includes('$15') ||
    text.includes('$40') ||
    text.includes('$60') ||
    text.includes('pricing') ||
    text.includes('package') ||
    text.includes('سعر') ||
    text.includes('أسعار') ||
    text.includes('باقة') ||
    text.includes('باقات')
  ) {
    actions.push({ id: 'jump-pricing', label: copy.jumpPricing, openPricing: true });
  }

  if (
    text.includes('python') ||
    text.includes('scikit') ||
    text.includes('iti') ||
    text.includes('nti') ||
    text.includes('skill') ||
    text.includes('مهارات') ||
    text.includes('أدوات')
  ) {
    actions.push({ id: 'jump-skills', label: copy.jumpSkills, targetSection: 'skills' });
  }

  if (
    text.includes('email') ||
    text.includes('whatsapp') ||
    text.includes('contact') ||
    text.includes('mostaql') ||
    text.includes('khamsat') ||
    text.includes('تواصل') ||
    text.includes('واتساب') ||
    text.includes('مستقل')
  ) {
    actions.push({ id: 'jump-contact', label: copy.jumpContact, targetSection: 'contact' });
  }

  return actions.slice(0, 3);
}

function renderFormattedText(text: string) {
  const lines = text.split('\n');
  return lines.map((line, idx) => {
    const trimmed = line.trim();
    const isBullet = trimmed.startsWith('- ') || trimmed.startsWith('• ') || trimmed.startsWith('* ');
    const cleanLine = isBullet ? trimmed.slice(2).trim() : line;

    // Render **bold** spans safely without raw HTML injection
    const segments = cleanLine.split(/(\*\*[^*]+\*\*)/g);
    const renderedSegments = segments.map((seg, sIdx) => {
      if (seg.startsWith('**') && seg.endsWith('**') && seg.length > 4) {
        return (
          <strong key={sIdx} className="font-semibold text-[var(--text-primary)]">
            {seg.slice(2, -2)}
          </strong>
        );
      }
      return <span key={sIdx}>{seg}</span>;
    });

    if (trimmed === '') {
      return <div key={idx} className="h-2" />;
    }

    if (isBullet) {
      return (
        <div key={idx} className="flex items-start gap-2 ps-1">
          <span
            aria-hidden="true"
            className="mt-2 h-1.5 w-1.5 shrink-0 rotate-45 bg-[var(--accent-secondary)]"
          />
          <span className="leading-relaxed">{renderedSegments}</span>
        </div>
      );
    }

    return (
      <p key={idx} className="leading-relaxed">
        {renderedSegments}
      </p>
    );
  });
}

export function PortfolioChatbot({
  onOpenPricing,
}: {
  onOpenPricing: () => void;
}) {
  const { lang, isRtl, theme } = usePreferences();
  const isDark = theme === 'dark';
  const reduced = useReducedMotion();
  const copy = CHAT_COPY[lang];

  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [isStreaming, setIsStreaming] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>(() => [
    { id: 'welcome', role: 'model', text: CHAT_COPY[lang].welcome },
  ]);

  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const abortRef = useRef<AbortController | null>(null);

  // Keep welcome message synced if user toggles language before sending any messages
  useEffect(() => {
    setMessages((prev) => {
      if (prev.length === 1 && prev[0].id === 'welcome') {
        return [{ id: 'welcome', role: 'model', text: CHAT_COPY[lang].welcome }];
      }
      return prev;
    });
  }, [lang]);

  // Smooth auto-scroll when messages grow
  useEffect(() => {
    if (!isOpen) return;
    const el = scrollContainerRef.current;
    if (el) {
      el.scrollTop = el.scrollHeight;
    }
  }, [messages, isOpen]);

  // Focus textarea when opening
  useEffect(() => {
    if (isOpen) {
      const timer = window.setTimeout(() => inputRef.current?.focus(), 140);
      return () => window.clearTimeout(timer);
    }
  }, [isOpen]);

  // Escape closes drawer
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: globalThis.KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen]);

  // Cleanup active request on unmount
  useEffect(() => {
    return () => {
      abortRef.current?.abort();
    };
  }, []);

  const stopStreaming = useCallback(() => {
    abortRef.current?.abort();
    abortRef.current = null;
    setIsStreaming(false);
  }, []);

  const resetChat = useCallback(() => {
    stopStreaming();
    setMessages([{ id: 'welcome', role: 'model', text: CHAT_COPY[lang].welcome }]);
    setInput('');
  }, [lang, stopStreaming]);

  const sendMessage = useCallback(
    async (rawText: string) => {
      const text = rawText.trim();
      if (!text || isStreaming) return;

      const userMsgId = `u-${Date.now()}`;
      const modelMsgId = `m-${Date.now() + 1}`;

      const historyPayload = messages
        .filter((m) => m.id !== 'welcome' && !m.isError && m.text.trim().length > 0)
        .slice(-14)
        .map((m) => ({ role: m.role, text: m.text }));

      setInput('');
      setIsStreaming(true);
      setMessages((prev) => [
        ...prev,
        { id: userMsgId, role: 'user', text },
        { id: modelMsgId, role: 'model', text: '' },
      ]);

      const controller = new AbortController();
      abortRef.current = controller;

      try {
        const response = await fetch('/api/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ message: text, history: historyPayload, lang }),
          signal: controller.signal,
        });

        const contentType = response.headers.get('content-type') || '';

        if (!response.ok || !contentType.includes('text/event-stream')) {
          let errorText = copy.genericError;
          try {
            const errJson = (await response.json()) as { error?: string };
            if (errJson.error) errorText = errJson.error;
          } catch {
            // fallback generic error
          }
          setMessages((prev) =>
            prev.map((m) => (m.id === modelMsgId ? { ...m, text: errorText, isError: true } : m))
          );
          return;
        }

        const reader = response.body?.getReader();
        if (!reader) {
          throw new Error('Missing response stream');
        }

        const decoder = new TextDecoder();
        let buffer = '';
        let accumulated = '';

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          buffer += decoder.decode(value, { stream: true });
          const events = buffer.split('\n\n');
          buffer = events.pop() ?? '';

          for (const eventBlock of events) {
            const dataLines = eventBlock
              .split('\n')
              .filter((line) => line.startsWith('data:'))
              .map((line) => line.slice(5).trim());

            for (const payloadStr of dataLines) {
              if (!payloadStr) continue;
              try {
                const payload = JSON.parse(payloadStr) as {
                  chunk?: string;
                  done?: boolean;
                  error?: string;
                };
                if (payload.error) {
                  setMessages((prev) =>
                    prev.map((m) =>
                      m.id === modelMsgId
                        ? { ...m, text: payload.error || copy.genericError, isError: true }
                        : m
                    )
                  );
                  return;
                }
                if (payload.chunk) {
                  accumulated += payload.chunk;
                  setMessages((prev) =>
                    prev.map((m) => (m.id === modelMsgId ? { ...m, text: accumulated } : m))
                  );
                }
              } catch {
                // ignore malformed SSE fragment
              }
            }
          }
        }

        if (!accumulated.trim()) {
          setMessages((prev) =>
            prev.map((m) =>
              m.id === modelMsgId ? { ...m, text: copy.genericError, isError: true } : m
            )
          );
        }
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') {
          setMessages((prev) =>
            prev.filter((m) => !(m.id === modelMsgId && m.text.trim().length === 0))
          );
          return;
        }
        setMessages((prev) =>
          prev.map((m) =>
            m.id === modelMsgId ? { ...m, text: copy.genericError, isError: true } : m
          )
        );
      } finally {
        abortRef.current = null;
        setIsStreaming(false);
      }
    },
    [copy.genericError, isStreaming, lang, messages]
  );

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    void sendMessage(input);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      void sendMessage(input);
    }
  };

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 1800);
    } catch {
      // ignore clipboard restrictions
    }
  };

  const handleQuickAction = (action: QuickAction) => {
    if (action.openPricing) {
      setIsOpen(false);
      onOpenPricing();
      return;
    }
    if (action.targetSection) {
      setIsOpen(false);
      const target = document.getElementById(action.targetSection);
      if (target) {
        target.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
        window.history.replaceState(null, '', `#${action.targetSection}`);
      }
    }
  };

  const contextualActions = useMemo(
    () => (isStreaming ? [] : detectContextualActions(messages, lang)),
    [isStreaming, lang, messages]
  );

  const showStarterPrompts = messages.length === 1 && !isStreaming;

  return (
    <div dir={isRtl ? 'rtl' : 'ltr'} className="pointer-events-none fixed bottom-4 end-4 z-50 sm:bottom-6 sm:end-6">
      {/* Crystal Rose Chat Panel */}
      <AnimatePresence>
        {isOpen && (
          <motion.section
            role="dialog"
            aria-label={copy.title}
            initial={reduced ? { opacity: 1 } : { opacity: 0, y: 18, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduced ? { opacity: 0 } : { opacity: 0, y: 14, scale: 0.95 }}
            transition={{ duration: 0.26, ease: [0.16, 1, 0.3, 1] }}
            className={`pointer-events-auto mb-3 flex h-[min(74vh,550px)] w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-2xl backdrop-blur-2xl sm:w-[400px] ${
              isDark
                ? 'bg-[#17151B]/94 text-[#F5EEF0] shadow-[0_28px_72px_-16px_rgba(0,0,0,0.9),0_0_40px_-14px_rgba(216,170,184,0.28)] ring-1 ring-[#F5D7E3]/22'
                : 'bg-white/95 text-[#1A151B] shadow-[0_26px_64px_-16px_rgba(165,31,89,0.24)] ring-1 ring-[#A51F59]/18'
            }`}
          >
            {/* Top specular rose-chrome edge line */}
            <div
              aria-hidden="true"
              className={`h-[1.5px] w-full shrink-0 bg-gradient-to-r from-transparent to-transparent ${
                isDark ? 'via-[#F5D7E3]/70' : 'via-[#D63384]/65'
              }`}
            />

            {/* Header */}
            <header
              className={`flex shrink-0 items-center justify-between gap-2 border-b px-4 py-3 ${
                isDark ? 'border-white/[0.08] bg-white/[0.02]' : 'border-[#A51F59]/10 bg-[#FAF5F8]/70'
              }`}
            >
              <div className="flex min-w-0 items-center gap-2.5">
                <span
                  aria-hidden="true"
                  className={`relative flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ring-1 ${
                    isDark
                      ? 'bg-gradient-to-br from-[#F5D7E3]/18 to-[#A96F82]/18 text-[#F5D7E3] ring-[#F5D7E3]/30'
                      : 'bg-gradient-to-br from-[#D63384]/12 to-[#A51F59]/12 text-[#A51F59] ring-[#A51F59]/25'
                  }`}
                >
                  <Sparkles className="h-4 w-4" />
                  <span className="crystal-spark-dot absolute -end-0.5 -top-0.5 h-2 w-2" />
                </span>
                <div className="min-w-0">
                  <h2 className="truncate font-display text-sm font-semibold tracking-tight text-[var(--text-primary)]">
                    {copy.title}
                  </h2>
                  <p className="truncate text-[11px] font-medium text-[var(--text-subtle)]">
                    {copy.subtitle}
                  </p>
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-1">
                <button
                  type="button"
                  onClick={resetChat}
                  title={copy.resetAria}
                  aria-label={copy.resetAria}
                  className={`inline-flex h-8 w-8 items-center justify-center rounded-xl transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-secondary)] ${
                    isDark
                      ? 'text-[#D2C3C9] hover:bg-white/[0.08] hover:text-[#F5EEF0]'
                      : 'text-[#524852] hover:bg-[#A51F59]/10 hover:text-[#1A151B]'
                  }`}
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  title={copy.closeAria}
                  aria-label={copy.closeAria}
                  className={`inline-flex h-8 w-8 items-center justify-center rounded-xl transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-secondary)] ${
                    isDark
                      ? 'text-[#D2C3C9] hover:bg-white/[0.08] hover:text-[#F5EEF0]'
                      : 'text-[#524852] hover:bg-[#A51F59]/10 hover:text-[#1A151B]'
                  }`}
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </header>

            {/* Messages Scroll Area */}
            <div
              ref={scrollContainerRef}
              className="flex-1 space-y-3 overflow-y-auto px-4 py-3.5 text-[13px]"
            >
              {messages.map((msg) => {
                const isUser = msg.role === 'user';
                const isActiveStream =
                  isStreaming && msg.role === 'model' && msg.id === messages[messages.length - 1]?.id;

                return (
                  <motion.div
                    key={msg.id}
                    initial={reduced ? { opacity: 1 } : { opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.2 }}
                    className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
                  >
                    <div
                      className={`group relative max-w-[88%] rounded-2xl px-3.5 py-2.5 ${
                        isUser
                          ? isDark
                            ? 'rounded-ee-sm bg-gradient-to-br from-[#925B6D] to-[#7B3F56] text-[#FFF8FA] shadow-[0_10px_24px_-12px_rgba(169,111,130,0.65)]'
                            : 'rounded-ee-sm bg-gradient-to-br from-[#A51F59] to-[#8A1B4B] text-white shadow-[0_10px_24px_-12px_rgba(165,31,89,0.45)]'
                          : msg.isError
                            ? 'rounded-es-sm border border-rose-500/35 bg-rose-500/10 text-[var(--text-primary)]'
                            : isDark
                              ? 'rounded-es-sm border border-[#F5D7E3]/14 bg-white/[0.05] text-[#EDE3E7]'
                              : 'rounded-es-sm border border-[#A51F59]/12 bg-[#FAF4F7] text-[#2A2229]'
                      }`}
                    >
                      {msg.isError && (
                        <div className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-rose-400">
                          <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          <span>{lang === 'ar' ? 'تنبيه' : 'Notice'}</span>
                        </div>
                      )}

                      {msg.text ? (
                        <div className="space-y-1 break-words">
                          {renderFormattedText(msg.text)}
                          {isActiveStream && (
                            <span
                              aria-hidden="true"
                              className="ms-1 inline-block h-3 w-1.5 animate-pulse rounded-sm bg-[var(--accent-secondary)] align-middle"
                            />
                          )}
                        </div>
                      ) : (
                        <div className="flex items-center gap-2 py-0.5 text-xs text-[var(--text-muted)]">
                          <span className="crystal-spark-dot h-2 w-2 animate-pulse" />
                          <span>{copy.thinking}</span>
                        </div>
                      )}

                      {!isUser && !msg.isError && msg.text && !isActiveStream && msg.id !== 'welcome' && (
                        <div className="mt-2 flex items-center justify-end border-t border-[var(--border-subtle)]/60 pt-1.5">
                          <button
                            type="button"
                            onClick={() => handleCopy(msg.id, msg.text)}
                            aria-label={copy.copyAria}
                            className="inline-flex items-center gap-1 text-[10px] font-medium text-[var(--text-subtle)] transition-colors hover:text-[var(--accent-secondary)]"
                          >
                            {copiedId === msg.id ? (
                              <>
                                <Check className="h-3 w-3 text-emerald-400" aria-hidden="true" />
                                <span>{copy.copiedLabel}</span>
                              </>
                            ) : (
                              <>
                                <Copy className="h-3 w-3" aria-hidden="true" />
                                <span>{lang === 'ar' ? 'نسخ' : 'Copy'}</span>
                              </>
                            )}
                          </button>
                        </div>
                      )}
                    </div>
                  </motion.div>
                );
              })}

              {/* Starter Quick Prompts */}
              {showStarterPrompts && (
                <div className="space-y-1.5 pt-1">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-subtle)]">
                    {copy.quickPromptsTitle}
                  </p>
                  <div className="flex flex-col gap-1.5">
                    {copy.quickPrompts.map((promptText) => (
                      <button
                        key={promptText}
                        type="button"
                        onClick={() => void sendMessage(promptText)}
                        className={`flex items-center justify-between gap-2 rounded-xl border px-3 py-2 text-start text-xs font-medium transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-secondary)] ${
                          isDark
                            ? 'border-[#F5D7E3]/14 bg-white/[0.03] text-[#E6D7DD] hover:border-[#F5D7E3]/35 hover:bg-[#F5D7E3]/10'
                            : 'border-[#A51F59]/14 bg-[#FAF4F7] text-[#322830] hover:border-[#D63384]/40 hover:bg-[#D63384]/10'
                        }`}
                      >
                        <span>{promptText}</span>
                        <ArrowUpRight
                          className={`h-3.5 w-3.5 shrink-0 text-[var(--accent-secondary)] ${
                            isRtl ? '-scale-x-100' : ''
                          }`}
                          aria-hidden="true"
                        />
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Contextual Quick Jump Bar */}
              {contextualActions.length > 0 && (
                <div className="flex flex-wrap items-center gap-1.5 pt-1">
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-[var(--text-subtle)]">
                    {copy.jumpLabel}:
                  </span>
                  {contextualActions.map((act) => (
                    <button
                      key={act.id}
                      type="button"
                      onClick={() => handleQuickAction(act)}
                      className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-secondary)] ${
                        isDark
                          ? 'border-[#F5D7E3]/22 bg-[#F5D7E3]/10 text-[#F5D7E3] hover:bg-[#F5D7E3]/20'
                          : 'border-[#A51F59]/22 bg-[#D63384]/10 text-[#A51F59] hover:bg-[#D63384]/18'
                      }`}
                    >
                      <span>{act.label}</span>
                      <ArrowUpRight className={`h-3 w-3 ${isRtl ? '-scale-x-100' : ''}`} aria-hidden="true" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Composer Form */}
            <form
              onSubmit={handleSubmit}
              className={`shrink-0 border-t p-3 ${
                isDark ? 'border-white/[0.08] bg-white/[0.02]' : 'border-[#A51F59]/10 bg-[#FAF5F8]/60'
              }`}
            >
              <div
                className={`flex items-end gap-2 rounded-xl border p-1.5 transition-colors focus-within:border-[var(--accent-secondary)] ${
                  isDark
                    ? 'border-[#F5D7E3]/16 bg-[#110F14]/85'
                    : 'border-[#A51F59]/18 bg-white'
                }`}
              >
                <textarea
                  ref={inputRef}
                  rows={1}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder={copy.placeholder}
                  aria-label={copy.placeholder}
                  maxLength={2000}
                  className="max-h-24 min-h-[36px] flex-1 resize-none bg-transparent px-2 py-1.5 text-[13px] text-[var(--text-primary)] placeholder:text-[var(--text-subtle)] focus:outline-none"
                />

                {isStreaming ? (
                  <button
                    type="button"
                    onClick={stopStreaming}
                    aria-label={copy.stopAria}
                    title={copy.stopAria}
                    className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-rose-500/20 text-rose-400 transition-colors hover:bg-rose-500/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-400"
                  >
                    <Square className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                  </button>
                ) : (
                  <button
                    type="submit"
                    disabled={!input.trim()}
                    aria-label={copy.sendAria}
                    title={copy.sendAria}
                    className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-secondary)] disabled:cursor-not-allowed disabled:opacity-40 ${
                      isDark
                        ? 'bg-gradient-to-br from-[#925B6D] to-[#B4537A] text-[#FFF8FA] hover:brightness-110'
                        : 'bg-gradient-to-br from-[#A51F59] to-[#C2185B] text-white hover:brightness-110'
                    }`}
                  >
                    <Send className={`h-4 w-4 ${isRtl ? '-scale-x-100' : ''}`} aria-hidden="true" />
                  </button>
                )}
              </div>
            </form>
          </motion.section>
        )}
      </AnimatePresence>

      {/* Sculptural Crystal Prism Floating Launcher */}
      <div className="flex justify-end">
        <motion.button
          type="button"
          onClick={() => setIsOpen((prev) => !prev)}
          aria-expanded={isOpen}
          aria-label={isOpen ? copy.closeAria : copy.launcherAria}
          whileHover={reduced ? undefined : { y: -2, scale: 1.02 }}
          whileTap={reduced ? undefined : { scale: 0.96 }}
          className={`pointer-events-auto group relative inline-flex h-12 items-center gap-2.5 overflow-hidden rounded-2xl px-3.5 backdrop-blur-2xl transition-shadow focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-secondary)] ${
            isDark
              ? 'bg-[#17151B]/90 text-[#F5EEF0] shadow-[0_18px_40px_-10px_rgba(0,0,0,0.85),0_0_24px_-6px_rgba(216,170,184,0.4)] ring-1 ring-[#F5D7E3]/28 hover:ring-[#F5D7E3]/50'
              : 'bg-white/94 text-[#1A151B] shadow-[0_18px_40px_-12px_rgba(165,31,89,0.28)] ring-1 ring-[#A51F59]/22 hover:ring-[#D63384]/48'
          }`}
        >
          {/* Specular top hairline */}
          <span
            aria-hidden="true"
            className={`pointer-events-none absolute inset-x-3 top-0 h-[1px] bg-gradient-to-r from-transparent to-transparent ${
              isDark ? 'via-[#F5D7E3]/70' : 'via-[#D63384]/55'
            }`}
          />

          <span
            aria-hidden="true"
            className={`relative flex h-7 w-7 items-center justify-center rounded-xl ${
              isDark
                ? 'bg-gradient-to-br from-[#925B6D]/55 to-[#B4537A]/55 text-[#FFE8F2]'
                : 'bg-gradient-to-br from-[#A51F59] to-[#C2185B] text-white'
            }`}
          >
            {isOpen ? (
              <X className="h-4 w-4" />
            ) : (
              <MessageSquareText className="h-3.5 w-3.5" />
            )}
            {!isOpen && (
              <span className="crystal-spark-dot absolute -end-0.5 -top-0.5 h-2 w-2" />
            )}
          </span>

          {!isOpen && (
            <span className="hidden whitespace-nowrap font-display text-xs font-semibold tracking-tight sm:inline">
              {copy.launcherLabel}
            </span>
          )}
        </motion.button>
      </div>
    </div>
  );
}
