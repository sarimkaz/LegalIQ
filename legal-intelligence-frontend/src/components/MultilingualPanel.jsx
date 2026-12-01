import { useState } from 'react'
import { translateCase } from '../services/api'
import { Languages, Loader2 } from 'lucide-react'

const LANGUAGES = ['Hindi', 'Marathi', 'Tamil', 'Telugu', 'Kannada', 'Gujarati']

export default function MultilingualPanel({ caseId }) {
  const [lang, setLang] = useState('')
  const [translated, setTranslated] = useState(null)
  const [loading, setLoading] = useState(false)

  const translate = () => {
    if (!lang) return
    setLoading(true)
    translateCase(caseId, lang.toLowerCase())
      .then(({ data }) => setTranslated(data.translation))
      .finally(() => setLoading(false))
  }

  return (
    <div className="space-y-5">
      <div className="glass-card rounded-2xl p-5">
        <h3 className="font-mono-legal text-sky-400/90 font-medium mb-4 text-xs uppercase tracking-widest flex items-center gap-2">
          <Languages size={15} /> Multilingual Summary
        </h3>
        <div className="flex flex-wrap gap-2 mb-4">
          {LANGUAGES.map((l) => (
            <button
              key={l}
              onClick={() => setLang(l)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition border cursor-pointer ${
                lang === l
                  ? 'bg-sky-500/15 text-sky-300 border-sky-500/40'
                  : 'bg-white/5 text-slate-400 border-white/10 hover:text-slate-200'
              }`}
            >
              {l}
            </button>
          ))}
        </div>
        <button
          onClick={translate}
          disabled={!lang || loading}
          className="bg-slate-100 hover:bg-white disabled:opacity-50 text-slate-950 font-medium px-4 py-2 rounded-lg text-sm flex items-center gap-2 transition cursor-pointer"
        >
          {loading && <Loader2 size={14} className="animate-spin" />}
          {loading ? 'Translating...' : `Translate to ${lang || 'Language'}`}
        </button>
      </div>

      {translated && (
        <div className="space-y-3">
          {[
            ['Headnote', translated.headnote],
            ['Plain Summary', translated.plain_summary],
            ['Verdict', translated.verdict_summary],
          ].map(([title, text]) => (
            <div key={title} className="glass-card rounded-xl p-4">
              <h4 className="font-mono-legal text-sky-400/90 text-[11px] uppercase tracking-widest mb-2">
                {title}
              </h4>
              <p className="text-slate-300 text-sm leading-relaxed">{text}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}