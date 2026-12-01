import { useState, useEffect } from 'react'
import { getSimilar } from '../services/api'
import { useNavigate } from 'react-router-dom'
import { FileText } from 'lucide-react'

export default function SimilarCases({ caseId }) {
  const [cases, setCases] = useState([])
  const navigate = useNavigate()

  useEffect(() => {
    getSimilar(caseId).then(({ data }) => setCases(data.similar_cases || []))
  }, [caseId])

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-mono-legal text-sky-400/90 font-medium text-xs uppercase tracking-widest">
          Similar Judgments
        </h3>
        <span className="font-mono-legal text-slate-500 text-[11px]">
          {cases.length} found
        </span>
      </div>

      {cases.map((c, i) => (
        <div
          key={c.id || i}
          onClick={() => navigate(`/analysis/${c.id}`)}
          className="glass-card rounded-xl p-4 cursor-pointer hover:border-white/20 transition group"
        >
          <div className="flex justify-between items-start gap-3">
            <div className="flex items-center gap-2 min-w-0">
              <FileText size={15} className="text-sky-400 shrink-0" />
              <p className="text-slate-100 text-sm font-medium truncate group-hover:text-white">
                {c.filename}
              </p>
            </div>
            <span className="font-mono-legal text-[11px] bg-sky-500/10 text-sky-300 border border-sky-500/30 px-2.5 py-0.5 rounded-full shrink-0">
              {Math.round(c.similarity_score * 100)}% match
            </span>
          </div>
          <p className="text-slate-500 text-xs mt-1.5">{c.court}</p>
          <p className="text-slate-400 text-xs mt-2 line-clamp-2 leading-relaxed">
            {c.issue}
          </p>
        </div>
      ))}

      {cases.length === 0 && (
        <div className="glass-card rounded-2xl p-6 text-center text-slate-500 text-sm">
          Upload more cases to enable similarity matching.
        </div>
      )}
    </div>
  )
}