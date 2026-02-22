import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { BarChart3, Loader2 } from 'lucide-react'
import { fetchAnalytics } from '../api'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Cell, PieChart, Pie,
} from 'recharts'

const COLORS = ['#3b82f6','#06b6d4','#10b981','#f59e0b','#ef4444','#8b5cf6','#ec4899','#14b8a6','#f97316','#6366f1']

export default function Analytics() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchAnalytics()
      .then(d => setData(d))
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [])

  if (loading) return (
    <div className="flex items-center justify-center h-96">
      <Loader2 className="w-8 h-8 animate-spin text-blue-400" />
    </div>
  )

  if (!data) return <div className="text-slate-400 text-center py-20">Failed to load analytics.</div>

  const f1Data = data.per_class_f1?.map(c => ({
    name: c.bundle_name?.replace(/_/g, ' ') || `Class ${c.bundle_id}`,
    f1: +(c.f1 * 100).toFixed(1),
    id: c.bundle_id,
  })) || []

  const impData = data.feature_importance?.slice(0, 15).map(f => ({
    name: f.feature.replace(/_/g, ' '),
    importance: +f.importance.toFixed(2),
  })) || []

  const distData = data.class_distribution?.map(c => ({
    name: c.bundle_name?.replace(/_/g, ' ') || `Class ${c.bundle_id}`,
    value: c.count,
    id: c.bundle_id,
  })) || []

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white flex items-center gap-2">
          <BarChart3 className="w-6 h-6 text-amber-400" /> Model Analytics
        </h1>
        <p className="text-sm text-slate-400 mt-1">LightGBM performance metrics and feature analysis</p>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Model', value: data.model_type, color: 'text-blue-400' },
          { label: 'Macro F1', value: `${(data.cv_macro_f1 * 100).toFixed(1)}%`, color: 'text-emerald-400' },
          { label: 'Features', value: data.n_features, color: 'text-purple-400' },
          { label: 'Trees', value: data.n_trees?.toLocaleString(), color: 'text-amber-400' },
        ].map((kpi, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="glass rounded-2xl p-5 text-center"
          >
            <div className={`text-2xl font-bold ${kpi.color}`}>{kpi.value}</div>
            <div className="text-xs text-slate-400 mt-1">{kpi.label}</div>
          </motion.div>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* F1 per class */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="glass rounded-2xl p-6"
        >
          <h3 className="text-sm font-semibold text-white mb-4">F1 Score per Bundle</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={f1Data} layout="vertical" margin={{ left: 80 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e3a5f" horizontal={false} />
              <XAxis type="number" domain={[0, 100]} tick={{ fill: '#94a3b8', fontSize: 10 }}
                tickFormatter={v => `${v}%`} />
              <YAxis type="category" dataKey="name" tick={{ fill: '#94a3b8', fontSize: 9 }} width={90} />
              <Tooltip
                contentStyle={{ background: '#0d1425', border: '1px solid #1e3a5f', borderRadius: 12, fontSize: 12 }}
                formatter={v => [`${v}%`, 'F1']}
              />
              <Bar dataKey="f1" radius={[0, 6, 6, 0]}>
                {f1Data.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </motion.div>

        {/* Feature importance */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="glass rounded-2xl p-6"
        >
          <h3 className="text-sm font-semibold text-white mb-4">Top 15 Feature Importance</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={impData} layout="vertical" margin={{ left: 100 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e3a5f" horizontal={false} />
              <XAxis type="number" tick={{ fill: '#94a3b8', fontSize: 10 }}
                tickFormatter={v => `${v}%`} />
              <YAxis type="category" dataKey="name" tick={{ fill: '#94a3b8', fontSize: 9 }} width={110} />
              <Tooltip
                contentStyle={{ background: '#0d1425', border: '1px solid #1e3a5f', borderRadius: 12, fontSize: 12 }}
                formatter={v => [`${v}%`, 'Importance']}
              />
              <Bar dataKey="importance" fill="#3b82f6" radius={[0, 6, 6, 0]}>
                {impData.map((_, i) => <Cell key={i} fill={`hsl(${210 + i * 6}, 80%, ${60 - i * 2}%)`} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </motion.div>
      </div>

      {/* Class distribution */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="glass rounded-2xl p-6"
      >
        <h3 className="text-sm font-semibold text-white mb-4">Training Data — Class Distribution</h3>
        <div className="grid lg:grid-cols-2 gap-6 items-center">
          <ResponsiveContainer width="100%" height={280}>
            <PieChart>
              <Pie
                data={distData} cx="50%" cy="50%" innerRadius={60} outerRadius={110}
                dataKey="value" nameKey="name" paddingAngle={2}
                label={({ name, percent }) => `${name.slice(0, 12)}… ${(percent * 100).toFixed(0)}%`}
                labelLine={{ stroke: '#475569' }}
              >
                {distData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Pie>
              <Tooltip
                contentStyle={{ background: '#0d1425', border: '1px solid #1e3a5f', borderRadius: 12, fontSize: 12 }}
              />
            </PieChart>
          </ResponsiveContainer>

          <div className="space-y-2">
            {distData.map((d, i) => (
              <div key={i} className="flex items-center gap-2 text-xs">
                <div className="w-3 h-3 rounded" style={{ background: COLORS[i] }} />
                <span className="text-slate-300 flex-1">{d.name}</span>
                <span className="text-slate-400 font-mono">{d.value.toLocaleString()}</span>
              </div>
            ))}
          </div>
        </div>
      </motion.div>
    </div>
  )
}
