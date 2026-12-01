export default function LawsSection({ laws, onParaClick }) {
  const grouped = laws.reduce((acc, l) => {
    if (!acc[l.law_type]) acc[l.law_type] = []
    acc[l.law_type].push(l)
    return acc
  }, {})

  const accents = {
    IPC: { title: 'text-rose-300', card: 'border-rose-800/40 bg-rose-950/20 hover:border-rose-700/60' },
    CrPC: { title: 'text-sky-300', card: 'border-sky-800/40 bg-sky-950/20 hover:border-sky-700/60' },
    Constitution: { title: 'text-emerald-300', card: 'border-emerald-800/40 bg-emerald-950/20 hover:border-emerald-700/60' },
    Other: { title: 'text-slate-300', card: 'border-white/10 bg-white/[0.02] hover:border-white/20' },
  }

  return (
    <div className="space-y-5">
      {Object.entries(grouped).map(([type, sections]) => {
        const style = accents[type] || accents.Other
        return (
          <div key={type} className="glass-card rounded-2xl p-5">
            <h3 className={`font-mono-legal font-medium mb-4 text-xs uppercase tracking-widest ${style.title}`}>
              {type} Sections
            </h3>
            <div className="flex flex-col gap-3">
              {sections.map((s, i) => (
                <div
                  key={i}
                  className={`border rounded-xl px-4 py-3 cursor-pointer transition ${style.card}`}
                  onClick={() => onParaClick(parseInt(s.paragraph_ref?.[1] || 0))}
                  title="Click to jump to paragraph"
                >
                  <div className={`font-mono-legal font-medium text-sm mb-1 ${style.title}`}>
                    {type === 'Constitution' ? 'Art.' : 'S.'} {s.section}
                  </div>
                  <div className="text-slate-300 text-xs leading-relaxed">
                    {s.description}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )
      })}
      {laws.length === 0 && (
        <div className="glass-card rounded-2xl p-6 text-center text-slate-500 text-sm">
          No statutory sections extracted.
        </div>
      )}
    </div>
  )
}