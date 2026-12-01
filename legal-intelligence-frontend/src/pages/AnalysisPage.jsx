import { useState, useEffect } from 'react'
import { useParams } from 'react-router-dom'
import { getCase } from '../services/api'
import SideBySideViewer from '../components/SideBySideViewer'
import { Scale } from 'lucide-react'
import toast from 'react-hot-toast'

export default function AnalysisPage() {
  const { id } = useParams()
  const [caseData, setCaseData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getCase(id)
      .then(({ data }) => setCaseData(data))
      .catch(() => toast.error('Failed to load case data.'))
      .finally(() => setLoading(false))
  }, [id])

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[80vh]">
        <div className="flex space-x-1.5 items-center mb-4">
          <div className="w-1.5 h-6 bg-sky-400/70 rounded-full animate-pulse" />
          <div className="w-1.5 h-8 bg-slate-400 rounded-full animate-pulse delay-75" />
          <div className="w-1.5 h-6 bg-sky-400/70 rounded-full animate-pulse delay-150" />
        </div>
        <p className="font-serif-legal text-slate-400 italic tracking-wide text-sm">
          Retrieving case intelligence dossier...
        </p>
      </div>
    )
  }

  if (!caseData) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[80vh] px-6">
        <div className="glass-card rounded-2xl p-10 text-center max-w-md">
          <div className="w-12 h-12 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center mx-auto mb-4 text-slate-400">
            <Scale size={22} />
          </div>
          <h2 className="font-serif-legal text-slate-200 text-xl font-medium mb-2">
            Document Unavailable
          </h2>
          <p className="text-slate-500 text-sm">
            The requested case file could not be located in the repository.
          </p>
        </div>
      </div>
    )
  }

  return <SideBySideViewer caseData={caseData} caseId={id} />
}