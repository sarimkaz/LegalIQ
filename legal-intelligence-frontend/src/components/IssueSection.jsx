import ContradictionPanel from './ContradictionPanel'
import ExplainabilityPanel from './ExplainabilityPanel'
import { Landmark } from 'lucide-react'

export default function IssueSection({ card, caseData, onParaClick }) {
  const paras = card?.issue_paragraph_refs || []

  return (
    <div className="space-y-5">
      {/* Badges */}
      <div className="flex flex-wrap gap-2">
        {caseData.case?.court && (
          <span className="inline-flex items-center gap-1.5 bg-sky-950/50 text-sky-300 text-xs px-3 py-1 rounded-full border border-sky-800/50">
            <Landmark size={12} /> {caseData.case.court}
          </span>
        )}
        {card?.verdict_type && (
          <span
            className={`font-mono-legal text-[11px] uppercase px-3 py-1 rounded-full border ${
              card.verdict_type === 'acquittal'
                ? 'bg-emerald-950/60 text-emerald-300 border-emerald-800/50'
                : card.verdict_type === 'conviction'
                ? 'bg-rose-950/60 text-rose-300 border-rose-800/50'
                : 'bg-white/5 text-slate-300 border-white/10'
            }`}
          >
            {card.verdict_type?.replace('_', ' ')}
          </span>
        )}
      </div>

      {/* Core Issue */}
      <div className="glass-card rounded-2xl p-5">
        <h3 className="font-mono-legal text-sky-400/90 font-medium mb-3 text-xs uppercase tracking-widest">
          Core Legal Issue
        </h3>
        <p className="font-serif-legal text-slate-100 text-lg leading-relaxed">{card?.issue}</p>

        {paras.length > 0 && (
          <div className="mt-4 pt-3 border-t border-white/5 flex flex-wrap items-center gap-1.5">
            <span className="text-slate-500 text-[11px] mr-1">Source:</span>
            {paras.map((p) => (
              <button
                key={p}
                onClick={() => onParaClick(parseInt(p))}
                className="font-mono-legal text-[11px] bg-sky-500/10 text-sky-300 border border-sky-500/30 px-2 py-0.5 rounded hover:bg-sky-500/20 transition cursor-pointer"
              >
                ¶{p}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Verdict Summary */}
      <div className="glass-card rounded-2xl p-5">
        <h3 className="font-mono-legal text-sky-400/90 font-medium mb-3 text-xs uppercase tracking-widest">
          Verdict
        </h3>
        <p className="text-slate-100 text-sm leading-relaxed">{card?.verdict_summary}</p>
        {card?.verdict && (
          <p className="text-slate-400 text-sm mt-2 leading-relaxed">{card.verdict}</p>
        )}
      </div>

      {/* Headnote */}
      <div className="glass-card rounded-2xl p-5">
        <h3 className="font-mono-legal text-sky-400/90 font-medium mb-3 text-xs uppercase tracking-widest">
          Headnote
        </h3>
        <p className="font-serif-legal text-slate-300 text-base leading-relaxed italic">
          {card?.headnote}
        </p>
      </div>

      {/* Plain Summary */}
      <div className="glass-card rounded-2xl p-5">
        <h3 className="font-mono-legal text-sky-400/90 font-medium mb-3 text-xs uppercase tracking-widest">
          Plain Summary
        </h3>
        <p className="text-slate-300 text-sm leading-relaxed">{card?.plain_summary}</p>
      </div>

      <ContradictionPanel card={card} />
      <ExplainabilityPanel card={card} />
    </div>
  )
}