/**
 * Coffee Market Insight 채팅 컴포넌트
 * - FastAPI RAG 백엔드(/api/chat)와 연동
 * - 커피 시장 가격 동향 Q&A
 * - Astro Island (client:load)
 */

import { useState, useRef, useEffect } from 'react';

interface Message {
  role: 'user' | 'assistant';
  content: string;
  sources?: Source[];
  loading?: boolean;
}

interface Source {
  type: string;
  date?: string;
  title?: string;
  url?: string;
  year?: string;
  country?: string;
  relevance: number;
}

interface Props {
  apiUrl?: string;
  locale?: 'ko' | 'en';
}

const EXAMPLE_QUESTIONS = {
  ko: [
    "최근 아라비카 커피 가격 동향은?",
    "2024년 커피 가격이 왜 상승했나요?",
    "브라질 vs 에티오피아 생산량 비교",
    "공정무역 커피 시장 현황은?",
  ],
  en: [
    "What is the recent arabica price trend?",
    "Why did coffee prices rise in 2024?",
    "Brazil vs Ethiopia production comparison",
    "What is the fair trade coffee market status?",
  ],
};

const UI = {
  ko: {
    title: 'AI 커피 시장 인사이트',
    subtitle: 'SCA·ICO·세계은행 데이터 기반 실시간 분석',
    placeholder: '커피 시장에 대해 질문하세요...',
    send: '전송',
    sources: '참고 데이터',
    loading: '분석 중...',
    error: '연결 오류. 백엔드 서버를 확인하세요.',
    examples: '예시 질문',
    priceType: { price: '가격', news: '뉴스', production: '생산통계' },
  },
  en: {
    title: 'AI Coffee Market Insights',
    subtitle: 'Real-time analysis based on SCA, ICO & World Bank data',
    placeholder: 'Ask about the coffee market...',
    send: 'Send',
    sources: 'Data Sources',
    loading: 'Analyzing...',
    error: 'Connection error. Check the backend server.',
    examples: 'Example Questions',
    priceType: { price: 'Price', news: 'News', production: 'Production' },
  },
};

function SourceBadge({ source, lang }: { source: Source; lang: 'ko' | 'en' }) {
  const ui = UI[lang];
  const typeLabel = ui.priceType[source.type as keyof typeof ui.priceType] || source.type;
  const detail = source.date || source.year || '';
  const relevancePct = Math.round((source.relevance || 0) * 100);

  return (
    <div className="flex items-center gap-1.5 text-xs bg-roast-50 border border-roast-200 rounded-full px-2.5 py-0.5 text-roast-600">
      <span className="font-medium">{typeLabel}</span>
      {detail && <span className="text-roast-400">{detail}</span>}
      <span className="text-grove-600 font-medium">{relevancePct}%</span>
    </div>
  );
}

function MessageBubble({ msg, lang }: { msg: Message; lang: 'ko' | 'en' }) {
  const ui = UI[lang];
  const isUser = msg.role === 'user';

  return (
    <div className={`flex gap-3 ${isUser ? 'flex-row-reverse' : 'flex-row'}`}>
      {/* Avatar */}
      <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm shrink-0 ${
        isUser ? 'bg-roast-700 text-cream-50' : 'bg-grove-600 text-white'
      }`}>
        {isUser ? '👤' : '☕'}
      </div>

      {/* Bubble */}
      <div className={`max-w-[80%] ${isUser ? 'items-end' : 'items-start'} flex flex-col gap-2`}>
        <div className={`rounded-2xl px-4 py-3 text-sm leading-relaxed ${
          isUser
            ? 'bg-roast-800 text-cream-50 rounded-tr-sm'
            : 'bg-white border border-roast-100 text-roast-800 rounded-tl-sm shadow-sm'
        }`}>
          {msg.loading ? (
            <div className="flex gap-1 items-center text-roast-400 py-1">
              <span className="animate-bounce delay-0">●</span>
              <span className="animate-bounce delay-150">●</span>
              <span className="animate-bounce delay-300">●</span>
              <span className="ml-2 text-xs">{ui.loading}</span>
            </div>
          ) : (
            <div className="whitespace-pre-wrap">{msg.content}</div>
          )}
        </div>

        {/* Sources */}
        {msg.sources && msg.sources.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            <span className="text-xs text-roast-400">{ui.sources}:</span>
            {msg.sources.slice(0, 3).map((s, i) => (
              <SourceBadge key={i} source={s} lang={lang} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default function ChatInsight({ apiUrl = 'http://localhost:8000', locale = 'ko' }: Props) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [serverOk, setServerOk] = useState<boolean | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const ui = UI[locale];
  const examples = EXAMPLE_QUESTIONS[locale];

  // 서버 상태 확인
  useEffect(() => {
    fetch(`${apiUrl}/api/health`)
      .then(r => r.ok ? r.json() : Promise.reject(r))
      .then(data => {
        setServerOk(true);
        if (data.vector_docs === 0) {
          setMessages([{
            role: 'assistant',
            content: locale === 'ko'
              ? '⚠️ 데이터베이스가 비어 있습니다. 백엔드에서 `python run_pipeline.py`를 먼저 실행해주세요.'
              : '⚠️ Database is empty. Please run `python run_pipeline.py` on the backend first.',
          }]);
        } else {
          setMessages([{
            role: 'assistant',
            content: locale === 'ko'
              ? `✅ 준비 완료! ${data.vector_docs}개 문서, ${data.price_records}개 가격 데이터가 로드되었습니다. 커피 시장에 대해 무엇이든 질문하세요.`
              : `✅ Ready! ${data.vector_docs} docs and ${data.price_records} price records loaded. Ask me anything about coffee markets.`,
          }]);
        }
      })
      .catch(() => {
        setServerOk(false);
        setMessages([{
          role: 'assistant',
          content: locale === 'ko'
            ? '🔴 백엔드 서버에 연결할 수 없습니다. `coffee-rag/` 디렉토리에서 다음을 실행하세요:\n\n```\npython -m uvicorn api.main:app --reload\n```'
            : '🔴 Cannot connect to backend. Run this in `coffee-rag/`:\n\n```\npython -m uvicorn api.main:app --reload\n```',
        }]);
      });
  }, []);

  // 새 메시지 시 스크롤
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  async function sendMessage(question: string) {
    if (!question.trim() || isLoading) return;

    const userMsg: Message = { role: 'user', content: question };
    const loadingMsg: Message = { role: 'assistant', content: '', loading: true };

    setMessages(prev => [...prev, userMsg, loadingMsg]);
    setInput('');
    setIsLoading(true);

    try {
      const resp = await fetch(`${apiUrl}/api/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question, n_docs: 5 }),
      });

      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      const data = await resp.json();

      setMessages(prev => [
        ...prev.slice(0, -1),  // 로딩 메시지 제거
        {
          role: 'assistant',
          content: data.answer,
          sources: data.sources,
        },
      ]);
    } catch (err) {
      setMessages(prev => [
        ...prev.slice(0, -1),
        { role: 'assistant', content: `❌ ${ui.error}` },
      ]);
    } finally {
      setIsLoading(false);
      inputRef.current?.focus();
    }
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage(input);
    }
  }

  return (
    <div className="flex flex-col h-[600px] bg-cream-50 rounded-2xl border border-roast-200 shadow-lg overflow-hidden">
      {/* Header */}
      <div className="bg-roast-900 text-cream-50 px-5 py-4 shrink-0">
        <div className="flex items-center gap-3">
          <span className="text-2xl">☕</span>
          <div>
            <h2 className="font-display font-bold text-lg leading-tight">{ui.title}</h2>
            <p className="text-roast-400 text-xs mt-0.5">{ui.subtitle}</p>
          </div>
          {/* 서버 상태 표시 */}
          <div className="ml-auto">
            <span className={`text-xs px-2 py-0.5 rounded-full ${
              serverOk === null ? 'bg-roast-700 text-roast-300' :
              serverOk ? 'bg-grove-800 text-grove-300' :
              'bg-red-900 text-red-300'
            }`}>
              {serverOk === null ? '연결 중' : serverOk ? '● 연결됨' : '● 오프라인'}
            </span>
          </div>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-5 space-y-4">
        {messages.map((msg, i) => (
          <MessageBubble key={i} msg={msg} lang={locale} />
        ))}
        <div ref={bottomRef} />
      </div>

      {/* Example Questions (빈 상태일 때) */}
      {messages.length <= 1 && (
        <div className="px-5 pb-3 shrink-0">
          <p className="text-xs text-roast-400 mb-2">{ui.examples}</p>
          <div className="flex flex-wrap gap-1.5">
            {examples.map((q, i) => (
              <button
                key={i}
                onClick={() => sendMessage(q)}
                className="text-xs bg-white border border-roast-200 text-roast-600 px-3 py-1.5 rounded-full hover:border-roast-400 hover:text-roast-800 transition-colors"
              >
                {q}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Input */}
      <div className="border-t border-roast-100 bg-white p-4 shrink-0">
        <div className="flex gap-3 items-end">
          <textarea
            ref={inputRef}
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={ui.placeholder}
            rows={1}
            className="flex-1 resize-none rounded-xl border border-roast-200 px-4 py-2.5 text-sm text-roast-800 placeholder-roast-300 focus:outline-none focus:border-roast-500 transition-colors"
            style={{ maxHeight: '120px' }}
          />
          <button
            onClick={() => sendMessage(input)}
            disabled={!input.trim() || isLoading}
            className="bg-roast-800 hover:bg-roast-700 disabled:bg-roast-200 text-cream-50 disabled:text-roast-400 px-4 py-2.5 rounded-xl font-medium text-sm transition-colors shrink-0"
          >
            {isLoading ? '...' : ui.send}
          </button>
        </div>
        <p className="text-xs text-roast-300 mt-2 text-center">
          {locale === 'ko' ? 'Enter로 전송 · Shift+Enter 줄바꿈' : 'Enter to send · Shift+Enter for newline'}
        </p>
      </div>
    </div>
  );
}
