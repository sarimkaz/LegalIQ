import { FileText, Sparkles } from 'lucide-react'

export default function SummarySection({ card }) {
  const headnote = card?.headnote
  const summary = card?.plain_summary

  return (
    <div className="grid grid-cols-1 gap-5">
      <div className="glass-card rounded-2xl p-5">
        <div className="flex items-center gap-2 text-sky-400/90 mb-3">
          <FileText size={15} />
          <h3 className="font-mono-legal font-medium text-xs uppercase tracking-widest">
            Judicial Headnote
          </h3>
        </div>
        <p className="font-serif-legal text-slate-300 text-base leading-relaxed italic border-l-2 border-sky-500/30 pl-4">
          {headnote || 'Official headnote not available for this record.'}
        </p>
      </div>

      <div className="glass-card rounded-2xl p-5">
        <div className="flex items-center gap-2 text-slate-300 mb-3">
          <Sparkles size={15} className="text-sky-400" />
          <h3 className="font-mono-legal font-medium text-xs uppercase tracking-widest">
            Plain-English Summary
          </h3>
        </div>
        <p className="text-slate-300 text-sm leading-relaxed">
          {summary || 'Generating simplified summary...'}
        </p>
      </div>
    </div>
  )
}