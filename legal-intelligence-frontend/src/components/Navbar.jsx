import { Link, useLocation } from 'react-router-dom'
import { Scale, Upload, Search, Bell } from 'lucide-react'

const NAV_ITEMS = [
  { to: '/', label: 'Upload', icon: Upload },
  { to: '/search', label: 'Search', icon: Search },
  { to: '/watchlist', label: 'Watchlist', icon: Bell },
]

export default function Navbar() {
  const { pathname } = useLocation()

  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-slate-950/75 backdrop-blur-xl">
      <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
        {/* Brand */}
        <Link to="/" className="flex items-center gap-2.5 group">
          <div className="w-8 h-8 rounded-lg bg-slate-900 border border-white/10 flex items-center justify-center text-sky-400 group-hover:border-sky-400/40 transition">
            <Scale size={17} strokeWidth={1.8} />
          </div>
          <span className="font-serif-legal text-xl font-semibold tracking-tight text-slate-100">
            LegalIQ
          </span>
        </Link>

        {/* Navigation */}
        <nav className="flex items-center gap-1.5">
          {NAV_ITEMS.map(({ to, label, icon: Icon }) => {
            const active = pathname === to
            return (
              <Link
                key={to}
                to={to}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm font-medium transition ${
                  active
                    ? 'bg-white/10 text-slate-100 border border-white/10'
                    : 'text-slate-400 hover:text-slate-100 hover:bg-white/5 border border-transparent'
                }`}
              >
                <Icon size={15} className={active ? 'text-sky-400' : 'text-slate-500'} />
                <span>{label}</span>
              </Link>
            )
          })}
        </nav>
      </div>
    </header>
  )
}