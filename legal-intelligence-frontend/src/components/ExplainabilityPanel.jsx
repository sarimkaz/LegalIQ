import { useState } from 'react'
import { Brain, ChevronDown, ChevronRight } from 'lucide-react'

export default function ExplainabilityPanel({ card }) {
  const [open, setOpen] = useState(false)
  const explainability = card?.explainability

  if (!explainability) return null

  return (
    <div className="mt-4">
      <button
        onClick={() => setOpen(!open)}
        className="text-xs text-slate-400 hover:text-sky-400 transition flex items-center gap-1.5 cursor-pointer"
      >
        {open ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
        <Brain size={14} />
        <span>{open ? 'Hide' : 'Show'} Explainability Trace</span>
      </button>

      {open && (
        <div className="mt-3 glass-card rounded-xl p-4 text-xs text-slate-400 leading-relaxed">
          <p className="font-mono-legal text-sky-400/90 uppercase tracking-wider text-[10px] mb-2">
            Extraction Reasoning
          </p>
          <pre className="font-mono-legal text-[11px] text-slate-300 whitespace-pre-wrap overflow-auto max-h-60">
            {typeof explainability === 'string'
              ? explainability
              : JSON.stringify(explainability, null, 2)}
          </pre>
        </div>
      )}
    </div>
  )
}