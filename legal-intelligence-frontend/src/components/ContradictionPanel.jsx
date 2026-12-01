import { AlertTriangle } from 'lucide-react'

export default function ContradictionPanel({ card }) {
  const contradictions =
    typeof card?.contradictions === 'string'
      ? JSON.parse(card.contradictions)
      : card?.contradictions || []

  if (!contradictions.length) return null

  const severityStyle = {
    high: 'border-rose-800/50 bg-rose-950/30',
    medium: 'border-sky-800/40 bg-sky-950/20',
    low: 'border-white/10 bg-white/[0.02]',
  }

  const badgeStyle = {
    high: 'bg-rose-950/80 text-rose-300 border border-rose-800/50',
    medium: 'bg-sky-950/80 text-sky-300 border border-sky-800/50',
    low: 'bg-white/5 text-slate-400 border border-white/10',
  }

  return (
    <div className="mt-6 w-full">
      <div className="flex items-center gap-2 text-rose-400/90 font-mono-legal text-[11px] uppercase tracking-widest mb-3 font-medium">
        <AlertTriangle size={14} />
        Logic Conflicts Detected ({contradictions.length})
      </div>

      <div className="space-y-3">
        {contradictions.map((c, i) => (
          <div
            key={i}
            className={`rounded-xl p-4 border backdrop-blur-md ${severityStyle[c.severity] || severityStyle.low}`}
          >
            <div className="flex justify-between items-center mb-2.5">
              <span className="font-mono-legal text-[10px] tracking-widest uppercase text-slate-400">
                {c.type}
              </span>
              <span
                className={`font-mono-legal text-[10px] tracking-widest uppercase px-2 py-0.5 rounded-full ${
                  badgeStyle[c.severity] || badgeStyle.low
                }`}
              >
                {c.severity}
              </span>
            </div>
            <p className="text-slate-200 text-sm leading-relaxed">{c.contradiction_note}</p>
          </div>
        ))}
      </div>
    </div>
  )
}