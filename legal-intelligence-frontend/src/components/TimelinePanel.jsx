export default function TimelinePanel({ card }) {
  let timeline = []
  try {
    timeline =
      typeof card?.timeline === 'string'
        ? JSON.parse(card.timeline)
        : card?.timeline || []
  } catch (e) {
    console.warn('Timeline data was truncated or malformed, falling back to empty array.', e)
    timeline = []
  }

  if (!timeline.length) {
    return (
      <div className="glass-card rounded-2xl p-6 text-center text-slate-500 text-sm">
        No timeline data extracted.
      </div>
    )
  }

  return (
    <div className="glass-card rounded-2xl p-5">
      <h3 className="font-mono-legal text-sky-400/90 font-medium mb-6 text-xs uppercase tracking-widest">
        Case Timeline
      </h3>
      <div className="relative">
        <div className="absolute left-3.5 top-1 bottom-1 w-px bg-white/10" />
        <div className="space-y-6">
          {timeline.map((item, i) => (
            <div key={i} className="flex gap-4 relative">
              <div className="w-7 h-7 rounded-full bg-slate-900 border border-sky-500/40 flex items-center justify-center font-mono-legal text-sky-300 text-[11px] z-10 shrink-0">
                {i + 1}
              </div>
              <div className="pb-1">
                <p className="text-slate-200 font-medium text-sm leading-relaxed">{item.event}</p>
                <p className="font-mono-legal text-slate-500 text-xs mt-1">
                  {item.date || 'Date not specified'}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}