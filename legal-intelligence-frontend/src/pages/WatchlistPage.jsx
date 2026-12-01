import { useState, useEffect } from 'react'
import { createWatchlist, getWatchlist } from '../services/api'
import { Bell, Plus } from 'lucide-react'
import toast from 'react-hot-toast'

export default function WatchlistPage() {
  const [alerts, setAlerts] = useState([])
  const [form, setForm] = useState({ alert_type: 'IPC', alert_value: '' })
  const USER_ID = 'user_001'

  useEffect(() => {
    getWatchlist(USER_ID).then(({ data }) => setAlerts(data.alerts))
  }, [])

  const addAlert = () => {
    if (!form.alert_value) return toast.error('Enter a section or keyword')
    createWatchlist({ user_id: USER_ID, ...form }).then(() => {
      toast.success(`Alert set for ${form.alert_type} ${form.alert_value}`)
      setAlerts((a) => [...a, { ...form, id: Date.now() }])
      setForm((f) => ({ ...f, alert_value: '' }))
    })
  }

  return (
    <div className="max-w-2xl mx-auto px-6 py-12">
      <div className="mb-8">
        <h1 className="font-serif-legal text-3xl font-semibold text-slate-100 tracking-tight">
          Legal Alert Watchlist
        </h1>
        <p className="text-slate-400 text-sm mt-1">
          Track specific statutes or keywords to receive alerts when matching judgments are indexed.
        </p>
      </div>

      <div className="glass-card rounded-2xl p-6 mb-8">
        <div className="flex flex-col sm:flex-row gap-3">
          <select
            className="glass-input rounded-lg px-3 py-2.5 text-sm text-slate-200"
            value={form.alert_type}
            onChange={(e) => setForm((f) => ({ ...f, alert_type: e.target.value }))}
          >
            <option value="IPC" className="bg-slate-900">IPC</option>
            <option value="CrPC" className="bg-slate-900">CrPC</option>
            <option value="Constitution" className="bg-slate-900">Constitution</option>
            <option value="keyword" className="bg-slate-900">Keyword</option>
          </select>
          <input
            placeholder="e.g. 420 or Article 21"
            className="flex-1 glass-input rounded-lg px-4 py-2.5 text-sm placeholder-slate-500"
            value={form.alert_value}
            onChange={(e) => setForm((f) => ({ ...f, alert_value: e.target.value }))}
          />
          <button
            onClick={addAlert}
            className="bg-slate-100 hover:bg-white text-slate-950 font-medium px-4 py-2.5 rounded-lg flex items-center justify-center gap-1.5 text-sm transition cursor-pointer"
          >
            <Plus size={15} /> Add Alert
          </button>
        </div>
      </div>

      <div className="space-y-3">
        {alerts.map((a, i) => (
          <div
            key={a.id || i}
            className="glass-card rounded-xl p-4 flex items-center justify-between"
          >
            <div className="flex items-center gap-3.5">
              <div className="w-9 h-9 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center text-sky-400">
                <Bell size={16} />
              </div>
              <div>
                <span className="font-mono-legal text-slate-500 text-[11px] uppercase tracking-wider">
                  {a.alert_type}
                </span>
                <p className="text-slate-100 text-sm font-medium">{a.alert_value}</p>
              </div>
            </div>
            <span className="font-mono-legal text-[11px] uppercase text-emerald-300 bg-emerald-950/60 border border-emerald-800/50 px-2.5 py-0.5 rounded-full">
              Active
            </span>
          </div>
        ))}
        {alerts.length === 0 && (
          <div className="glass-card rounded-xl p-8 text-center">
            <p className="text-slate-500 text-sm">No active alerts configured yet.</p>
          </div>
        )}
      </div>
    </div>
  )
}