import { useState, useEffect } from 'react'
import CaseCard from './CaseCard'
import { GripVertical } from 'lucide-react'
import { Panel, Group as PanelGroup, Separator as PanelResizeHandle } from 'react-resizable-panels'

export default function SideBySideViewer({ caseData, caseId }) {
  const [highlightPara, setHighlightPara] = useState(null)

  useEffect(() => {
    if (highlightPara !== null) {
      const timer = setTimeout(() => setHighlightPara(null), 4000)
      return () => clearTimeout(timer)
    }
  }, [highlightPara])

  return (
    <div className="h-[calc(100vh-64px)] w-full overflow-hidden p-3">
      <PanelGroup direction="horizontal">
        {/* LEFT — Original Judgment Text */}
        <Panel defaultSize={40} minSize={25} collapsible={true}>
          <div className="h-full glass-card rounded-2xl flex flex-col overflow-hidden mr-1">
            <div className="px-5 py-3.5 flex items-center justify-between border-b border-white/10 bg-slate-950/50">
              <div className="flex items-center">
                <div className="w-1 h-4 bg-sky-400 rounded-full mr-3" />
                <span className="font-mono-legal text-slate-200 font-medium text-[11px] uppercase tracking-[0.18em]">
                  Original Judgment File
                </span>
              </div>

              {highlightPara !== null && (
                <span className="font-mono-legal text-[10px] text-sky-300 bg-sky-500/15 px-2.5 py-0.5 rounded-full border border-sky-500/30">
                  ¶ {highlightPara}
                </span>
              )}
            </div>

            <div className="flex-1 overflow-auto p-6 scroll-smooth">
              {caseData.case?.raw_text?.split('\n').map((line, i) => {
                const isHighlighted = highlightPara === i
                return (
                  <p
                    key={i}
                    id={`para-${i}`}
                    className={`mb-2 py-1.5 px-3.5 rounded-lg text-[14px] leading-relaxed transition-all duration-300 border-l-2 ${
                      isHighlighted
                        ? 'bg-sky-500/15 border-sky-400 text-slate-100'
                        : 'border-transparent text-slate-300 hover:bg-white/[0.03]'
                    }`}
                  >
                    {line.trim() === '' ? <br /> : line}
                  </p>
                )
              })}
            </div>
          </div>
        </Panel>

        {/* DRAGGABLE DIVIDER */}
        <PanelResizeHandle className="w-3 flex flex-col justify-center items-center cursor-col-resize group z-10 mx-0.5">
          <div className="h-10 w-1.5 bg-white/10 rounded-full flex items-center justify-center group-hover:bg-sky-400/60 group-active:bg-sky-400 transition-colors">
            <GripVertical size={10} className="text-slate-400 group-hover:text-white" />
          </div>
        </PanelResizeHandle>

        {/* RIGHT — Case Intelligence Workspace */}
        <Panel defaultSize={60} minSize={30}>
          <div className="h-full glass-card rounded-2xl flex flex-col overflow-hidden ml-1">
            <div className="px-5 py-3.5 flex items-center border-b border-white/10 bg-slate-950/50">
              <div className="w-1 h-4 bg-emerald-400 rounded-full mr-3" />
              <span className="font-mono-legal text-slate-200 font-medium text-[11px] uppercase tracking-[0.18em]">
                Intelligence Workspace
              </span>
            </div>

            <div className="flex-1 overflow-hidden">
              <CaseCard
                caseData={caseData}
                caseId={caseId}
                onParaClick={(para) => {
                  const targetId = Number(para)
                  setHighlightPara(targetId)
                  const target = document.getElementById(`para-${targetId}`)
                  if (target) {
                    target.scrollIntoView({ behavior: 'smooth', block: 'center' })
                  }
                }}
              />
            </div>
          </div>
        </Panel>
      </PanelGroup>
    </div>
  )
}