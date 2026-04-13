import { useState, useRef, useEffect } from 'react'
import { Send, Bot, User, Cpu, AlertCircle } from 'lucide-react'
import { fireConfetti, shouldCelebrate } from '../confetti'

interface Message {
  role: 'user' | 'assistant'
  content: string
}

const STARTERS = [
  'What frameworks do you specialize in?',
  'Tell me about your AI automation work',
  'How do you approach enterprise security reviews?',
  'What are you building right now?',
]

function TypingDots() {
  return (
    <div className="flex items-center gap-1 px-1">
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          className="w-1.5 h-1.5 rounded-full bg-[var(--cyan)] animate-bounce"
          style={{ animationDelay: `${i * 150}ms` }}
        />
      ))}
    </div>
  )
}

function MessageBubble({ message }: { message: Message }) {
  const isUser = message.role === 'user'
  return (
    <div className={`flex gap-3 ${isUser ? 'flex-row-reverse' : 'flex-row'}`}>
      {/* Avatar */}
      <div
        className={`shrink-0 w-7 h-7 rounded-full flex items-center justify-center mt-0.5 ${
          isUser
            ? 'bg-[var(--indigo-dim)] text-[var(--indigo)]'
            : 'bg-[var(--cyan-dim)] text-[var(--cyan)]'
        }`}
      >
        {isUser ? <User size={12} /> : <Bot size={12} />}
      </div>

      {/* Bubble */}
      <div
        className={`max-w-[80%] px-4 py-3 text-sm leading-relaxed ${
          isUser ? 'chat-bubble-user text-slate-300' : 'chat-bubble-ai text-slate-300'
        }`}
      >
        {/* Preserve newlines from the AI response */}
        {message.content.split('\n').map((line, i) => (
          <span key={i}>
            {line}
            {i < message.content.split('\n').length - 1 && <br />}
          </span>
        ))}
      </div>
    </div>
  )
}

export default function ChatBot() {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'assistant',
      content:
        "Hi, I'm an AI assistant trained on Alex's background. Ask me anything about his experience, current projects, or how he approaches security and compliance challenges.",
    },
  ])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const scrollRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const hasInteracted = useRef(false)

  useEffect(() => {
    // Scroll only the chat container — never the whole page
    if (hasInteracted.current && scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [messages, loading])

  const send = async (text?: string) => {
    const userText = (text ?? input).trim()
    if (!userText || loading) return

    hasInteracted.current = true
    setInput('')
    setError(null)
    const newMessages: Message[] = [...messages, { role: 'user', content: userText }]
    setMessages(newMessages)
    setLoading(true)

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: newMessages.filter((m) => m.role !== 'assistant' || m !== messages[0]),
        }),
      })

      if (!res.ok && res.status !== 429) throw new Error(`HTTP ${res.status}`)

      const data = await res.json() as any
      const reply = data?.content?.[0]?.text ?? 'Sorry, I was unable to generate a response.'
      setMessages([...newMessages, { role: 'assistant', content: reply }])
      if (shouldCelebrate(userText, reply)) setTimeout(fireConfetti, 300)
    } catch (e) {
      setError('Something went wrong connecting to the AI. Try again in a moment.')
      console.error(e)
    } finally {
      setLoading(false)
    }
  }

  return (
    <section id="chat" className="max-w-3xl mx-auto px-6 py-24">
      {/* Section header */}
      <div className="reveal mb-8">
        <div className="flex items-center gap-3 mb-3">
          <span className="font-mono text-xs text-[var(--cyan)] tracking-widest uppercase">// 02</span>
          <div className="h-px flex-1 bg-gradient-to-r from-[var(--cyan)] to-transparent opacity-30" />
        </div>
        <h2 className="font-display font-bold text-3xl md:text-4xl text-white flex items-center gap-3">
          <Cpu size={28} className="text-[var(--cyan)]" />
          Ask Alex
        </h2>
        <p className="text-[var(--text-muted)] mt-2 text-sm font-mono">
          Trained on my background
        </p>
      </div>

      {/* Chat window */}
      <div className="reveal card overflow-hidden">
        {/* Terminal bar */}
        <div className="flex items-center gap-2 px-4 py-3 border-b border-[var(--border)] bg-[var(--base-900)]">
          <div className="flex gap-1.5">
            <span className="w-3 h-3 rounded-full bg-rose-500/70" />
            <span className="w-3 h-3 rounded-full bg-yellow-500/70" />
            <span className="w-3 h-3 rounded-full bg-emerald-500/70" />
          </div>
          <span className="font-mono text-xs text-[var(--text-muted)] ml-2">ask-alex — secure session</span>
          <div className="ml-auto flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            <span className="font-mono text-[10px] text-emerald-400">LIVE</span>
          </div>
        </div>

        {/* Messages */}
        <div ref={scrollRef} className="flex flex-col gap-5 p-5 h-80 overflow-y-auto">
          {messages.map((msg, i) => (
            <MessageBubble key={i} message={msg} />
          ))}
          {loading && (
            <div className="flex gap-3">
              <div className="shrink-0 w-7 h-7 rounded-full flex items-center justify-center bg-[var(--cyan-dim)] text-[var(--cyan)]">
                <Bot size={12} />
              </div>
              <div className="chat-bubble-ai px-4 py-3">
                <TypingDots />
              </div>
            </div>
          )}
          {error && (
            <div className="flex items-center gap-2 text-rose-400 font-mono text-xs px-1">
              <AlertCircle size={12} />
              {error}
            </div>
          )}
          <div />
        </div>

        {/* Starter prompts */}
        {messages.length === 1 && (
          <div className="flex flex-wrap gap-2 px-5 pb-3">
            {STARTERS.map((q) => (
              <button
                key={q}
                onClick={() => send(q)}
                className="font-mono text-xs px-3 py-1.5 rounded-full border border-[var(--border)] text-[var(--text-muted)] hover:text-[var(--cyan)] hover:border-[var(--cyan)] transition-all duration-200"
              >
                {q}
              </button>
            ))}
          </div>
        )}

        {/* Input row */}
        <div className="border-t border-[var(--border)] px-4 py-3 flex items-center gap-3">
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && send()}
            placeholder="Ask about experience, projects, frameworks…"
            className="flex-1 bg-transparent font-mono text-sm text-white placeholder:text-[var(--text-muted)] focus:outline-none"
            maxLength={500}
            disabled={loading}
          />
          <button
            onClick={() => send()}
            disabled={loading || !input.trim()}
            className="p-2 rounded-lg bg-[var(--cyan-dim)] text-[var(--cyan)] hover:bg-[rgba(34,211,238,0.25)] disabled:opacity-40 disabled:cursor-not-allowed transition-all duration-200"
            aria-label="Send"
          >
            <Send size={14} />
          </button>
        </div>
      </div>

      <p className="font-mono text-xs text-[var(--text-muted)] mt-3 text-center">
        Responses are AI-generated based on Alex's background. Rate-limited per session.
      </p>
    </section>
  )
}
