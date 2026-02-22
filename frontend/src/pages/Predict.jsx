import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { User, FileText, Settings, Sparkles, ChevronRight, ChevronLeft, Loader2 } from 'lucide-react'
import { predictBundle, explainPrediction } from '../api'
import BundleCard from '../components/BundleCard'

const STEPS = [
  { id: 0, title: 'Personal Info', subtitle: 'Demographics & finances', icon: User },
  { id: 1, title: 'Insurance History', subtitle: 'Claims & policy background', icon: FileText },
  { id: 2, title: 'Preferences', subtitle: 'Coverage & channel', icon: Settings },
  { id: 3, title: 'Recommendation', subtitle: 'AI-powered result', icon: Sparkles },
]

const SELECT_OPTIONS = {
  Employment_Status: ['Employed_FullTime', 'Self_Employed', 'Contractor', 'Unemployed'],
  Deductible_Tier: ['Tier_4_Zero_Ded', 'Tier_3_Low_Ded', 'Tier_2_Mid_Ded', 'Tier_1_High_Ded'],
  Payment_Schedule: ['Monthly_EFT', 'Quarterly_Invoice', 'Annual_Upfront'],
  Acquisition_Channel: ['Direct_Website', 'Aggregator_Site', 'Local_Broker', 'Corporate_Partner', 'Affiliate_Group'],
  Broker_Agency_Type: ['Urban_Boutique', 'National_Corporate'],
  Policy_Start_Month: ['January','February','March','April','May','June','July','August','September','October','November','December'],
}

const DEFAULT_FORM = {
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

function FieldNum({ label, name, form, setForm, min = 0, max = 999999, step = 1 }) {
  return (
    <div>
      <label className="block text-xs text-slate-400 mb-1">{label}</label>
      <input
        type="number" min={min} max={max} step={step}
        value={form[name]} onChange={e => setForm(f => ({ ...f, [name]: +e.target.value }))}
        className="w-full px-3 py-2.5 rounded-xl bg-navy-800 border border-blue-500/20 text-white text-sm focus:outline-none focus:border-blue-500/50 transition"
      />
    </div>
  )
}

function FieldSelect({ label, name, form, setForm, options }) {
  return (
    <div>
      <label className="block text-xs text-slate-400 mb-1">{label}</label>
      <select
        value={form[name]} onChange={e => setForm(f => ({ ...f, [name]: e.target.value }))}
        className="w-full px-3 py-2.5 rounded-xl bg-navy-800 border border-blue-500/20 text-white text-sm focus:outline-none focus:border-blue-500/50 transition appearance-none"
      >
        {options.map(o => <option key={o} value={o}>{o.replace(/_/g, ' ')}</option>)}
      </select>
    </div>
  )
}

function FieldToggle({ label, name, form, setForm }) {
  const val = form[name]
  return (
    <div>
      <label className="block text-xs text-slate-400 mb-1">{label}</label>
      <div className="flex gap-2">
        {[0, 1].map(v => (
          <button key={v}
            onClick={() => setForm(f => ({ ...f, [name]: v }))}
            className={`flex-1 py-2 rounded-xl text-xs font-medium transition ${
              val === v
                ? 'bg-blue-500/20 text-blue-400 border border-blue-500/40'
                : 'bg-navy-800 text-slate-400 border border-transparent hover:border-blue-500/20'
            }`}
          >{v === 0 ? 'No' : 'Yes'}</button>
        ))}
      </div>
    </div>
  )
}

export default function Predict() {
  const [step, setStep] = useState(0)
  const [form, setForm] = useState(DEFAULT_FORM)
  const [result, setResult] = useState(null)
  const [explain, setExplain] = useState(null)
  const [loading, setLoading] = useState(false)

  const handlePredict = async () => {
    setLoading(true)
    try {
      const [pred, expl] = await Promise.all([
        predictBundle(form),
        explainPrediction(form),
      ])
      setResult(pred)
      setExplain(expl)
      setStep(3)
    } catch (e) {
      alert('Error: ' + e.message)
    } finally {
      setLoading(false)
    }
  }

  const next = () => step < 2 ? setStep(step + 1) : handlePredict()
  const prev = () => step > 0 && setStep(step - 1)

  return (
    <div className="max-w-4xl mx-auto">
      <h1 className="text-2xl font-bold text-white mb-2">Bundle Prediction</h1>
      <p className="text-sm text-slate-400 mb-8">Complete the customer profile to get an AI-powered recommendation</p>

      {/* Progress */}
      <div className="flex items-center gap-2 mb-8">
        {STEPS.map((s, i) => (
          <div key={i} className="flex items-center gap-2 flex-1">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
              i <= step ? 'bg-blue-500 text-white' : 'bg-navy-700 text-slate-500'
            }`}>
              {i < step ? '✓' : i + 1}
            </div>
            <div className="hidden md:block">
              <div className={`text-xs font-medium ${i <= step ? 'text-white' : 'text-slate-500'}`}>{s.title}</div>
            </div>
            {i < 3 && <div className={`flex-1 h-0.5 ${i < step ? 'bg-blue-500' : 'bg-navy-700'}`} />}
          </div>
        ))}
      </div>

      {/* Step content */}
      <div className="glass rounded-2xl p-8 min-h-[400px]">
        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.25 }}
          >
            {step === 0 && (
              <div className="space-y-6">
                <h2 className="text-lg font-semibold text-white flex items-center gap-2">
                  <User className="w-5 h-5 text-blue-400" /> Personal Information
                </h2>
                <div className="grid md:grid-cols-3 gap-4">
                  <FieldNum label="Adult Dependents" name="Adult_Dependents" form={form} setForm={setForm} max={10} />
                  <FieldNum label="Child Dependents" name="Child_Dependents" form={form} setForm={setForm} max={10} />
                  <FieldNum label="Infant Dependents" name="Infant_Dependents" form={form} setForm={setForm} max={10} />
                </div>
                <div className="grid md:grid-cols-2 gap-4">
                  <FieldNum label="Annual Income ($)" name="Estimated_Annual_Income" form={form} setForm={setForm} max={500000} step={1000} />
                  <FieldSelect label="Employment Status" name="Employment_Status" form={form} setForm={setForm} options={SELECT_OPTIONS.Employment_Status} />
                </div>
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs text-slate-400 mb-1">Region Code</label>
                    <input type="text" value={form.Region_Code} onChange={e => setForm(f => ({ ...f, Region_Code: e.target.value }))}
                      className="w-full px-3 py-2.5 rounded-xl bg-navy-800 border border-blue-500/20 text-white text-sm focus:outline-none focus:border-blue-500/50 transition" />
                  </div>
                  <FieldNum label="Policy Start Year" name="Policy_Start_Year" form={form} setForm={setForm} min={2010} max={2030} />
                </div>
              </div>
            )}

            {step === 1 && (
              <div className="space-y-6">
                <h2 className="text-lg font-semibold text-white flex items-center gap-2">
                  <FileText className="w-5 h-5 text-blue-400" /> Insurance History
                </h2>
                <div className="grid md:grid-cols-2 gap-4">
                  <FieldToggle label="Existing Policyholder?" name="Existing_Policyholder" form={form} setForm={setForm} />
                  <FieldToggle label="Policy Cancelled Before?" name="Policy_Cancelled_Post_Purchase" form={form} setForm={setForm} />
                </div>
                <div className="grid md:grid-cols-3 gap-4">
                  <FieldNum label="Previous Claims Filed" name="Previous_Claims_Filed" form={form} setForm={setForm} max={50} />
                  <FieldNum label="Years Without Claims" name="Years_Without_Claims" form={form} setForm={setForm} max={30} />
                  <FieldNum label="Previous Policy (months)" name="Previous_Policy_Duration_Months" form={form} setForm={setForm} max={600} />
                </div>
                <div className="grid md:grid-cols-3 gap-4">
                  <FieldNum label="Days Since Quote" name="Days_Since_Quote" form={form} setForm={setForm} max={365} />
                  <FieldNum label="Underwriting Days" name="Underwriting_Processing_Days" form={form} setForm={setForm} max={365} />
                  <FieldNum label="Policy Amendments" name="Policy_Amendments_Count" form={form} setForm={setForm} max={50} />
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-6">
                <h2 className="text-lg font-semibold text-white flex items-center gap-2">
                  <Settings className="w-5 h-5 text-blue-400" /> Coverage Preferences
                </h2>
                <div className="grid md:grid-cols-2 gap-4">
                  <FieldSelect label="Deductible Tier" name="Deductible_Tier" form={form} setForm={setForm} options={SELECT_OPTIONS.Deductible_Tier} />
                  <FieldSelect label="Payment Schedule" name="Payment_Schedule" form={form} setForm={setForm} options={SELECT_OPTIONS.Payment_Schedule} />
                </div>
                <div className="grid md:grid-cols-3 gap-4">
                  <FieldNum label="Vehicles on Policy" name="Vehicles_on_Policy" form={form} setForm={setForm} max={20} />
                  <FieldNum label="Custom Riders" name="Custom_Riders_Requested" form={form} setForm={setForm} max={20} />
                  <FieldNum label="Grace Extensions" name="Grace_Period_Extensions" form={form} setForm={setForm} max={20} />
                </div>
                <div className="grid md:grid-cols-2 gap-4">
                  <FieldSelect label="Acquisition Channel" name="Acquisition_Channel" form={form} setForm={setForm} options={SELECT_OPTIONS.Acquisition_Channel} />
                  <FieldSelect label="Broker Agency Type" name="Broker_Agency_Type" form={form} setForm={setForm} options={SELECT_OPTIONS.Broker_Agency_Type} />
                </div>
                <div className="grid md:grid-cols-2 gap-4">
                  <FieldSelect label="Policy Start Month" name="Policy_Start_Month" form={form} setForm={setForm} options={SELECT_OPTIONS.Policy_Start_Month} />
                  <FieldNum label="Policy Start Day" name="Policy_Start_Day" form={form} setForm={setForm} min={1} max={31} />
                </div>
              </div>
            )}

            {step === 3 && result && (
              <div className="space-y-6">
                <h2 className="text-lg font-semibold text-white flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-amber-400" /> AI Recommendation
                </h2>

                {/* Top result */}
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.2, type: 'spring' }}
                  className="text-center py-6"
                >
                  <div className="text-5xl mb-3">
                    {['🚗','🛡️','💊','👨‍👩‍👧‍👦','🦷','🏠','🏡','❤️‍🩹','🔑','🏢'][result.predicted_bundle]}
                  </div>
                  <div className="text-2xl font-bold text-white">{result.predicted_name.replace(/_/g, ' ')}</div>
                  <div className="text-blue-400 text-sm mt-1">{(result.confidence * 100).toFixed(1)}% confidence</div>
                </motion.div>

                {/* All bundles sorted by probability */}
                <div className="grid md:grid-cols-2 gap-3">
                  {result.all_probabilities
                    .sort((a, b) => b.probability - a.probability)
                    .map((b, i) => (
                      <BundleCard key={b.bundle_id} bundle={b} rank={i} isTop={i === 0} />
                    ))}
                </div>

                {/* Explanation waterfall */}
                {explain && (
                  <div className="mt-6">
                    <h3 className="text-sm font-semibold text-white mb-3">Why this recommendation?</h3>
                    <div className="space-y-1.5">
                      {explain.top_contributors.slice(0, 10).map((c, i) => (
                        <motion.div
                          key={c.feature}
                          initial={{ opacity: 0, x: c.contribution > 0 ? -20 : 20 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: 0.5 + i * 0.05 }}
                          className="flex items-center gap-2 text-xs"
                        >
                          <span className="w-40 text-slate-400 truncate text-right">{c.feature.replace(/_/g, ' ')}</span>
                          <div className="flex-1 h-4 relative flex items-center">
                            <div className="absolute left-1/2 h-full w-px bg-slate-700" />
                            <motion.div
                              className={`h-3 rounded ${c.contribution > 0 ? 'bg-emerald-500/60 ml-[50%]' : 'bg-red-500/60 mr-[50%] ml-auto'}`}
                              initial={{ width: 0 }}
                              animate={{ width: `${Math.min(50, Math.abs(c.contribution) * 300)}%` }}
                              transition={{ delay: 0.6 + i * 0.05 }}
                            />
                          </div>
                          <span className={`w-16 text-right font-mono ${c.contribution > 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                            {c.contribution > 0 ? '+' : ''}{c.contribution.toFixed(3)}
                          </span>
                        </motion.div>
                      ))}
                    </div>
                  </div>
                )}

                <button
                  onClick={() => { setStep(0); setResult(null); setExplain(null) }}
                  className="mt-4 px-6 py-2 rounded-xl glass glass-hover text-sm text-slate-300"
                >
                  ← Start Over
                </button>
              </div>
            )}
          </motion.div>
        </AnimatePresence>

        {/* Navigation */}
        {step < 3 && (
          <div className="flex justify-between mt-8 pt-6 border-t border-blue-500/10">
            <button
              onClick={prev}
              disabled={step === 0}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-medium disabled:opacity-30 text-slate-400 hover:text-white transition"
            >
              <ChevronLeft className="w-4 h-4" /> Back
            </button>
            <button
              onClick={next}
              disabled={loading}
              className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-blue-500 text-white text-sm font-semibold hover:shadow-lg hover:shadow-blue-500/25 transition-all disabled:opacity-50"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
              {step === 2 ? 'Get Recommendation' : 'Continue'}
              {!loading && <ChevronRight className="w-4 h-4" />}
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
