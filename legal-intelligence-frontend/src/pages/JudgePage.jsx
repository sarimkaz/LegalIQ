import { useState, useEffect } from 'react'
import { useParams } from 'react-router-dom'
import { getJudge } from '../services/api'
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts'
import { Gavel, TrendingUp } from 'lucide-react'

export default function JudgePage() {
  const { name } = useParams()
  const [data, setData] = useState(null)

  useEffect(() => {
    getJudge(name).then(({ data }) => setData(data))
  }, [name])

  if (!data) {
    return (
      <div className="p-16 text-center font-serif-legal italic text-slate-400 animate-pulse">
        Loading judicial profile...
      </div>
    )
  }

  const chartData = [
    { name: 'Convictions', value: data.judge.conviction_count, color: '#fb7185' },
    { name: 'Acquittals', value: data.judge.acquittal_count, color: '#34d399' },
    { name: 'Bail Granted', value: data.judge.bail_granted, color: '#38bdf8' },
  ]

  return (
    <div className="max-w-5xl mx-auto px-6 py-12 space-y-8">
      <div className="flex items-center gap-4 border-b border-white/10 pb-6">
        <div className="w-14 h-14 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center text-sky-400">
          <Gavel size={26} strokeWidth={1.7} />
        </div>
        <div>
          <h1 className="font-serif-legal text-3xl font-semibold text-slate-100">
            {name}
          </h1>
          <p className="font-mono-legal text-slate-500 text-xs uppercase tracking-widest mt-1">
            {data.judge.total_cases} Cases Analyzed
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="glass-card p-6 rounded-2xl">
          <p className="font-mono-legal text-slate-500 text-xs uppercase tracking-wider mb-2">
            Conviction Rate
          </p>
          <p className="font-mono-legal text-4xl font-semibold text-rose-300">
            {data.judge.conviction_rate}%
          </p>
        </div>

        <div className="glass-card p-6 rounded-2xl">
          <p className="font-mono-legal text-slate-500 text-xs uppercase tracking-wider mb-2">
            Acquittal Rate
          </p>
          <p className="font-mono-legal text-4xl font-semibold text-emerald-300">
            {data.judge.acquittal_rate}%
          </p>
        </div>

        <div className="glass-card p-4 rounded-2xl flex items-center justify-center">
          <ResponsiveContainer width="100%" height={110}>
            <PieChart>
              <Pie
                data={chartData}
                innerRadius={32}
                outerRadius={46}
                paddingAngle={4}
                dataKey="value"
                stroke="none"
              >
                {chartData.map((entry, i) => (
                  <Cell key={i} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  backgroundColor: '#0f172a',
                  border: '1px solid rgba(255,255,255,0.1)',
                  borderRadius: '8px',
                  fontSize: '12px',
                  color: '#f1f5f9',
                }}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="glass-card rounded-2xl p-6 md:p-8">
        <h3 className="font-serif-legal text-xl font-medium text-slate-100 mb-6 flex items-center gap-2">
          <TrendingUp size={18} className="text-sky-400" /> Recent Ruling Pattern
        </h3>
        <div className="space-y-3">
          {data.recent_cases.map((c, i) => (
            <div
              key={i}
              className="flex items-center justify-between gap-4 p-4 rounded-xl bg-slate-950/60 border border-white/10"
            >
              <div className="min-w-0">
                <p className="text-sm font-medium text-slate-200">{c.issue}</p>
                <p className="text-xs text-slate-500 mt-1">{c.court}</p>
              </div>
              <span
                className={`font-mono-legal text-[11px] px-2.5 py-0.5 rounded-full border uppercase shrink-0 ${
                  c.verdict_type === 'conviction'
                    ? 'text-rose-300 border-rose-800/50 bg-rose-950/60'
                    : 'text-emerald-300 border-emerald-800/50 bg-emerald-950/60'
                }`}
              >
                {c.verdict_type}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}