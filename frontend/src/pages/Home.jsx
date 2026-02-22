import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { Brain, SlidersHorizontal, BarChart3, ArrowRight, Sparkles, Shield, Zap } from 'lucide-react'

const features = [
  {
    icon: Brain, title: 'Smart Prediction', color: 'from-blue-500 to-cyan-500',
    desc: 'AI-powered bundle recommendation using 37 engineered features and gradient boosting.',
    link: '/predict',
  },
  {
    icon: SlidersHorizontal, title: 'What-If Simulator', color: 'from-purple-500 to-pink-500',
    desc: 'Adjust customer parameters in real-time and watch recommendations shift instantly.',
    link: '/simulator',
  },
  {
    icon: BarChart3, title: 'Model Analytics', color: 'from-amber-500 to-orange-500',
    desc: 'Explore model performance, feature importance, and class-level metrics.',
    link: '/analytics',
  },
]

const stats = [
  { value: '37', label: 'Engineered Features' },
  { value: '10', label: 'Insurance Bundles' },
  { value: '62.9%', label: 'Macro F1 Score' },
  { value: '300', label: 'Decision Trees' },
]

export default function Home() {
  return (
    <div className="max-w-6xl mx-auto space-y-16">
      {/* Hero */}
      <section className="relative pt-8">
        {/* Background glow */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[400px] bg-blue-500/10 rounded-full blur-[120px] pointer-events-none" />

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="relative text-center space-y-6"
        >
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass text-xs text-blue-300">
            <Sparkles className="w-3 h-3" /> Powered by LightGBM &middot; 37 Features
          </div>

          <h1 className="text-5xl md:text-6xl font-extrabold leading-tight">
            <span className="gradient-text">Intelligent Insurance</span>
            <br />
            <span className="text-white">Bundle Advisor</span>
          </h1>

          <p className="text-slate-400 text-lg max-w-2xl mx-auto leading-relaxed">
            Leverage advanced machine learning to recommend the perfect insurance coverage.
            Analyze customer profiles, simulate scenarios, and explain decisions — all in real-time.
          </p>

          <div className="flex justify-center gap-4 pt-2">
            <Link
              to="/predict"
              className="group inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-blue-600 to-blue-500 text-white font-semibold text-sm hover:shadow-lg hover:shadow-blue-500/25 transition-all"
            >
              Start Predicting
              <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
            </Link>
            <Link
              to="/analytics"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl glass glass-hover text-slate-300 font-medium text-sm"
            >
              View Analytics
            </Link>
          </div>
        </motion.div>
      </section>

      {/* Stats */}
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3, duration: 0.5 }}
        className="grid grid-cols-2 md:grid-cols-4 gap-4"
      >
        {stats.map((s, i) => (
          <div key={i} className="glass rounded-2xl p-6 text-center">
            <motion.div
              className="text-3xl font-bold text-white"
              initial={{ opacity: 0, scale: 0.5 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.4 + i * 0.1, type: 'spring' }}
            >
              {s.value}
            </motion.div>
            <div className="text-xs text-slate-400 mt-1">{s.label}</div>
          </div>
        ))}
      </motion.section>

      {/* Feature Cards */}
      <section className="grid md:grid-cols-3 gap-6">
        {features.map((f, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 + i * 0.15, duration: 0.4 }}
          >
            <Link to={f.link} className="block group">
              <div className="glass glass-hover rounded-2xl p-6 h-full transition-all duration-300 group-hover:-translate-y-1">
                <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${f.color} flex items-center justify-center mb-4`}>
                  <f.icon className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-lg font-semibold text-white mb-2">{f.title}</h3>
                <p className="text-sm text-slate-400 leading-relaxed">{f.desc}</p>
                <div className="mt-4 flex items-center gap-1 text-blue-400 text-xs font-medium">
                  Explore <ArrowRight className="w-3 h-3 group-hover:translate-x-1 transition-transform" />
                </div>
              </div>
            </Link>
          </motion.div>
        ))}
      </section>

      {/* Architecture */}
      <motion.section
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.9 }}
        className="glass rounded-2xl p-8"
      >
        <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
          <Zap className="w-5 h-5 text-amber-400" /> System Architecture
        </h2>
        <div className="flex items-center justify-center gap-4 flex-wrap text-sm">
          {[
            { label: 'Customer Data', icon: '👤' },
            { label: 'Feature Engine (37 features)', icon: '⚙️' },
            { label: 'LightGBM (300 trees)', icon: '🌲' },
            { label: 'Bundle Recommendation', icon: '🎯' },
          ].map((step, i) => (
            <div key={i} className="flex items-center gap-4">
              <div className="glass rounded-xl px-4 py-3 flex items-center gap-2">
                <span className="text-xl">{step.icon}</span>
                <span className="text-slate-300">{step.label}</span>
              </div>
              {i < 3 && <ArrowRight className="w-4 h-4 text-blue-500" />}
            </div>
          ))}
        </div>
      </motion.section>
    </div>
  )
}
