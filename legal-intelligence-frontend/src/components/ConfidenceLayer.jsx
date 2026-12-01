import { BrainCircuit, AlertTriangle } from 'lucide-react'

export default function ConfidenceLayer({ card }) {
  if (!card?.confidence_scores) return null

  const scoreEntries = Object.entries(card.confidence_scores)

  return (
    <div className="px-5 py-3.5 border-b border-white/10 bg-slate-950/50 flex flex-col gap-2.5">
      <div className="flex flex-wrap items-center gap-5">
        <div className="flex items-center gap-2 font-mono-legal text-[10px] font-medium tracking-[0.18em] text-slate-400 uppercase">
          <BrainCircuit size={14} className="text-sky-400" />
          AI Confidence
        </div>

        <div className="flex flex-wrap items-center gap-4">
          {scoreEntries.map(([key, value], index) => (
            <div key={key} className="flex items-center gap-4">
              <div className="flex items-center gap-1.5">
                <span className="font-mono-legal text-[10px] text-slate-500 uppercase tracking-wider">
                  {key}
                </span>
                <span className={`font-mono-legal text-[11px] ${value > 85 ? 'text-slate-200' : 'text-sky-400'}`}>
                  {value}%
                </span>
              </div>
              {index < scoreEntries.length - 1 && <div className="w-[1px] h-3 bg-white/10" />}
            </div>
          ))}
        </div>
      </div>

      {card.warnings?.length > 0 && (
        <div className="flex items-center gap-2 text-xs text-rose-300 bg-rose-950/40 px-3 py-2 rounded-lg border border-rose-800/40">
          <AlertTriangle size={13} className="shrink-0 text-rose-400" />
          <span className="truncate">
            {typeof card.warnings[0] === 'object' ? card.warnings[0].message : card.warnings[0]}
          </span>
        </div>
      )}
    </div>
  )
}