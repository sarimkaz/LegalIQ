import { useState } from 'react'
import { searchCases } from '../services/api'
import { useNavigate } from 'react-router-dom'
import { Search, FileText } from 'lucide-react'

export default function SearchPage() {
  const [filters, setFilters] = useState({
    ipc_section: '',
    crpc_section: '',
    verdict_type: '',
    court_level: '',
    keyword: '',
  })
  const [results, setResults] = useState([])
  const [searched, setSearched] = useState(false)
  const navigate = useNavigate()

  const search = () => {
    const params = Object.fromEntries(Object.entries(filters).filter(([_, v]) => v))
    searchCases(params).then(({ data }) => {
      setResults(data.results)
      setSearched(true)
    })
  }

  return (
    <div className="max-w-4xl mx-auto px-6 py-12">
      <div className="mb-8">
        <h1 className="font-serif-legal text-3xl font-semibold text-slate-100 tracking-tight">
          Case Repository Search
        </h1>
        <p className="text-slate-400 text-sm mt-1">
          Filter analyzed judgments by statutory sections, court hierarchy, and verdict outcome.
        </p>
      </div>

      <div className="glass-card rounded-2xl p-6 mb-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-5">
          {[
            ['ipc_section', 'IPC Section (e.g. 302)'],
            ['crpc_section', 'CrPC Section (e.g. 161)'],
            ['court_level', 'Court Level (e.g. Supreme Court)'],
            ['keyword', 'Keyword or legal issue'],
          ].map(([key, placeholder]) => (
            <input
              key={key}
              placeholder={placeholder}
              className="glass-input rounded-lg px-4 py-2.5 text-sm placeholder-slate-500"
              value={filters[key]}
              onChange={(e) => setFilters((f) => ({ ...f, [key]: e.target.value }))}
            />
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-white/10">
          <div className="flex flex-wrap gap-2">
            {['acquittal', 'conviction', 'appeal_allowed', 'appeal_dismissed'].map((v) => {
              const active = filters.verdict_type === v
              return (
                <button
                  key={v}
                  onClick={() => setFilters((f) => ({ ...f, verdict_type: active ? '' : v }))}
                  className={`px-3 py-1.5 rounded-lg text-xs capitalize transition cursor-pointer border ${
                    active
                      ? 'bg-sky-500/15 text-sky-300 border-sky-500/40 font-medium'
                      : 'bg-white/5 text-slate-400 border-white/10 hover:text-slate-200 hover:bg-white/10'
                  }`}
                >
                  {v.replace('_', ' ')}
                </button>
              )
            })}
          </div>

          <button
            onClick={search}
            className="bg-slate-100 hover:bg-white text-slate-950 font-medium px-5 py-2.5 rounded-lg flex items-center gap-2 text-sm transition cursor-pointer"
          >
            <Search size={15} /> Search Cases
          </button>
        </div>
      </div>

      {searched && (
        <div className="space-y-3">
          <p className="font-mono-legal text-slate-500 text-xs uppercase tracking-wider">
            {results.length} {results.length === 1 ? 'case' : 'cases'} matched
          </p>
          {results.map((r, i) => (
            <div
              key={i}
              onClick={() => navigate(`/analysis/${r.id}`)}
              className="glass-card rounded-xl p-5 cursor-pointer hover:border-white/20 transition group"
            >
              <div className="flex justify-between items-start gap-4">
                <div className="flex items-center gap-2.5 min-w-0">
                  <FileText size={16} className="text-sky-400 shrink-0" />
                  <p className="text-slate-100 font-medium truncate group-hover:text-white">
                    {r.filename}
                  </p>
                </div>
                <span
                  className={`font-mono-legal text-[11px] uppercase px-2.5 py-0.5 rounded-full border shrink-0 ${
                    r.verdict_type === 'acquittal'
                      ? 'bg-emerald-950/60 text-emerald-300 border-emerald-800/50'
                      : 'bg-rose-950/60 text-rose-300 border-rose-800/50'
                  }`}
                >
                  {r.verdict_type?.replace('_', ' ')}
                </span>
              </div>
              <p className="text-slate-500 text-xs mt-1.5">{r.court}</p>
              <p className="text-slate-400 text-sm mt-2 line-clamp-2 leading-relaxed">
                {r.issue}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}