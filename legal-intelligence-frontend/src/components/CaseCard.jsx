import { useState } from 'react'
import IssueSection from './IssueSection'
import ArgumentsSection from './ArgumentsSection'
import LawsSection from './LawsSection'
import PrecedentsSection from './PrecedentsSection'
import SummarySection from './SummarySection'
import ConfidenceLayer from './ConfidenceLayer'
import PredictivePanel from './PredictivePanel'
import TimelinePanel from './TimelinePanel'
import SimilarCases from './SimilarCases'
import CitationGraph from './CitationGraph'
import DraftAssistant from './DraftAssistant'
import MultilingualPanel from './MultilingualPanel'
import ContradictionPanel from './ContradictionPanel'
import LegalBot from './LegalBot'

const TABS = [
  { key: 'overview', label: 'Overview' },
  { key: 'arguments', label: 'Arguments' },
  { key: 'laws', label: 'Laws' },
  { key: 'precedents', label: 'Precedents' },
  { key: 'graph', label: 'Citation Graph' },
  { key: 'predict', label: 'Predict' },
  { key: 'timeline', label: 'Timeline' },
  { key: 'draft', label: 'Draft' },
  { key: 'similar', label: 'Similar' },
  { key: 'translate', label: 'Translate' },
  { key: 'bot', label: 'LAWbot' },
]

export default function CaseCard({ caseData, caseId, onParaClick }) {
  const [activeTab, setActiveTab] = useState('overview')
  const { card, laws, precedents } = caseData

  return (
    <div className="flex flex-col h-full bg-transparent">
      {/* Tab Bar */}
      <div className="flex overflow-x-auto border-b border-white/10 bg-slate-950/70 backdrop-blur-md px-2 shrink-0">
        {TABS.map((t) => (
          <button
            key={t.key}
            onClick={() => setActiveTab(t.key)}
            className={`px-3.5 py-3 text-[11px] uppercase tracking-[0.14em] whitespace-nowrap font-medium transition border-b-2 cursor-pointer ${
              activeTab === t.key
                ? 'border-sky-400 text-slate-100 bg-white/[0.04]'
                : 'border-transparent text-slate-500 hover:text-slate-300 hover:bg-white/[0.02]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Scrollable Workspace */}
      <div className="flex-1 overflow-auto">
        <ConfidenceLayer card={card} />

        <div className="p-5">
          {activeTab === 'overview' && (
            <div className="space-y-6">
              <IssueSection card={card} caseData={caseData} onParaClick={onParaClick} />
              <ContradictionPanel card={card} />
              <SummarySection card={card} />
            </div>
          )}
          {activeTab === 'arguments' && <ArgumentsSection card={card} onParaClick={onParaClick} />}
          {activeTab === 'laws' && <LawsSection laws={laws} onParaClick={onParaClick} />}
          {activeTab === 'precedents' && <PrecedentsSection precedents={precedents} onParaClick={onParaClick} />}
          {activeTab === 'graph' && <CitationGraph caseId={caseId} />}
          {activeTab === 'predict' && <PredictivePanel caseId={caseId} />}
          {activeTab === 'timeline' && <TimelinePanel card={card} />}
          {activeTab === 'draft' && <DraftAssistant caseId={caseId} />}
          {activeTab === 'similar' && <SimilarCases caseId={caseId} />}
          {activeTab === 'translate' && <MultilingualPanel caseId={caseId} card={card} />}
          {activeTab === 'bot' && <LegalBot caseId={caseId} />}
        </div>
      </div>
    </div>
  )
}