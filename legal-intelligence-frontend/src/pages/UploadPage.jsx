import { useState, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { uploadJudgment } from '../services/api'
import { Upload, FileText, CheckCircle2, Loader2, ArrowRight, Scale } from 'lucide-react'
import toast from 'react-hot-toast'

const STEPS = [
  'Uploading judgment PDF',
  'Extracting raw document text',
  'Identifying legal issues',
  'Parsing petitioner & respondent arguments',
  'Mapping IPC, CrPC & statutory sections',
  'Extracting cited precedents',
  'Generating structured summary',
  'Assembling Case Intelligence Card',
]

export default function UploadPage() {
  const [file, setFile] = useState(null)
  const [dragging, setDragging] = useState(false)
  const [processing, setProcessing] = useState(false)
  const [currentStep, setCurrentStep] = useState(0)
  const navigate = useNavigate()

  const onDrop = useCallback((e) => {
    e.preventDefault()
    setDragging(false)
    const f = e.dataTransfer?.files[0] || e.target.files[0]
    if (f?.type === 'application/pdf') setFile(f)
    else toast.error('Please upload a PDF file')
  }, [])

  const simulateSteps = async () => {
    for (let i = 0; i < STEPS.length; i++) {
      setCurrentStep(i)
      await new Promise((r) => setTimeout(r, 800))
    }
  }

  const handleUpload = async () => {
    if (!file) return toast.error('Please select a PDF first')
    setProcessing(true)
    const stepInterval = simulateSteps()
    try {
      const formData = new FormData()
      formData.append('file', file)
      const { data } = await uploadJudgment(formData)
      await stepInterval
      toast.success('Case Intelligence Card ready')
      navigate(`/analysis/${data.case_id}`)
    } catch (err) {
      toast.error('Processing failed. Check backend connection.')
      setProcessing(false)
    }
  }

  return (
    <div className="relative min-h-[calc(100vh-64px)] w-full overflow-hidden">
      {/* Translucent Background Image Layer */}
      <img
        src="/Legal-Service-Plan.jpeg"
        alt=""
        className="pointer-events-none fixed inset-0 w-full h-full object-cover object-center z-0 grayscale"
        style={{ opacity: 0.14 }}
      />
      {/* Soft Vignette Overlay */}
      <div className="pointer-events-none fixed inset-0 z-0 bg-gradient-to-b from-slate-950/60 via-transparent to-slate-950/90" />

      {/* Main Content */}
      <div className="relative z-10 max-w-2xl mx-auto px-6 py-16">
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-xs text-slate-400 mb-4 backdrop-blur-md">
            <Scale size={13} className="text-sky-400" />
            <span>Indian Court Judgment Analysis</span>
          </div>
          <h1 className="font-serif-legal text-4xl font-semibold text-slate-100 tracking-tight mb-3">
            Upload Case Judgment
          </h1>
          <p className="text-slate-400 text-base max-w-lg mx-auto">
            Submit a court judgment PDF to generate a structured Case Intelligence Card with mapped statutes, arguments, and precedents.
          </p>
        </div>

        {/* Drop Zone */}
        {!processing && (
          <div
            onDrop={onDrop}
            onDragOver={(e) => { e.preventDefault(); setDragging(true) }}
            onDragLeave={() => setDragging(false)}
            className={`glass-card rounded-2xl p-14 text-center transition-all border-dashed border-2 ${
              dragging
                ? 'border-sky-400/70 bg-sky-500/10'
                : 'border-white/15 hover:border-white/25'
            }`}
          >
            <div className="w-12 h-12 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center mx-auto mb-5 text-sky-400">
              <Upload size={22} strokeWidth={1.8} />
            </div>
            <p className="text-slate-200 text-base font-medium mb-1">
              Drag and drop a judgment PDF here
            </p>
            <p className="text-slate-500 text-xs mb-6">
              Supports Supreme Court & High Court PDFs
            </p>
            <label className="inline-flex items-center cursor-pointer bg-slate-100 hover:bg-white text-slate-950 font-medium text-sm px-5 py-2.5 rounded-lg transition">
              Browse Files
              <input type="file" accept=".pdf" className="hidden" onChange={onDrop} />
            </label>
          </div>
        )}

        {/* Selected File */}
        {file && !processing && (
          <div className="mt-4 glass-card rounded-xl p-4 flex items-center justify-between">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-9 h-9 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center text-sky-400 shrink-0">
                <FileText size={18} />
              </div>
              <div className="min-w-0">
                <p className="text-slate-200 text-sm font-medium truncate">{file.name}</p>
                <p className="font-mono-legal text-slate-500 text-xs">
                  {(file.size / 1024 / 1024).toFixed(2)} MB
                </p>
              </div>
            </div>
            <button
              onClick={handleUpload}
              className="bg-slate-100 hover:bg-white text-slate-950 font-medium px-4 py-2 rounded-lg text-sm flex items-center gap-1.5 transition cursor-pointer shrink-0"
            >
              Analyze <ArrowRight size={15} />
            </button>
          </div>
        )}

        {/* Processing Stepper */}
        {processing && (
          <div className="mt-6 glass-card rounded-2xl p-8">
            <div className="flex items-center justify-between border-b border-white/10 pb-4 mb-6">
              <h3 className="font-serif-legal text-lg font-medium text-slate-100">
                Running Intelligence Pipeline
              </h3>
              <span className="font-mono-legal text-xs text-slate-400">
                {currentStep + 1} / {STEPS.length}
              </span>
            </div>
            <div className="space-y-3.5">
              {STEPS.map((label, i) => {
                const done = i < currentStep
                const active = i === currentStep
                return (
                  <div key={i} className="flex items-center gap-3.5">
                    <div
                      className={`w-7 h-7 rounded-full flex items-center justify-center border text-xs shrink-0 transition ${
                        done
                          ? 'bg-emerald-950/70 border-emerald-700/60 text-emerald-300'
                          : active
                          ? 'bg-sky-950/70 border-sky-500/50 text-sky-300'
                          : 'bg-slate-900/60 border-white/10 text-slate-600'
                      }`}
                    >
                      {done ? (
                        <CheckCircle2 size={14} />
                      ) : active ? (
                        <Loader2 size={14} className="animate-spin" />
                      ) : (
                        <span className="font-mono-legal text-[11px]">{i + 1}</span>
                      )}
                    </div>
                    <span
                      className={`text-sm ${
                        done
                          ? 'text-slate-300'
                          : active
                          ? 'text-slate-100 font-medium'
                          : 'text-slate-600'
                      }`}
                    >
                      {label}
                    </span>
                  </div>
                )
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}