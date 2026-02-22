import { useState, useEffect, useCallback } from 'react'
import { motion } from 'framer-motion'
import { SlidersHorizontal, RotateCcw, Loader2 } from 'lucide-react'
import { predictBundle } from '../api'
import {
  RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
  ResponsiveContainer, Tooltip,
} from 'recharts'

const BUNDLE_ICONS = ['🚗','🛡️','💊','👨‍👩‍👧‍👦','🦷','🏠','🏡','❤️‍🩹','🔑','🏢']

const SLIDERS = [
  { name: 'Estimated_Annual_Income', label: 'Annual Income', min: 0, max: 200000, step: 1000, fmt: v => `$${(v/1000).toFixed(0)}k` },
  { name: 'Adult_Dependents', label: 'Adult Deps', min: 0, max: 8, step: 1 },
  { name: 'Child_Dependents', label: 'Child Deps', min: 0, max: 8, step: 1 },
  { name: 'Infant_Dependents', label: 'Infant Deps', min: 0, max: 5, step: 1 },
  { name: 'Previous_Claims_Filed', label: 'Claims Filed', min: 0, max: 30, step: 1 },
  { name: 'Years_Without_Claims', label: 'Clean Years', min: 0, max: 20, step: 1 },
  { name: 'Previous_Policy_Duration_Months', label: 'Policy Duration (mo)', min: 0, max: 120, step: 1 },
  { name: 'Vehicles_on_Policy', label: 'Vehicles', min: 0, max: 10, step: 1 },
  { name: 'Custom_Riders_Requested', label: 'Custom Riders', min: 0, max: 10, step: 1 },
  { name: 'Grace_Period_Extensions', label: 'Grace Extensions', min: 0, max: 10, step: 1 },
  { name: 'Policy_Amendments_Count', label: 'Amendments', min: 0, max: 20, step: 1 },
  { name: 'Days_Since_Quote', label: 'Days Since Quote', min: 0, max: 200, step: 1 },
]

const DEFAULTS = {
  Adult_Dependents: 0, Child_Dependents: 0, Infant_Dependents: 0,
  Estimated_Annual_Income: 35000, Employment_Status: 'Employed_FullTime',
  Region_Code: 'REG_001', Existing_Policyholder: 0, Previous_Claims_Filed: 0,
  Years_Without_Claims: 0, Previous_Policy_Duration_Months: 0,
  Policy_Cancelled_Post_Purchase: 0, Deductible_Tier: 'Tier_2_Mid_Ded',
  Payment_Schedule: 'Monthly_EFT', Vehicles_on_Policy: 0,
  Custom_Riders_Requested: 0, Grace_Period_Extensions: 0,
  Days_Since_Quote: 10, Underwriting_Processing_Days: 5,
  Policy_Amendments_Count: 0, Acquisition_Channel: 'Direct_Website',
  Broker_Agency_Type: 'Urban_Boutique', Broker_ID: '', Employer_ID: '',
  Policy_Start_Year: 2025, Policy_Start_Month: 'January',
  Policy_Start_Week: 1, Policy_Start_Day: 15,
}

export default function Simulator() {
  const [params, setParams] = useState(DEFAULTS)
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [auto, setAuto] = useState(true)

  const doPredict = useCallback(async (p) => {
    setLoading(true)
    try {
      const r = await predictBundle(p)
      setResult(r)
    } catch (e) { console.error(e) }
    finally { setLoading(false) }
  }, [])

  // Initial prediction
  useEffect(() => { doPredict(params) }, []) // eslint-disable-line

  // Debounced auto-predict
  useEffect(() => {
    if (!auto) return
    const t = setTimeout(() => doPredict(params), 300)
    return () => clearTimeout(t)
  }, [params, auto, doPredict])

  const setSlider = (name, value) => {
    setParams(p => ({ ...p, [name]: +value }))
  }

  const radarData = result?.customer_profile
    ? Object.entries(result.customer_profile).map(([k, v]) => ({
        axis: k.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase()),
        value: (v * 100).toFixed(0),
      }))
    : []

  return (
    <div className="max-w-6xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2">
            <SlidersHorizontal className="w-6 h-6 text-purple-400" /> What-If Simulator
          </h1>
          <p className="text-sm text-slate-400 mt-1">Drag sliders to see how recommendations change in real-time</p>
        </div>
        <div className="flex items-center gap-3">
          <label className="flex items-center gap-2 text-xs text-slate-400 cursor-pointer">
            <input type="checkbox" checked={auto} onChange={e => setAuto(e.target.checked)}
              className="rounded bg-navy-800 border-blue-500/20" />
            Auto-predict
          </label>
          <button onClick={() => setParams(DEFAULTS)}
            className="flex items-center gap-1 px-3 py-1.5 rounded-lg glass glass-hover text-xs text-slate-300">
            <RotateCcw className="w-3 h-3" /> Reset
          </button>
        </div>
      </div>

      <div className="grid lg:grid-cols-5 gap-6">
        {/* Sliders column */}
        <div className="lg:col-span-2 glass rounded-2xl p-6 space-y-4 max-h-[75vh] overflow-y-auto custom-scrollbar">
          <h3 className="text-sm font-semibold text-white mb-2">Customer Parameters</h3>

          {/* Toggle selects */}
          <div className="grid grid-cols-2 gap-3 mb-2">
            <div>
              <label className="block text-[10px] text-slate-500 mb-1">Existing Policy?</label>
              <div className="flex gap-1">
                {[0, 1].map(v => (
                  <button key={v}
                    onClick={() => setParams(p => ({ ...p, Existing_Policyholder: v }))}
                    className={`flex-1 py-1.5 rounded-lg text-[10px] font-medium transition ${
                      params.Existing_Policyholder === v
                        ? 'bg-blue-500/20 text-blue-400 border border-blue-500/40'
                        : 'bg-navy-800 text-slate-500'
                    }`}
                  >{v ? 'Yes' : 'No'}</button>
                ))}
              </div>
            </div>
            <div>
              <label className="block text-[10px] text-slate-500 mb-1">Deductible</label>
              <select
                value={params.Deductible_Tier}
                onChange={e => setParams(p => ({ ...p, Deductible_Tier: e.target.value }))}
                className="w-full px-2 py-1.5 rounded-lg bg-navy-800 border border-blue-500/20 text-white text-[10px]"
              >
                {['Tier_4_Zero_Ded','Tier_3_Low_Ded','Tier_2_Mid_Ded','Tier_1_High_Ded'].map(o =>
                  <option key={o} value={o}>{o.replace(/_/g, ' ')}</option>
                )}
              </select>
            </div>
          </div>

          {/* Sliders */}
          {SLIDERS.map(s => (
            <div key={s.name}>
              <div className="flex justify-between text-[10px] mb-1">
                <span className="text-slate-400">{s.label}</span>
                <span className="text-blue-300 font-mono">{s.fmt ? s.fmt(params[s.name]) : params[s.name]}</span>
              </div>
              <input
                type="range" min={s.min} max={s.max} step={s.step}
                value={params[s.name]}
                onChange={e => setSlider(s.name, e.target.value)}
                className="w-full slider"
              />
            </div>
          ))}

          {!auto && (
            <button onClick={() => doPredict(params)}
              className="w-full py-2 rounded-xl bg-gradient-to-r from-purple-600 to-pink-500 text-white text-sm font-semibold mt-2">
              {loading ? <Loader2 className="w-4 h-4 animate-spin mx-auto" /> : 'Predict'}
            </button>
          )}
        </div>

        {/* Results column */}
        <div className="lg:col-span-3 space-y-4">
          {result && (
            <>
              {/* Primary prediction */}
              <motion.div
                key={result.predicted_bundle}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="glass rounded-2xl p-6 text-center"
              >
                <div className="text-4xl mb-2">{BUNDLE_ICONS[result.predicted_bundle]}</div>
                <div className="text-xl font-bold text-white">{result.predicted_name.replace(/_/g, ' ')}</div>
                <div className="text-blue-400 text-sm">{(result.confidence * 100).toFixed(1)}% confidence</div>
                {loading && <Loader2 className="w-4 h-4 animate-spin text-blue-400 mx-auto mt-2" />}
              </motion.div>

              {/* Probability bars */}
              <div className="glass rounded-2xl p-6">
                <h3 className="text-sm font-semibold text-white mb-4">All Bundles</h3>
                <div className="space-y-2">
                  {result.all_probabilities
                    .sort((a, b) => b.probability - a.probability)
                    .map(b => (
                      <div key={b.bundle_id} className="flex items-center gap-2">
                        <span className="text-lg w-7">{BUNDLE_ICONS[b.bundle_id]}</span>
                        <span className="text-[10px] text-slate-400 w-32 truncate">{b.bundle_name.replace(/_/g, ' ')}</span>
                        <div className="flex-1 h-3 bg-navy-800 rounded-full overflow-hidden">
                          <motion.div
                            className="h-full rounded-full bg-gradient-to-r from-blue-500 to-cyan-400"
                            initial={{ width: 0 }}
                            animate={{ width: `${Math.max(1, b.probability * 100)}%` }}
                            transition={{ duration: 0.4 }}
                          />
                        </div>
                        <span className="text-[10px] font-mono text-slate-300 w-12 text-right">
                          {(b.probability * 100).toFixed(1)}%
                        </span>
                      </div>
                    ))}
                </div>
              </div>

              {/* Radar chart */}
              {radarData.length > 0 && (
                <div className="glass rounded-2xl p-6">
                  <h3 className="text-sm font-semibold text-white mb-4">Customer Profile</h3>
                  <ResponsiveContainer width="100%" height={250}>
                    <RadarChart data={radarData}>
                      <PolarGrid stroke="#1e3a5f" />
                      <PolarAngleAxis dataKey="axis" tick={{ fill: '#94a3b8', fontSize: 10 }} />
                      <PolarRadiusAxis domain={[0, 100]} tick={false} axisLine={false} />
                      <Radar dataKey="value" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.2} strokeWidth={2} />
                      <Tooltip
                        contentStyle={{ background: '#0d1425', border: '1px solid #1e3a5f', borderRadius: 12, fontSize: 12 }}
                        labelStyle={{ color: '#e2e8f0' }}
                      />
                    </RadarChart>
                  </ResponsiveContainer>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  )
}
