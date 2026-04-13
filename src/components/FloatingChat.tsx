import { useState, useRef, useEffect } from 'react'
import { Send, Bot, User, MessageCircle, X, AlertCircle } from 'lucide-react'
import { fireConfetti, shouldCelebrate } from '../confetti'

interface Message {
  role: 'user' | 'assistant'
  content: string
}

const STARTERS = [
  'Why should I hire Alex?',
  'Tell me about his AI work',
  'What makes him different?',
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

export default function FloatingChat() {
  const [open, setOpen] = useState(false)
  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'assistant',
      content:
        "Hey — I'm an AI trained on Alex's background. Ask me anything about his experience, projects, or what he's building next.",
    },
  ])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [hasNewMessage, setHasNewMessage] = useState(false)
  const scrollRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [messages, loading])

  useEffect(() => {
    if (open) {
      setHasNewMessage(false)
      setTimeout(() => inputRef.current?.focus(), 100)
    }
  }, [open])

  const send = async (text?: string) => {
    const userText = (text ?? input).trim()
    if (!userText || loading) return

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
      if (!open) setHasNewMessage(true)
      if (shouldCelebrate(userText, reply)) setTimeout(fireConfetti, 300)
    } catch (e) {
      setError('Something went wrong. Try again in a moment.')
      console.error(e)
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      {/* Floating button */}
      <button
        onClick={() => setOpen(!open)}
        className={`fixed bottom-6 right-6 z-50 w-14 h-14 rounded-full flex items-center justify-center shadow-lg shadow-cyan-500/20 transition-all duration-300 ${
          open
            ? 'bg-[var(--base-800)] border border-[var(--border)] text-[var(--text-muted)] hover:text-white'
            : 'bg-gradient-to-br from-[var(--cyan)] to-[#0891b2] text-[var(--base-900)] hover:scale-110'
        }`}
        aria-label={open ? 'Close chat' : 'Ask Alex AI'}
      >
        {open ? <X size={20} /> : <MessageCircle size={22} />}
        {hasNewMessage && !open && (
          <span className="absolute -top-0.5 -right-0.5 w-3.5 h-3.5 rounded-full bg-rose-500 border-2 border-[var(--base-900)]" />
        )}
      </button>

      {/* Chat panel */}
      <div
        className={`fixed bottom-24 right-4 left-4 sm:left-auto sm:right-6 sm:w-[380px] z-50 max-h-[520px] flex flex-col rounded-2xl border border-[var(--border)] bg-[var(--base-800)]/95 backdrop-blur-xl shadow-2xl shadow-black/40 transition-all duration-300 origin-bottom-right ${
          open ? 'scale-100 opacity-100 pointer-events-auto' : 'scale-90 opacity-0 pointer-events-none'
        }`}
      >
        {/* Header */}
        <div className="flex items-center gap-3 px-4 py-3 border-b border-[var(--border)]">
          <div className="w-8 h-8 rounded-full bg-[var(--cyan-dim)] text-[var(--cyan)] flex items-center justify-center">
            <Bot size={14} />
          </div>
          <div className="flex-1">
            <div className="font-display font-semibold text-white text-sm">Ask Alex</div>
            <div className="font-mono text-[10px] text-[var(--text-muted)] flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              AI assistant · trained on my background
            </div>
          </div>
        </div>

        {/* Messages */}
        <div ref={scrollRef} className="flex-1 flex flex-col gap-4 p-4 overflow-y-auto min-h-0">
          {messages.map((msg, i) => {
            const isUser = msg.role === 'user'
            return (
              <div key={i} className={`flex gap-2.5 ${isUser ? 'flex-row-reverse' : 'flex-row'}`}>
                <div
                  className={`shrink-0 w-6 h-6 rounded-full flex items-center justify-center mt-0.5 ${
                    isUser
                      ? 'bg-[var(--indigo-dim)] text-[var(--indigo)]'
                      : 'bg-[var(--cyan-dim)] text-[var(--cyan)]'
                  }`}
                >
                  {isUser ? <User size={10} /> : <Bot size={10} />}
                </div>
                <div
                  className={`max-w-[80%] px-3 py-2.5 text-[13px] leading-relaxed ${
                    isUser ? 'chat-bubble-user text-slate-300' : 'chat-bubble-ai text-slate-300'
                  }`}
                >
                  {msg.content.split('\n').map((line, li) => (
                    <span key={li}>
                      {line}
                      {li < msg.content.split('\n').length - 1 && <br />}
                    </span>
                  ))}
                </div>
              </div>
            )
          })}
          {loading && (
            <div className="flex gap-2.5">
              <div className="shrink-0 w-6 h-6 rounded-full flex items-center justify-center bg-[var(--cyan-dim)] text-[var(--cyan)]">
                <Bot size={10} />
              </div>
              <div className="chat-bubble-ai px-3 py-2.5">
                <TypingDots />
              </div>
            </div>
          )}
          {error && (
            <div className="flex items-center gap-2 text-rose-400 font-mono text-[11px] px-1">
              <AlertCircle size={11} />
              {error}
            </div>
          )}
          <div />
        </div>

        {/* Starter prompts */}
        {messages.length === 1 && (
          <div className="flex flex-wrap gap-1.5 px-4 pb-2">
            {STARTERS.map((q) => (
              <button
                key={q}
                onClick={() => send(q)}
                className="font-mono text-[11px] px-2.5 py-1 rounded-full border border-[var(--border)] text-[var(--text-muted)] hover:text-[var(--cyan)] hover:border-[var(--cyan)] transition-all duration-200"
              >
                {q}
              </button>
            ))}
          </div>
        )}

        {/* Input */}
        <div className="border-t border-[var(--border)] px-3 py-2.5 flex items-center gap-2">
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && send()}
            placeholder="Ask me anything..."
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
            <Send size={13} />
          </button>
        </div>
      </div>
    </>
  )
}
