import { useState, useRef, useEffect } from 'react'
import axios from 'axios'
import toast from 'react-hot-toast'
import { Send } from 'lucide-react'

const QUICK_PROMPTS = [
  { label: 'Summarize Verdict', query: 'Summarize the final verdict in 2 bullets.' },
  { label: 'List Sections', query: 'What are the primary IPC sections invoked?' },
  { label: 'Forensic Evidence?', query: 'Are there any medical or forensic reports mentioned?' },
]

export default function LegalBot({ caseId }) {
  const [messages, setMessages] = useState([
    { role: 'assistant', content: 'Ready to assist. Ask any question regarding this judgment.' },
  ])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const messagesEndRef = useRef(null)

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const handleSend = async (textOverride = null) => {
    const query = textOverride || input
    if (!query.trim()) return

    setMessages((prev) => [...prev, { role: 'user', content: query.trim() }])
    setInput('')
    setLoading(true)

    try {
      const res = await axios.post(`http://localhost:8000/api/chat/${caseId}`, {
        question: query.trim(),
      })
      setMessages((prev) => [...prev, { role: 'assistant', content: res.data.answer }])
    } catch (error) {
      toast.error('Failed to connect to Legal AI.')
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', content: 'Network error while reaching the AI assistant.' },
      ])
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="glass-card flex flex-col h-[70vh] rounded-2xl p-4">
      {/* Quick Prompts */}
      <div className="flex gap-2 mb-4 overflow-x-auto pb-3 border-b border-white/10">
        {QUICK_PROMPTS.map((p) => (
          <button
            key={p.label}
            onClick={() => handleSend(p.query)}
            className="whitespace-nowrap text-xs bg-white/5 hover:bg-white/10 text-slate-300 border border-white/10 px-3 py-1.5 rounded-full transition cursor-pointer"
          >
            {p.label}
          </button>
        ))}
      </div>

      {/* Chat History */}
      <div className="flex-1 overflow-y-auto space-y-3.5 pr-1 mb-4">
        {messages.map((msg, idx) => (
          <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div
              className={`max-w-[82%] px-4 py-3 rounded-2xl text-sm leading-relaxed ${
                msg.role === 'user'
                  ? 'bg-sky-500/15 text-slate-100 border border-sky-500/30'
                  : 'bg-slate-950/70 text-slate-300 border border-white/10'
              }`}
            >
              {msg.content}
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex justify-start">
            <div className="px-4 py-3 rounded-2xl bg-slate-950/70 border border-white/10">
              <div className="flex space-x-1.5">
                <div className="w-1.5 h-1.5 bg-sky-400 rounded-full animate-bounce" />
                <div className="w-1.5 h-1.5 bg-sky-400 rounded-full animate-bounce delay-75" />
                <div className="w-1.5 h-1.5 bg-sky-400 rounded-full animate-bounce delay-150" />
              </div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="flex gap-2">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSend()}
          placeholder="Ask a specific question about this judgment..."
          className="flex-1 glass-input text-sm rounded-xl px-4 py-2.5 placeholder-slate-500"
        />
        <button
          onClick={() => handleSend()}
          disabled={loading}
          className="bg-slate-100 hover:bg-white text-slate-950 px-4 py-2.5 rounded-xl transition disabled:opacity-50 font-medium text-sm flex items-center gap-1.5 cursor-pointer"
        >
          <Send size={14} /> Send
        </button>
      </div>
    </div>
  )
}