
import { Snowflake, ShieldCheck } from 'lucide-react'

function App() {
  return (
    <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center p-6">
      <div className="text-center">
        <Snowflake
          size={72}
          className="mx-auto mb-6 text-sky-400"
        />

        <h1 className="text-5xl font-bold mb-4">
          WinterShield
          <span className="text-sky-400"> AI</span>
        </h1>

        <p className="text-slate-400 text-lg mb-8">
          Smarter Decisions for Safer Winters
        </p>

        <div className="inline-flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-5 py-3 text-emerald-400">
          <ShieldCheck size={20} />
          Frontend Setup Successful
        </div>

        <p className="mt-8 text-sm text-slate-500">
          Team WinterByte | AWS Winter Hacks 2026
        </p>
      </div>
    </div>
  )
}

export default App
