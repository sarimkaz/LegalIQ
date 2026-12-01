import { useState } from 'react'
import { predictOutcome } from '../services/api'
import { Target, Loader2, AlertTriangle } from 'lucide-react'

export default function PredictivePanel({ caseId }) {
  const [prediction, setPrediction] = useState(null)
  const [loading, setLoading] = useState(false)

  const load = () => {
    setLoading(true)
    predictOutcome(caseId)
      .then(({ data }) => setPrediction(data.prediction))
      .finally(() => setLoading(false))
  }

  const Meter = ({ label, value, textClass, barColor }) => (
    <div className="glass-card rounded-xl p-4 text-center">
      <div className={`font-mono-legal text-3xl font-semibold ${textClass}`}>{value}%</div>
      <div className="text-slate-400 text-xs mt-1">{label}</div>
      <div className="mt-3 bg-white/5 rounded-full h-1.5 overflow-hidden">
        <div
          className="h-1.5 rounded-full transition-all duration-500"
          style={{ width: `${value}%`, backgroundColor: barColor }}
        />
      </div>
    </div>
  )

  return (
    <div className="space-y-5">
      <div className="glass-card rounded-2xl p-5">
        <h3 className="font-mono-legal text-sky-400/90 font-medium mb-2 text-xs uppercase tracking-widest">
          Predictive Legal Analytics
        </h3>
        <p className="text-slate-400 text-xs mb-4 leading-relaxed">
          AI-estimated outcome probabilities based on case features, cited statutes, and historical judicial patterns.
        </p>
        {!prediction && (
          <button
            onClick={load}
            disabled={loading}
            className="bg-slate-100 hover:bg-white disabled:opacity-50 text-slate-950 font-medium px-4 py-2 rounded-lg text-sm flex items-center gap-2 transition cursor-pointer"
          >
            {loading ? <Loader2 size={15} className="animate-spin" /> : <Target size={15} />}
            {loading ? 'Running Model...' : 'Run Prediction'}
          </button>
        )}
      </div>

      {prediction && (
        <>
          <div className="grid grid-cols-2 gap-3">
            <Meter
              label="Conviction Likelihood"
              value={prediction.conviction_likelihood}
              textClass="text-rose-300"
              barColor="#fb7185"
            />
            <Meter
              label="Acquittal Likelihood"
              value={prediction.acquittal_likelihood}
              textClass="text-emerald-300"
              barColor="#34d399"
            />
            <Meter
              label="Bail Possibility"
              value={prediction.bail_possibility}
              textClass="text-sky-300"
              barColor="#38bdf8"
            />
            <Meter
              label="Appeal Success"
              value={prediction.appeal_success_likelihood}
              textClass="text-slate-200"
              barColor="#94a3b8"
            />
          </div>

          <div className="glass-card rounded-2xl p-5">
            <h4 className="font-mono-legal text-sky-400/90 text-xs uppercase tracking-widest mb-3">
              Key Factors
            </h4>
            <ul className="space-y-2">
              {prediction.key_factors?.map((f, i) => (
                <li key={i} className="text-slate-300 text-sm flex gap-2.5 leading-relaxed">
                  <span className="text-sky-400 mt-0.5">•</span>
                  <span>{f}</span>
                </li>
              ))}
            </ul>
          </div>

          {prediction.disclaimer && (
            <div className="bg-white/[0.03] border border-white/10 rounded-xl p-4 text-xs text-slate-400 flex items-start gap-2.5 leading-relaxed">
              <AlertTriangle size={14} className="text-slate-400 shrink-0 mt-0.5" />
              <span>{prediction.disclaimer}</span>
            </div>
          )}
        </>
      )}
    </div>
  )
}