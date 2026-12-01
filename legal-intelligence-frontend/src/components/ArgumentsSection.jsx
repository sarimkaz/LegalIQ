export default function ArgumentsSection({ card, onParaClick }) {
  const petitioner = typeof card?.petitioner_args === 'string' ? JSON.parse(card.petitioner_args) : (card?.petitioner_args || [])
  const respondent = typeof card?.respondent_args === 'string' ? JSON.parse(card.respondent_args) : (card?.respondent_args || [])
  const findings = typeof card?.court_findings === 'string' ? JSON.parse(card.court_findings) : (card?.court_findings || [])

  const ArgCard = ({ args, label, count }) => (
    <div className="glass-card rounded-2xl p-5">
      <div className="flex items-center justify-between border-b border-white/10 pb-3 mb-4">
        <h3 className="font-mono-legal text-sky-400/90 font-medium text-xs uppercase tracking-widest">
          {label} Arguments
        </h3>
        <span className="font-mono-legal text-slate-500 text-[11px]">{count} extracted</span>
      </div>

      <div className="space-y-4">
        {args.map((arg, i) => {
          const argumentText = typeof arg === 'string' ? arg : arg.argument
          const paraRefs = typeof arg === 'object' ? arg.paragraph_refs : []

          return (
            <div key={i} className={i > 0 ? 'pt-4 border-t border-white/5' : ''}>
              <p className="text-slate-200 text-sm leading-relaxed">
                <span className="font-mono-legal text-slate-500 text-xs mr-2.5">
                  {String(i + 1).padStart(2, '0')}.
                </span>
                {argumentText}
              </p>

              {paraRefs?.length > 0 && (
                <div className="mt-3 flex flex-wrap items-center gap-1.5">
                  <span className="text-slate-500 text-[11px] mr-1">Source:</span>
                  {paraRefs.map((p) => (
                    <button
                      key={p}
                      onClick={() => onParaClick(parseInt(p))}
                      className="font-mono-legal text-[11px] bg-sky-500/10 text-sky-300 border border-sky-500/30 px-2 py-0.5 rounded hover:bg-sky-500/20 transition cursor-pointer"
                    >
                      ¶{p}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )
        })}

        {args.length === 0 && (
          <p className="text-slate-500 text-sm">No arguments extracted.</p>
        )}
      </div>
    </div>
  )

  return (
    <div className="space-y-5">
      <ArgCard args={petitioner} label="Petitioner" count={petitioner.length} />
      <ArgCard args={respondent} label="Respondent" count={respondent.length} />
      <ArgCard args={findings} label="Court Findings" count={findings.length} />
    </div>
  )
}