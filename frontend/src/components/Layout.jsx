import { NavLink } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Shield, Home, Brain, SlidersHorizontal, BarChart3 } from 'lucide-react'

const links = [
  { to: '/', label: 'Home', icon: Home },
  { to: '/predict', label: 'Predict', icon: Brain },
  { to: '/simulator', label: 'Simulator', icon: SlidersHorizontal },
  { to: '/analytics', label: 'Analytics', icon: BarChart3 },
]

export default function Layout({ children }) {
  return (
    <div className="min-h-screen flex">
      {/* Sidebar */}
      <aside className="w-64 fixed h-full glass border-r border-blue-500/10 z-50 flex flex-col">
        {/* Logo */}
        <div className="p-6 border-b border-blue-500/10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
              <Shield className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-white">InsureIQ</h1>
              <p className="text-[10px] uppercase tracking-widest text-blue-400">AI Advisor</p>
            </div>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 p-4 space-y-1">
          {links.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 ${
                  isActive
                    ? 'bg-blue-500/15 text-blue-400 shadow-lg shadow-blue-500/5'
                    : 'text-slate-400 hover:text-white hover:bg-white/5'
                }`
              }
            >
              <Icon className="w-4 h-4" />
              {label}
            </NavLink>
          ))}
        </nav>

        {/* Footer */}
        <div className="p-4 border-t border-blue-500/10">
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            Model loaded — 93 features
          </div>
        </div>
      </aside>

      {/* Main */}
      <main className="flex-1 ml-64">
        <div className="grid-bg min-h-screen">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="p-8"
          >
            {children}
          </motion.div>
        </div>
      </main>
    </div>
  )
}
