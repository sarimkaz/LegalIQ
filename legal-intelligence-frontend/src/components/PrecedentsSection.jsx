import { useState } from 'react'
import { X } from 'lucide-react'

export default function PrecedentsSection({ precedents, onParaClick }) {
  const [popup, setPopup] = useState(null)

  const usageColor = {
    supporting: 'text-emerald-300 bg-emerald-950/60 border-emerald-800/50',
    distinguished: 'text-slate-300 bg-white/5 border-white/15',
    overruled: 'text-rose-300 bg-rose-950/60 border-rose-800/50',
  }

  const safeParseRefs = (refStr) => {
    if (!refStr) return []
    if (Array.isArray(refStr)) return refStr
    try {
      const validJsonStr = refStr.replace(/'/g, '"')
      return JSON.parse(validJsonStr)
    } catch (e) {
      console.warn('Failed to parse paragraph refs:', refStr)
      return []
    }
  }

  return (
    <div className="space-y-3 relative">
      {precedents.map((p, i) => (
        <div
          key={i}
          className="glass-card rounded-xl p-4 cursor-pointer hover:border-white/20 transition"
          onClick={() => setPopup(p)}
        >
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="text-slate-100 text-sm font-medium">{p.cited_case_name}</p>
              <p className="font-mono-legal text-slate-500 text-xs mt-1">
                {p.citation} {p.court ? `• ${p.court}` : ''}
              </p>
            </div>
            <span
              className={`font-mono-legal text-[10px] uppercase px-2.5 py-0.5 rounded-full border whitespace-nowrap shrink-0 ${
                usageColor[p.usage_type] || usageColor.supporting
              }`}
            >
              {p.usage_type}
            </span>
          </div>

          {p.paragraph_ref && (
            <div className="flex flex-wrap gap-1.5 mt-3">
              {safeParseRefs(p.paragraph_ref).map((para) => (
                <button
                  key={para}
                  onClick={(e) => {
                    e.stopPropagation()
                    onParaClick(parseInt(para))
                  }}
                  className="font-mono-legal text-[11px] bg-sky-500/10 text-sky-300 border border-sky-500/30 px-2 py-0.5 rounded hover:bg-sky-500/20 transition cursor-pointer"
                >
                  ¶{para}
                </button>
              ))}
            </div>
          )}
        </div>
      ))}

      {/* Mini Summary Modal */}
      {popup && (
        <div
          className="fixed inset-0 bg-slate-950/75 backdrop-blur-sm z-50 flex items-center justify-center p-6"
          onClick={() => setPopup(null)}
        >
          <div
            className="glass-card rounded-2xl p-6 max-w-lg w-full border-white/15"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-between items-start gap-4 mb-3">
              <h3 className="font-serif-legal text-lg font-medium text-slate-100">
                {popup.cited_case_name}
              </h3>
              <button
                onClick={() => setPopup(null)}
                className="w-7 h-7 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center text-slate-400 hover:text-slate-100 transition cursor-pointer shrink-0"
              >
                <X size={15} />
              </button>
            </div>
            <p className="font-mono-legal text-slate-500 text-xs mb-3">
              {popup.citation} {popup.court ? `• ${popup.court}` : ''}
            </p>
            <span
              className={`font-mono-legal text-[10px] uppercase px-2.5 py-0.5 rounded-full border ${
                usageColor[popup.usage_type] || usageColor.supporting
              }`}
            >
              {popup.usage_type}
            </span>
            <p className="text-slate-300 text-sm mt-4 leading-relaxed">
              {popup.mini_summary || 'No summary available for this precedent.'}
            </p>
          </div>
        </div>
      )}

      {precedents.length === 0 && (
        <div className="glass-card rounded-2xl p-6 text-center text-slate-500 text-sm">
          No precedents extracted.
        </div>
      )}
    </div>
  )
}