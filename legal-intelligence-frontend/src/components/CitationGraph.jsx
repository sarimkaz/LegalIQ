import { useEffect, useState, useRef, useCallback, useMemo } from 'react'
import ForceGraph2D from 'react-force-graph-2d'
import { getCitations } from '../services/api'
import { X, ArrowLeft } from 'lucide-react'

const USAGE_COLORS = {
  supporting: '#34d399',
  distinguished: '#94a3b8',
  overruled: '#fb7185',
  cited: '#475569',
}

export default function CitationGraph({ caseId }) {
  const [graphData, setGraphData] = useState({ nodes: [], links: [] })
  const [dimensions, setDimensions] = useState({ width: 480, height: 240 })
  const [hoveredNode, setHoveredNode] = useState(null)
  const [selectedNode, setSelectedNode] = useState(null)
  const [highlightType, setHighlightType] = useState(null)

  const containerRef = useRef(null)
  const fgRef = useRef(null)

  useEffect(() => {
    getCitations(caseId)
      .then(({ data }) => {
        setGraphData({
          nodes: (data.nodes || []).map((n) => ({
            ...n,
            id: n.id ?? n.case_id ?? n.label,
          })),
          links: (data.edges || []).map((e) => ({
            source: e.source,
            target: e.target,
            usage: e.usage_type || e.usage || 'cited',
            reason: e.reason || e.description || null,
          })),
        })
      })
      .catch((err) => console.error('Failed to load citation graph:', err))
  }, [caseId])

  useEffect(() => {
    if (!containerRef.current) return
    const el = containerRef.current
    const updateSize = () => {
      setDimensions({ width: el.clientWidth || 480, height: el.clientHeight || 240 })
    }
    updateSize()
    const observer = new ResizeObserver(updateSize)
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  const activeLink = useMemo(() => {
    if (!selectedNode || !graphData.links.length) return null
    return graphData.links.find((link) => {
      const sId = typeof link.source === 'object' ? link.source.id : link.source
      const tId = typeof link.target === 'object' ? link.target.id : link.target
      return sId === selectedNode.id || tId === selectedNode.id
    })
  }, [selectedNode, graphData.links])

  const handleNodeClick = (node) => {
    if (!node) return
    setSelectedNode(node)
    if (fgRef.current && Number.isFinite(node.x) && Number.isFinite(node.y)) {
      fgRef.current.centerAt(node.x, node.y, 400)
      fgRef.current.zoom(2.2, 400)
    }
  }

  const toggleHighlight = (type) => {
    setHighlightType((prev) => (prev === type ? null : type))
  }

  const linkColor = (link) => {
    const base = USAGE_COLORS[link.usage] || USAGE_COLORS.cited
    if (highlightType && link.usage !== highlightType) return 'rgba(100, 116, 139, 0.12)'
    return base
  }

  const getDetailedLegalAnalysis = (usage, isMain, label) => {
    if (isMain) {
      return {
        analysis: 'Primary judgment under review. All subsequent statutory interpretations, evidentiary standards, and holdings branch directly from this decision.',
        actionableTakeaway: "Examine the primary bench's core holdings to build baseline arguments or formulate distinguishing grounds for an appeal.",
      }
    }
    switch (usage) {
      case 'supporting':
        return {
          analysis: `The court relied on ${label} to reinforce its legal reasoning, showing alignment with current objectives.`,
          actionableTakeaway: 'Incorporate this precedent into written submissions to solidify judicial confidence.',
        }
      case 'distinguished':
        return {
          analysis: `Although ${label} was cited, the court noted that the factual scope differs, preventing direct application.`,
          actionableTakeaway: 'Use this distinction to argue why adverse case law cited by opposing counsel lacks binding force.',
        }
      case 'overruled':
        return {
          analysis: `The legal principle established in ${label} has been departed from or invalidated by a superior bench.`,
          actionableTakeaway: 'Flag its overruled status immediately if opposing counsel attempts to rely on it.',
        }
      default:
        return {
          analysis: 'Used to provide foundational statutory interpretation or compliance guidelines within the text.',
          actionableTakeaway: 'Review the statutory definitions invoked here to ensure strict procedural compliance.',
        }
    }
  }

  const nodeCanvasObject = useCallback(
    (node, ctx, globalScale) => {
      if (!Number.isFinite(node.x) || !Number.isFinite(node.y)) return

      const isMain = node.type === 'main'
      const isHovered = hoveredNode && hoveredNode.id === node.id
      const isSelected = selectedNode && selectedNode.id === node.id
      const radius = isMain ? 10 : isHovered || isSelected ? 8 : 6
      const label = node.label || ''
      const fontSize = Math.max(10 / globalScale, 3)

      if (isMain || isHovered || isSelected) {
        const gradient = ctx.createRadialGradient(node.x, node.y, 0, node.x, node.y, radius * 2.5)
        gradient.addColorStop(0, isMain ? 'rgba(56, 189, 248, 0.35)' : 'rgba(148, 163, 184, 0.35)')
        gradient.addColorStop(1, 'rgba(56, 189, 248, 0)')
        ctx.fillStyle = gradient
        ctx.beginPath()
        ctx.arc(node.x, node.y, radius * 2.5, 0, 2 * Math.PI)
        ctx.fill()
      }

      ctx.beginPath()
      ctx.arc(node.x, node.y, radius, 0, 2 * Math.PI)
      ctx.fillStyle = isMain ? '#e2e8f0' : isHovered || isSelected ? '#38bdf8' : '#64748b'
      ctx.fill()
      ctx.lineWidth = isHovered || isSelected ? 2 : 1.2
      ctx.strokeStyle = isMain ? '#38bdf8' : '#94a3b8'
      ctx.stroke()

      if ((globalScale > 1.1 || isHovered || isMain) && label) {
        ctx.font = `${isHovered || isMain ? '600 ' : ''}${fontSize}px Inter, sans-serif`
        ctx.textAlign = 'center'
        ctx.textBaseline = 'top'
        ctx.fillStyle = 'rgba(226, 232, 240, 0.9)'
        const truncated = label.length > 22 ? label.slice(0, 22) + '…' : label
        ctx.fillText(truncated, node.x, node.y + radius + 2)
      }
    },
    [hoveredNode, selectedNode]
  )

  const details = selectedNode
    ? getDetailedLegalAnalysis(activeLink?.usage, selectedNode.type === 'main', selectedNode.label)
    : null

  return (
    <div className="glass-card rounded-2xl overflow-hidden flex flex-col h-full min-h-[480px]">
      {/* Header */}
      <div className="p-4 border-b border-white/10 shrink-0 flex items-center justify-between flex-wrap gap-2">
        <div>
          <h3 className="font-mono-legal text-sky-400/90 font-medium text-xs uppercase tracking-widest">
            Citation Network Graph
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">Select any node to inspect judicial treatment</p>
        </div>
        <div className="flex gap-1.5 text-xs">
          {Object.entries(USAGE_COLORS)
            .filter(([k]) => k !== 'cited')
            .map(([type, color]) => (
              <button
                key={type}
                onClick={() => toggleHighlight(type)}
                className={`px-2.5 py-1 rounded-lg border transition flex items-center gap-1.5 cursor-pointer ${
                  highlightType === type
                    ? 'bg-white/10 border-white/20 text-slate-100'
                    : 'border-white/10 text-slate-400 hover:text-slate-200 hover:bg-white/5'
                }`}
              >
                <span className="w-2 h-2 rounded-full" style={{ backgroundColor: color }} />
                <span className="capitalize">{type}</span>
              </button>
            ))}
        </div>
      </div>

      {/* Graph Canvas */}
      <div
        ref={containerRef}
        className={`relative w-full bg-slate-950/90 transition-all duration-300 ${
          selectedNode ? 'h-[220px] shrink-0 border-b border-white/10' : 'flex-1'
        }`}
      >
        <ForceGraph2D
          ref={fgRef}
          graphData={graphData}
          width={dimensions.width || 480}
          height={selectedNode ? 220 : dimensions.height || 340}
          backgroundColor="#020617"
          nodeLabel={null}
          linkColor={linkColor}
          linkWidth={1.5}
          linkDirectionalArrowLength={4}
          linkDirectionalArrowRelPos={1}
          linkDirectionalParticles={(link) => (link.usage === 'supporting' ? 2 : 0)}
          linkDirectionalParticleWidth={2}
          linkDirectionalParticleColor={() => '#34d399'}
          linkCurvature={0.15}
          nodeCanvasObject={nodeCanvasObject}
          nodeRelSize={6}
          cooldownTicks={100}
          onNodeHover={(node) => setHoveredNode(node || null)}
          onNodeClick={handleNodeClick}
          onEngineStop={() => fgRef.current?.zoomToFit(400, 40)}
        />

        {hoveredNode && hoveredNode.type !== 'main' && !selectedNode && (
          <div className="absolute bottom-3 left-3 right-3 glass-card p-3 rounded-xl text-xs z-20 pointer-events-none">
            <div className="flex justify-between items-center mb-1 gap-2">
              <span className="font-medium text-slate-100 truncate">{hoveredNode.label}</span>
              {hoveredNode.citation && (
                <span className="font-mono-legal text-sky-400 shrink-0">{hoveredNode.citation}</span>
              )}
            </div>
            <p className="text-slate-400 line-clamp-2">
              {hoveredNode.mini_summary || 'No extracted holding summary available for this node.'}
            </p>
          </div>
        )}
      </div>

      {/* Bottom Split-Pane Detail */}
      {selectedNode && (
        <div className="flex-1 bg-slate-950/60 flex flex-col overflow-y-auto p-5 space-y-4">
          <div className="flex justify-between items-start gap-4">
            <div>
              <span className="font-mono-legal text-[10px] uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-sky-500/10 text-sky-300 border border-sky-500/30">
                {selectedNode.type === 'main' ? 'Anchor Case' : `Treatment: ${activeLink?.usage || 'Cited'}`}
              </span>
              <h2 className="font-serif-legal text-xl font-medium text-slate-100 mt-2">
                {selectedNode.label}
              </h2>
              {selectedNode.citation && (
                <p className="font-mono-legal text-xs text-slate-500 mt-0.5">{selectedNode.citation}</p>
              )}
            </div>
            <button
              onClick={() => setSelectedNode(null)}
              className="w-7 h-7 flex items-center justify-center rounded-lg bg-white/5 border border-white/10 text-slate-400 hover:text-slate-100 hover:bg-white/10 transition cursor-pointer shrink-0"
            >
              <X size={14} />
            </button>
          </div>

          {activeLink?.reason && (
            <div className="bg-white/[0.03] border-l-2 border-sky-400/70 p-3 rounded-r-lg">
              <h4 className="font-mono-legal text-[10px] uppercase tracking-wider text-slate-400 mb-1">
                Judicial Treatment Quote
              </h4>
              <p className="text-xs text-slate-200 italic">"{activeLink.reason}"</p>
            </div>
          )}

          <div className="bg-white/[0.03] border-l-2 border-slate-500 p-3 rounded-r-lg">
            <h4 className="font-mono-legal text-[10px] uppercase tracking-wider text-slate-400 mb-1">
              Core Holding / Summary
            </h4>
            <p className="text-xs text-slate-300 leading-relaxed">
              {selectedNode.mini_summary || selectedNode.summary || 'No summary archive available.'}
            </p>
          </div>

          <div className="bg-white/[0.03] border-l-2 border-slate-400 p-3 rounded-r-lg">
            <h4 className="font-mono-legal text-[10px] uppercase tracking-wider text-slate-400 mb-1">
              Jurisprudential Impact
            </h4>
            <p className="text-xs text-slate-300 leading-relaxed">{details?.analysis}</p>
          </div>

          <div className="bg-sky-950/30 border-l-2 border-sky-400 p-3 rounded-r-lg">
            <h4 className="font-mono-legal text-[10px] uppercase tracking-wider text-sky-400 mb-1">
              Strategic Takeaway
            </h4>
            <p className="text-xs text-slate-200 leading-relaxed">{details?.actionableTakeaway}</p>
          </div>

          <div className="pt-1 flex justify-end">
            <button
              onClick={() => setSelectedNode(null)}
              className="px-3 py-1.5 bg-white/5 hover:bg-white/10 text-slate-300 text-xs rounded-lg border border-white/10 flex items-center gap-1.5 transition cursor-pointer"
            >
              <ArrowLeft size={13} /> Back to Full Graph
            </button>
          </div>
        </div>
      )}
    </div>
  )
}