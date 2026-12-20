import React, { useEffect, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  Play,
  RotateCcw,
  Shield,
  ShieldAlert,
  ShieldCheck,
  UserCheck,
  Wrench,
} from 'lucide-react';
import type { ChakravyuhResult, PlatformState, RemediationRecipe } from '../../shared/types';

export function ChakravyuhView({
  state,
  initialTrigger,
  onOpenSanjeevani,
}: {
  state: PlatformState;
  initialTrigger: string;
  onOpenSanjeevani: (recipeId?: string) => void;
}) {
  const [triggerNodeId, setTriggerNodeId] = useState(initialTrigger || 'v-pulse');
  const [sim, setSim] = useState<ChakravyuhResult | null>(null);
  const [loading, setLoading] = useState(false);

  const scenarios = [
    { id: 'v-pulse', label: '2:14 AM Checkout Script Hijack (PulseMetrics)' },
    { id: 'v-salesforce', label: 'Breaking News: CRM Vendor Breached' },
    { id: 'asset-kyc-uat', label: 'Exposed UAT KYC Portal Exploit' },
    { id: 'v-aws', label: 'Dangling S3 Offers Subdomain Takeover' },
  ];

  async function runSim(nodeId: string) {
    setTriggerNodeId(nodeId);
    setLoading(true);
    try {
      const res = await fetch('/api/chakravyuh', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ triggerNodeId: nodeId, trials: 10000 }),
      });
      const data = (await res.json()) as ChakravyuhResult;
      setSim(data);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    runSim(initialTrigger || 'v-pulse');
  }, [initialTrigger, state.findings]);

  return (
    <div className="space-y-5">
      {/* Scenario Bar */}
      <div className="rounded-2xl border border-rose-500/30 bg-[#0B1120] p-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-[11px] uppercase tracking-wider text-rose-400 font-semibold">
            Signature Innovation 1 · Beyond The Brief
          </div>
          <h2 className="text-base font-bold text-slate-100">
            Chakravyuh · Contagion Forecaster & Attacker–Defender Game Solver
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={triggerNodeId}
            onChange={(e) => runSim(e.target.value)}
            className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs text-slate-100 focus:border-rose-500 focus:outline-none"
          >
            {scenarios.map((s) => (
              <option key={s.id} value={s.id}>
                {s.label}
              </option>
            ))}
          </select>
          <button
            onClick={() => runSim(triggerNodeId)}
            disabled={loading}
            className="flex items-center gap-1.5 rounded-xl bg-rose-500 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-rose-400 disabled:opacity-50"
          >
            <Play className="w-3.5 h-3.5" />
            {loading ? 'Simulating...' : 'Run 10,000 Trials'}
          </button>
        </div>
      </div>

      {sim && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
          {/* Concentric Chakravyuh Rings Visual + Contagion Metrics (Slide 14) */}
          <div className="xl:col-span-7 rounded-2xl border border-slate-800 bg-[#0B1120] p-5 space-y-5">
            <div className="grid grid-cols-3 gap-3">
              <div className="rounded-xl border border-rose-500/30 bg-rose-950/20 p-3.5">
                <div className="text-[11px] text-slate-400">Baseline Crown Reach</div>
                <div className="text-3xl font-bold font-display text-rose-400 mt-1">
                  {Math.round(sim.baselineReachProbability * 100)}%
                </div>
                <div className="text-[10px] text-slate-400 mt-0.5">
                  {sim.trials.toLocaleString()} simulated attacks ({sim.simulationMs}ms)
                </div>
              </div>

              <div className="rounded-xl border border-emerald-500/40 bg-emerald-950/20 p-3.5">
                <div className="text-[11px] text-slate-400">After Chakravyuh Plan</div>
                <div className="text-3xl font-bold font-display text-emerald-400 mt-1">
                  {Math.round(sim.postPlanReachProbability * 100)}%
                </div>
                <div className="text-[10px] text-emerald-300 mt-0.5">
                  3-layer minimax defense (budget=3)
                </div>
              </div>

              <div className="rounded-xl border border-amber-500/30 bg-slate-950/70 p-3.5">
                <div className="text-[11px] text-slate-400">Fix Highest Scores First</div>
                <div className="text-3xl font-bold font-display text-amber-300 mt-1">
                  {Math.round(sim.greedyBaselineProbability * 100)}%
                </div>
                <div className="text-[10px] text-slate-400 mt-0.5">
                  Greedy baseline, same budget=3
                </div>
              </div>
            </div>

            {/* Likeliest Attack Path */}
            <div className="space-y-2">
              <div className="text-xs font-semibold text-slate-300">
                Likeliest Contagion Path Forecast
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {sim.likeliestAttackPath.map((step, i) => (
                  <React.Fragment key={step.nodeId}>
                    <div className="rounded-xl border border-rose-500/40 bg-rose-950/20 px-3 py-2 text-xs">
                      <div className="font-semibold text-slate-100">{step.label}</div>
                      <div className="text-[10px] font-mono text-rose-300">
                        {i === 0 ? 'Breach trigger' : `Hop ${Math.round(step.hopProbability * 100)}% · Cum ${step.cumulativePct}%`}
                      </div>
                    </div>
                    {i < sim.likeliestAttackPath.length - 1 && (
                      <span className="text-rose-400 font-bold">→</span>
                    )}
                  </React.Fragment>
                ))}
              </div>
            </div>

            {/* Crown Jewel Impact Bars */}
            <div className="space-y-2.5">
              <div className="text-xs font-semibold text-slate-300">
                Crown Jewel Impact Probabilities (Before vs After Chakravyuh Plan)
              </div>
              {sim.crownJewelImpactProbabilities.map((cj) => (
                <div key={cj.jewelId} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-200">{cj.label}</span>
                    <span className="font-mono text-slate-300">
                      <span className="text-rose-400">{cj.beforePct}%</span> →{' '}
                      <span className="text-emerald-400">{cj.afterPct}%</span>
                    </span>
                  </div>
                  <div className="h-2.5 rounded-full bg-slate-900 overflow-hidden relative">
                    <div
                      className="h-full bg-rose-500/40 absolute left-0 top-0"
                      style={{ width: `${cj.beforePct}%` }}
                    />
                    <div
                      className="h-full bg-emerald-400 relative z-10 rounded-full"
                      style={{ width: `${Math.max(2, cj.afterPct)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right: Chakravyuh 3-Layer Defense Plan (Slide 14 right) */}
          <div className="xl:col-span-5 rounded-2xl border border-emerald-500/40 bg-[#0B1120] p-5 flex flex-col justify-between space-y-4">
            <div className="space-y-4">
              <div>
                <div className="text-[11px] uppercase tracking-wider text-emerald-400 font-semibold">
                  Chakravyuh Plan · Optimal 3-Layer Cuts
                </div>
                <h3 className="text-base font-bold text-slate-100 mt-0.5">
                  Where to Cut the Attack Graph
                </h3>
                <p className="text-xs text-slate-400 mt-1">
                  Game solver pits simulated attacker re-routing against defender controls until crown-jewel reach collapses.
                </p>
              </div>

              <div className="space-y-3">
                {sim.threeLayerPlan.map((step, idx) => (
                  <div
                    key={idx}
                    className="rounded-xl border border-slate-800 bg-slate-950/70 p-3.5 space-y-1"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-400">
                        {step.layer.replace('_', ' ')}
                      </span>
                      <span className="text-[11px] font-mono text-amber-300">
                        Cost {step.cost} · -{step.riskReductionPct}% risk
                      </span>
                    </div>
                    <div className="text-xs font-semibold text-slate-100">{step.action}</div>
                    <div className="text-[11px] text-slate-400">Target: {step.targetNode}</div>
                  </div>
                ))}
              </div>
            </div>

            <button
              onClick={() => onOpenSanjeevani(sim.threeLayerPlan[0]?.recipeId)}
              className="w-full flex items-center justify-center gap-2 rounded-xl bg-emerald-500 py-2.5 text-xs font-semibold text-slate-950 hover:bg-emerald-400 transition"
            >
              <Wrench className="w-4 h-4" />
              Execute First Cut in Sanjeevani
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export function SanjeevaniView({
  state,
  initialRecipeId,
  onStateChange,
}: {
  state: PlatformState;
  initialRecipeId?: string;
  onStateChange: () => void;
}) {
  const [selectedId, setSelectedId] = useState(initialRecipeId || 'rec-1');
  const [simulateFail, setSimulateFail] = useState(false);
  const [busy, setBusy] = useState(false);
  const [banner, setBanner] = useState<{ ok: boolean; msg: string } | null>(null);

  useEffect(() => {
    if (initialRecipeId) setSelectedId(initialRecipeId);
  }, [initialRecipeId]);

  const selected: RemediationRecipe =
    state.recipes.find((r) => r.id === selectedId) ?? state.recipes[0];

  const categories = [
    'DNS',
    'Web firewall',
    'Page security',
    'Access',
    'TLS',
    'Code and config',
    'Hosts (authorised)',
    'APIs and secrets',
  ];

  async function makerApprove() {
    setBusy(true);
    try {
      const res = await fetch('/api/sanjeevani/maker-approve', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ recipeId: selected.id }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setBanner({
        ok: true,
        msg: 'Step 3a complete: Maker approved. Ready for second-person Checker approval & Apply.',
      });
      onStateChange();
    } catch (err) {
      setBanner({ ok: false, msg: (err as Error).message });
    } finally {
      setBusy(false);
    }
  }

  async function applyAndVerify() {
    setBusy(true);
    try {
      const res = await fetch('/api/sanjeevani/apply', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          recipeId: selected.id,
          simulateHealthCheckFail: simulateFail,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setBanner({ ok: data.healthCheckPassed, msg: data.message });
      onStateChange();
    } catch (err) {
      setBanner({ ok: false, msg: (err as Error).message });
    } finally {
      setBusy(false);
    }
  }

  async function manualRollback() {
    setBusy(true);
    try {
      const res = await fetch('/api/sanjeevani/rollback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ recipeId: selected.id }),
      });
      if (res.ok) {
        setBanner({ ok: true, msg: `Rolled back ${selected.targetHost} to prior state.` });
        onStateChange();
      }
    } finally {
      setBusy(false);
    }
  }

  const pipelineSteps = [
    { key: 'suggested', label: '1 Suggest', done: true },
    { key: 'preview', label: '2 Preview', done: true },
    {
      key: 'maker_approved',
      label: '3 Approve',
      done: selected.makerApproved && selected.checkerApproved,
      active: selected.state === 'maker_approved',
    },
    {
      key: 'applied',
      label: '4 Apply',
      done: selected.state === 'applied' || selected.state === 'verified',
    },
    {
      key: 'verified',
      label: '5 Verify',
      done: selected.state === 'verified',
    },
    {
      key: 'rolled_back',
      label: '6 Roll back',
      done: selected.state === 'rolled_back',
      warn: selected.state === 'rolled_back',
    },
  ];

  return (
    <div className="space-y-5">
      {/* 6-Step Pipeline Header (Slide 15) */}
      <div className="rounded-2xl border border-emerald-500/30 bg-[#0B1120] p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="text-[11px] uppercase tracking-wider text-emerald-400 font-semibold">
              Signature Innovation 2 · Tested Reversible Recipes
            </div>
            <h2 className="text-base font-bold text-slate-100">
              Sanjeevani · One-Click Maker-Checker Remediation & Verification
            </h2>
          </div>
          <span className="text-[11px] text-slate-400">
            AI picks only from tested catalogue — never writes free-form shell commands
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-6 gap-2">
          {pipelineSteps.map((ps) => (
            <div
              key={ps.key}
              className={`rounded-xl border px-3 py-2 text-xs font-semibold text-center ${
                ps.warn
                  ? 'border-rose-500 bg-rose-500/20 text-rose-200'
                  : ps.done
                    ? 'border-emerald-500/60 bg-emerald-500/15 text-emerald-300'
                    : ps.active
                      ? 'border-amber-500/60 bg-amber-500/15 text-amber-200'
                      : 'border-slate-800 bg-slate-950/60 text-slate-500'
              }`}
            >
              {ps.label}
            </div>
          ))}
        </div>
      </div>

      {banner && (
        <div
          className={`rounded-xl border px-4 py-3 text-xs flex items-center gap-2 ${
            banner.ok
              ? 'border-emerald-500/50 bg-emerald-950/30 text-emerald-200'
              : 'border-rose-500/50 bg-rose-950/30 text-rose-200'
          }`}
        >
          {banner.ok ? (
            <CheckCircle2 className="w-4 h-4 shrink-0" />
          ) : (
            <AlertTriangle className="w-4 h-4 shrink-0" />
          )}
          <span>{banner.msg}</span>
        </div>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        {/* Recipe Catalogue */}
        <div className="xl:col-span-5 rounded-2xl border border-slate-800 bg-[#0B1120] p-4 space-y-3">
          <div className="text-xs font-semibold text-slate-300">
            Tested Recipe Catalogue ({state.recipes.length} ready fixes · 8 categories)
          </div>
          <div className="flex flex-wrap gap-1">
            {categories.map((c) => (
              <span
                key={c}
                className="rounded-md border border-slate-800 bg-slate-950 px-2 py-0.5 text-[10px] text-slate-400"
              >
                {c}
              </span>
            ))}
          </div>

          <div className="space-y-2 max-h-[420px] overflow-y-auto pr-1">
            {state.recipes.map((r) => (
              <button
                key={r.id}
                onClick={() => setSelectedId(r.id)}
                className={`w-full text-left rounded-xl border p-3 transition ${
                  selected.id === r.id
                    ? 'border-emerald-500/70 bg-emerald-950/20'
                    : 'border-slate-800 bg-slate-950/60 hover:border-slate-700'
                }`}
              >
                <div className="flex items-center justify-between text-[11px]">
                  <span className="text-emerald-300 font-semibold">{r.category}</span>
                  <span
                    className={`font-mono uppercase ${
                      r.state === 'verified'
                        ? 'text-emerald-400'
                        : r.state === 'rolled_back'
                          ? 'text-rose-400'
                          : 'text-amber-300'
                    }`}
                  >
                    {r.state}
                  </span>
                </div>
                <div className="text-xs font-semibold text-slate-100 mt-1">{r.name}</div>
                <div className="text-[11px] font-mono text-slate-400 mt-0.5">
                  {r.targetHost} · Risk {r.riskDrop[0]} → {r.riskDrop[1]}
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Selected Fix Executor (Slide 15 bottom right card) */}
        <div className="xl:col-span-7 rounded-2xl border border-emerald-500/40 bg-[#0B1120] p-5 space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <div className="text-xs font-semibold text-emerald-400 flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4" />
                Fix with Sanjeevani · {selected.category}
              </div>
              <h3 className="text-base font-bold text-slate-100 mt-1">{selected.name}</h3>
              <p className="text-xs text-slate-400 mt-1">{selected.description}</p>
            </div>
            <span className="rounded-full border border-emerald-500/40 bg-emerald-500/10 px-3 py-1 text-xs font-mono text-emerald-300">
              Risk {selected.riskDrop[0]} → {selected.riskDrop[1]}
            </span>
          </div>

          {/* Before / After Diff Preview */}
          <div className="rounded-xl border border-slate-800 bg-[#050914] p-4 font-mono text-xs space-y-2">
            <div className="text-rose-400">- Before: {selected.diffBefore}</div>
            <div className="text-emerald-400">+ After:  {selected.diffAfter}</div>
          </div>

          <div className="flex flex-wrap gap-2 text-[11px]">
            <span className="rounded-full border border-slate-700 bg-slate-900 px-3 py-1 text-slate-300">
              {selected.blastRadius}
            </span>
            <span className="rounded-full border border-emerald-500/40 bg-emerald-500/10 px-3 py-1 text-emerald-300">
              Rollback ready
            </span>
          </div>

          {/* Maker-Checker Status */}
          <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-3.5 flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-4">
              <span className={selected.makerApproved ? 'text-emerald-300' : 'text-slate-400'}>
                Maker: {selected.makerApproved ? `${selected.makerName} ✓` : 'Pending'}
              </span>
              <span className={selected.checkerApproved ? 'text-emerald-300' : 'text-slate-400'}>
                Checker: {selected.checkerApproved ? `${selected.checkerName} ✓` : 'Pending'}
              </span>
            </div>
            <label className="flex items-center gap-2 text-[11px] text-amber-300 cursor-pointer">
              <input
                type="checkbox"
                checked={simulateFail}
                onChange={(e) => setSimulateFail(e.target.checked)}
                className="accent-rose-500"
              />
              Simulate failed health check (test auto-rollback)
            </label>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={makerApprove}
              disabled={busy || selected.makerApproved}
              className="flex items-center gap-1.5 rounded-xl border border-amber-500/50 bg-amber-500/15 px-4 py-2 text-xs font-semibold text-amber-200 hover:bg-amber-500/25 disabled:opacity-40"
            >
              <UserCheck className="w-4 h-4" />
              1. Maker Approve
            </button>
            <button
              onClick={applyAndVerify}
              disabled={busy || selected.state === 'verified'}
              className="flex items-center gap-1.5 rounded-xl bg-emerald-500 px-5 py-2 text-xs font-semibold text-slate-950 hover:bg-emerald-400 disabled:opacity-40"
            >
              <Shield className="w-4 h-4" />
              2. Checker Approve & Apply
            </button>
            {selected.state === 'verified' && (
              <button
                onClick={manualRollback}
                disabled={busy}
                className="flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2 text-xs text-slate-300 hover:border-rose-500/50"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Rollback
              </button>
            )}
          </div>

          {selected.verificationEvidence && selected.verificationEvidence.length > 0 && (
            <div
              className={`rounded-xl border p-3.5 space-y-1 text-xs ${
                selected.state === 'rolled_back'
                  ? 'border-rose-500/40 bg-rose-950/20 text-rose-200'
                  : 'border-emerald-500/40 bg-emerald-950/20 text-emerald-200'
              }`}
            >
              <div className="font-semibold">
                {selected.state === 'rolled_back'
                  ? 'Automatic Rollback Evidence'
                  : `✓ Fixed & verified by fresh Jagrit scan`}
              </div>
              {selected.verificationEvidence.map((ev, i) => (
                <div key={i} className="text-[11px] opacity-90">
                  • {ev}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
