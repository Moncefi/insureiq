import { motion } from 'framer-motion'

const BUNDLES_META = [
  { icon: '🚗', color: '#3B82F6' },
  { icon: '🛡️', color: '#6366F1' },
  { icon: '💊', color: '#10B981' },
  { icon: '👨‍👩‍👧‍👦', color: '#F59E0B' },
  { icon: '🦷', color: '#8B5CF6' },
  { icon: '🏠', color: '#EC4899' },
  { icon: '🏡', color: '#14B8A6' },
  { icon: '❤️‍🩹', color: '#EF4444' },
  { icon: '🔑', color: '#F97316' },
  { icon: '🏢', color: '#A855F7' },
]

export default function BundleCard({ bundle, rank, isTop }) {
  const meta = BUNDLES_META[bundle.bundle_id] || { icon: '📦', color: '#6B7280' }
  const pct = (bundle.probability * 100).toFixed(1)

  return (
    <motion.div
      initial={{ opacity: 0, y: 20, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ delay: rank * 0.1, duration: 0.4, type: 'spring' }}
      className={`relative rounded-2xl p-5 transition-all duration-300 ${
        isTop
          ? 'glass glow-ring'
          : 'glass glass-hover'
      }`}
    >
      {/* Rank badge */}
      {rank < 3 && (
        <div
          className="absolute -top-2 -right-2 w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold text-white"
          style={{ background: rank === 0 ? '#F59E0B' : rank === 1 ? '#94A3B8' : '#CD7F32' }}
        >
          {rank + 1}
        </div>
      )}

      <div className="flex items-center gap-4">
        {/* Icon + Ring */}
        <div className="relative">
          <svg className="w-16 h-16 -rotate-90" viewBox="0 0 64 64">
            <circle cx="32" cy="32" r="28" fill="none" stroke="#1e293b" strokeWidth="4" />
            <motion.circle
              cx="32" cy="32" r="28" fill="none"
              stroke={meta.color}
              strokeWidth="4"
              strokeLinecap="round"
              strokeDasharray={`${bundle.probability * 175.9} 175.9`}
              initial={{ strokeDasharray: '0 175.9' }}
              animate={{ strokeDasharray: `${bundle.probability * 175.9} 175.9` }}
              transition={{ duration: 1, delay: rank * 0.1 + 0.3 }}
            />
          </svg>
          <div className="absolute inset-0 flex items-center justify-center text-2xl">
            {meta.icon}
          </div>
        </div>

        {/* Info */}
        <div className="flex-1 min-w-0">
          <h3 className="font-semibold text-white text-sm truncate">
            {bundle.bundle_name.replace(/_/g, ' ')}
          </h3>
          <div className="mt-1 flex items-center gap-2">
            <div className="flex-1 h-1.5 rounded-full bg-slate-700/50 overflow-hidden">
              <motion.div
                className="h-full rounded-full"
                style={{ background: meta.color }}
                initial={{ width: 0 }}
                animate={{ width: `${pct}%` }}
                transition={{ duration: 0.8, delay: rank * 0.1 + 0.3 }}
              />
            </div>
            <span className="text-xs font-mono" style={{ color: meta.color }}>{pct}%</span>
          </div>
        </div>
      </div>
    </motion.div>
  )
}
