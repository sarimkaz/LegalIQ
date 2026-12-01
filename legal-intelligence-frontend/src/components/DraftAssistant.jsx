import { useState } from 'react'
import { getDraft } from '../services/api'
import { PenTool, Loader2 } from 'lucide-react'

export default function DraftAssistant({ caseId }) {
  const [side, setSide] = useState('petitioner')
  const [draft, setDraft] = useState(null)
  const [loading, setLoading] = useState(false)

  const load = () => {
    setLoading(true)
    getDraft(caseId, side)
      .then(({ data }) => setDraft(data.draft))
      .finally(() => setLoading(false))
  }

  return (
    <div className="space-y-5">
      <div className="glass-card rounded-2xl p-5">
        <h3 className="font-mono-legal text-sky-400/90 font-medium mb-4 text-xs uppercase tracking-widest">
          Draft Argument Assistant
        </h3>
        <div className="flex gap-2.5 mb-4">
          {['petitioner', 'respondent'].map((s) => (
            <button
              key={s}
              onClick={() => setSide(s)}
              className={`px-4 py-2 rounded-lg text-xs font-medium transition capitalize border cursor-pointer ${
                side === s
                  ? 'bg-sky-500/15 text-sky-300 border-sky-500/40'
                  : 'bg-white/5 text-slate-400 border-white/10 hover:text-slate-200'
              }`}
            >
              {s}
            </button>
          ))}
        </div>
        <button
          onClick={load}
          disabled={loading}
          className="bg-slate-100 hover:bg-white disabled:opacity-50 text-slate-950 font-medium px-4 py-2 rounded-lg text-sm flex items-center gap-2 transition cursor-pointer"
        >
          {loading ? <Loader2 size={15} className="animate-spin" /> : <PenTool size={15} />}
          {loading ? 'Drafting Arguments...' : 'Generate Arguments'}
        </button>
      </div>

      {draft && (
        <>
          <div className="glass-card rounded-2xl p-5 border-emerald-800/40">
            <h4 className="font-mono-legal text-emerald-300 text-xs uppercase tracking-widest mb-4">
              Supporting Precedents
            </h4>
            <div className="space-y-3.5">
              {draft.supporting_precedents?.map((p, i) => (
                <div key={i} className="border-l-2 border-emerald-700/70 pl-3.5">
                  <p className="text-slate-100 text-sm font-medium">{p.case_name}</p>
                  <p className="font-mono-legal text-slate-500 text-xs mt-0.5">{p.citation}</p>
                  <p className="text-slate-400 text-xs mt-1.5 leading-relaxed">{p.how_to_use}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="glass-card rounded-2xl p-5 border-rose-800/40">
            <h4 className="font-mono-legal text-rose-300 text-xs uppercase tracking-widest mb-4">
              Counterarguments
            </h4>
            <div className="space-y-3.5">
              {draft.counterarguments?.map((c, i) => (
                <div key={i} className="border-l-2 border-rose-700/70 pl-3.5">
                  <p className="text-slate-500 text-xs">Opposing: {c.opposing_argument}</p>
                  <p className="text-slate-200 text-sm mt-1 leading-relaxed">↳ {c.counter}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="glass-card rounded-2xl p-5 border-sky-800/40">
            <h4 className="font-mono-legal text-sky-400/90 text-xs uppercase tracking-widest mb-2">
              Strategy Note
            </h4>
            <p className="text-slate-300 text-sm leading-relaxed">{draft.strategy_note}</p>
          </div>
        </>
      )}
    </div>
  )
}