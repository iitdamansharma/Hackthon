import React from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Clock,
  Eye,
  Flame,
  Radar,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Wrench,
} from 'lucide-react';
import type { PlatformState } from '../../shared/types';

export function OverviewAndDemo({
  state,
  onNavigate,
  onResetDemo,
  onSelectChakravyuh,
  onSelectSanjeevani,
}: {
  state: PlatformState;
  onNavigate: (view: string) => void;
  onResetDemo: () => void;
  onSelectChakravyuh: (triggerNodeId: string) => void;
  onSelectSanjeevani: (recipeId?: string) => void;
}) {
  const openFindings = state.findings.filter((f) => f.status === 'open');
  const actNowCount = openFindings.filter((f) => f.actionDecision === 'Act').length;
  const shadowCount = state.assets.filter(
    (a) => a.attribution === 'ours' && a.inventoryStatus === 'shadow',
  ).length;
  const undocApiCount = state.apis.filter((a) => !a.documented).length;
  const checkoutHealed =
    state.findings.find((f) => f.id === 'find-1')?.status === 'fixed';
  const contagionIndex = checkoutHealed ? 0.6 : 2.4;

  const sixQuestions = [
    {
      q: 'What do we have online?',
      engine: 'Drishti · API Atlas',
      answer: `${state.assets.length} hosts mapped across 3 domains (${shadowCount} forgotten shadow sites, 5 orphaned).`,
      view: 'assets',
    },
    {
      q: 'Which outside companies do we depend on?',
      engine: 'Supply Web · Script Watch',
      answer: `${state.vendors.length} vendors across 8 categories + 4th-party ring & ${state.supplyPaths.length} attack paths.`,
      view: 'third_parties',
    },
    {
      q: 'What is actually weak?',
      engine: 'StackPrint · CVE Truth Engine',
      answer: `${state.vulnerabilities.filter((v) => v.stage === 'confirmed').length} confirmed flaws with proof (${state.vulnerabilities.filter((v) => v.stage === 'dismissed_fp').length} false-alarm traps dismissed).`,
      view: 'vulnerabilities',
    },
    {
      q: 'What changed overnight?',
      engine: 'Jagrit Continuous Monitor',
      answer: `${state.changes.length} scored changes — checkout script change & new promo subdomain flagged in minutes.`,
      view: 'changes',
    },
    {
      q: 'What is the biggest danger right now?',
      engine: 'Risk Compass · The Eye',
      answer: checkoutHealed
        ? 'Checkout hijack healed! Top open risk: Exposed UAT KYC portal.'
        : 'Checkout script stealing fake test card (Score 92 · 41% reach to Payments).',
      view: 'eye',
    },
    {
      q: 'Can we fix it safely in one click?',
      engine: 'Chakravyuh · Sanjeevani',
      answer: 'Maker-checker preview, tested recipes, Jagrit re-scan proof & automatic rollback.',
      view: 'sanjeevani',
    },
  ];

  return (
    <div className="space-y-6">
      {/* KPI Overview Tiles matching Slide 13 */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3.5">
        <button
          onClick={() => onNavigate('assets')}
          className="text-left rounded-2xl border border-slate-800 bg-[#0B1120] p-4 hover:border-amber-500/40 transition"
        >
          <div className="text-xs text-slate-400">Exposed assets</div>
          <div className="mt-1 flex items-baseline justify-between">
            <span className="text-2xl font-bold font-display text-slate-100">
              {state.assets.filter((a) => a.isActive).length}
            </span>
            <span className="text-[11px] text-amber-400">+2 today</span>
          </div>
        </button>

        <button
          onClick={() => onNavigate('shadow')}
          className="text-left rounded-2xl border border-slate-800 bg-[#0B1120] p-4 hover:border-rose-500/40 transition"
        >
          <div className="text-xs text-slate-400">Shadow assets</div>
          <div className="mt-1 flex items-baseline justify-between">
            <span className="text-2xl font-bold font-display text-slate-100">{shadowCount}</span>
            <span className="text-[11px] text-rose-400">outside CMDB</span>
          </div>
        </button>

        <button
          onClick={() => onNavigate('apis')}
          className="text-left rounded-2xl border border-slate-800 bg-[#0B1120] p-4 hover:border-cyan-500/40 transition"
        >
          <div className="text-xs text-slate-400">APIs mapped</div>
          <div className="mt-1 flex items-baseline justify-between">
            <span className="text-2xl font-bold font-display text-slate-100">{state.apis.length}</span>
            <span className="text-[11px] text-rose-400">{undocApiCount} undocumented</span>
          </div>
        </button>

        <button
          onClick={() => onNavigate('eye')}
          className="text-left rounded-2xl border border-slate-800 bg-[#0B1120] p-4 hover:border-rose-500/40 transition"
        >
          <div className="text-xs text-slate-400">Act now</div>
          <div className="mt-1 flex items-baseline justify-between">
            <span className="text-2xl font-bold font-display text-rose-400">{actNowCount}</span>
            <span className="text-[11px] text-slate-400">SSVC Priority</span>
          </div>
        </button>

        <button
          onClick={() => onSelectChakravyuh('v-pulse')}
          className="text-left rounded-2xl border border-slate-800 bg-[#0B1120] p-4 hover:border-emerald-500/40 transition col-span-2 lg:col-span-1"
        >
          <div className="text-xs text-slate-400">Contagion index</div>
          <div className="mt-1 flex items-baseline justify-between">
            <span
              className={`text-2xl font-bold font-display ${
                checkoutHealed ? 'text-emerald-400' : 'text-amber-300'
              }`}
            >
              {contagionIndex.toFixed(1)}
            </span>
            <span className="text-[11px] text-emerald-400">
              {checkoutHealed ? '↓ healed!' : '↓ 0.6 after plan'}
            </span>
          </div>
        </button>
      </div>

      {/* 2:14 AM -> 2:20 AM Six-Minute Live Incident Story (Slide 4 & Slide 16) */}
      <div className="rounded-2xl border border-amber-500/30 bg-gradient-to-br from-[#0B1120] via-[#0B1120] to-[#130D1A] p-5">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div>
            <div className="text-[11px] uppercase tracking-wider text-amber-400 font-semibold flex items-center gap-1.5">
              <Flame className="w-3.5 h-3.5 text-rose-400" />
              Friday, 2:14 AM Scenario · Six Minutes Instead of Three Weeks
            </div>
            <h2 className="text-lg font-bold text-slate-100 mt-0.5">
              {checkoutHealed
                ? 'Checkout Script Hijack Neutralised & Verified Safe in 6 Minutes'
                : 'Active Supply-Chain Attack on pay.ausfb-lab.in Checkout Page'}
            </h2>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={onResetDemo}
              className="flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs text-slate-300 hover:border-amber-500/50 transition"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Replay 2:14 AM Incident
            </button>
            <button
              onClick={() => onNavigate('eye')}
              className="flex items-center gap-1.5 rounded-xl bg-amber-500 px-3 py-1.5 text-xs font-semibold text-slate-950 hover:bg-amber-400 transition"
            >
              <Eye className="w-3.5 h-3.5" />
              Open The Eye
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          {/* Without Trinetra */}
          <div className="lg:col-span-4 rounded-xl border border-rose-500/25 bg-rose-950/15 p-4 space-y-2.5">
            <div className="text-xs font-semibold text-rose-300 uppercase tracking-wider">
              Without Trinetra (3 Weeks)
            </div>
            <div className="text-xs text-slate-300 space-y-1.5">
              <p>
                <span className="font-mono text-rose-400">2:14 AM</span> Analytics vendor CDN changes owner; nobody remembers it.
              </p>
              <p>
                <span className="font-mono text-rose-400">+3 wks</span> Customers report card fraud. Scanners raised hundreds of unrelated criticals.
              </p>
              <p className="text-rose-200 font-medium pt-1">
                Ending: Weeks of exposure, losses, no CERT-In evidence trail.
              </p>
            </div>
          </div>

          {/* With Trinetra Interactive 4-Step Pipeline */}
          <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
            <button
              onClick={() => onNavigate('changes')}
              className="text-left rounded-xl border border-emerald-500/30 bg-slate-900/70 p-3.5 hover:border-emerald-400 transition flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between text-xs font-mono text-emerald-400">
                  <span>02:14 AM</span>
                  <Radar className="w-3.5 h-3.5" />
                </div>
                <div className="text-xs font-bold text-slate-100 mt-1.5">Jagrit Sees Change</div>
                <p className="text-[11px] text-slate-400 mt-1">
                  PulseMetrics script hash changed & sends data to new domain.
                </p>
              </div>
              <span className="mt-2 inline-flex items-center gap-1 text-[11px] text-emerald-300">
                Inspect feed <ArrowRight className="w-3 h-3" />
              </span>
            </button>

            <button
              onClick={() => onNavigate('third_parties')}
              className="text-left rounded-xl border border-emerald-500/30 bg-slate-900/70 p-3.5 hover:border-emerald-400 transition flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between text-xs font-mono text-emerald-400">
                  <span>02:15 AM</span>
                  <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
                </div>
                <div className="text-xs font-bold text-slate-100 mt-1.5">Script Watch Catches It</div>
                <p className="text-[11px] text-slate-400 mt-1">
                  Types fake test card; proves script exfiltrates PAN to external host.
                </p>
              </div>
              <span className="mt-2 inline-flex items-center gap-1 text-[11px] text-amber-300">
                Run card probe <ArrowRight className="w-3 h-3" />
              </span>
            </button>

            <button
              onClick={() => onSelectChakravyuh('v-pulse')}
              className="text-left rounded-xl border border-rose-500/35 bg-slate-900/70 p-3.5 hover:border-rose-400 transition flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between text-xs font-mono text-rose-300">
                  <span>02:16 AM</span>
                  <Sparkles className="w-3.5 h-3.5" />
                </div>
                <div className="text-xs font-bold text-slate-100 mt-1.5">Chakravyuh: 41% Reach</div>
                <p className="text-[11px] text-slate-400 mt-1">
                  10k trials show 41% reach to Payments; proposes 3-layer defense plan.
                </p>
              </div>
              <span className="mt-2 inline-flex items-center gap-1 text-[11px] text-rose-300">
                Simulate breach <ArrowRight className="w-3 h-3" />
              </span>
            </button>

            <button
              onClick={() => onSelectSanjeevani('rec-1')}
              className={`text-left rounded-xl border p-3.5 transition flex flex-col justify-between ${
                checkoutHealed
                  ? 'border-emerald-400 bg-emerald-950/30'
                  : 'border-emerald-500/40 bg-emerald-950/15 hover:border-emerald-400'
              }`}
            >
              <div>
                <div className="flex items-center justify-between text-xs font-mono text-emerald-300">
                  <span>02:20 AM</span>
                  {checkoutHealed ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  ) : (
                    <Wrench className="w-3.5 h-3.5" />
                  )}
                </div>
                <div className="text-xs font-bold text-slate-100 mt-1.5">
                  {checkoutHealed ? 'Healed & Verified Safe' : 'Sanjeevani 1-Click Fix'}
                </div>
                <p className="text-[11px] text-slate-400 mt-1">
                  {checkoutHealed
                    ? 'CSP + SRI applied, dual-approved & re-scanned safe!'
                    : 'Dual approve CSP+SRI recipe, apply & re-verify automatically.'}
                </p>
              </div>
              <span className="mt-2 inline-flex items-center gap-1 text-[11px] text-emerald-300 font-semibold">
                {checkoutHealed ? 'View verification' : 'Fix now'} <ArrowRight className="w-3 h-3" />
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* Six Simple Questions Every Morning */}
      <div>
        <h3 className="text-sm font-semibold text-slate-200 mb-3">
          Six Questions Trinetra Answers Every Morning
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3.5">
          {sixQuestions.map((item) => (
            <button
              key={item.q}
              onClick={() => onNavigate(item.view)}
              className="text-left rounded-2xl border border-slate-800 bg-[#0B1120] p-4 hover:border-amber-500/50 transition group"
            >
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-medium text-amber-400">{item.engine}</span>
                <ArrowRight className="w-3.5 h-3.5 text-slate-500 group-hover:text-amber-400 transition" />
              </div>
              <div className="text-sm font-semibold text-slate-100 mt-1">{item.q}</div>
              <p className="text-xs text-slate-400 mt-1.5 leading-relaxed">{item.answer}</p>
            </button>
          ))}
        </div>
      </div>

      {/* Risk Compass Top 5 + Jagrit Recent Feed */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <div className="xl:col-span-7 rounded-2xl border border-slate-800 bg-[#0B1120] p-4">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h3 className="text-sm font-semibold text-slate-100">
                Risk Compass · What to Fix First
              </h3>
              <p className="text-[11px] text-slate-400">
                Ranked by Severity × Exploitability × Exposure × Criticality × Importance × Confidence
              </p>
            </div>
            <button
              onClick={() => onNavigate('eye')}
              className="text-xs text-amber-400 hover:underline"
            >
              Open in The Eye
            </button>
          </div>
          <div className="space-y-2.5">
            {[...state.findings]
              .sort((a, b) => b.riskScore - a.riskScore)
              .slice(0, 5)
              .map((f, idx) => (
                <div
                  key={f.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-slate-800/80 bg-slate-950/60 px-3.5 py-2.5"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="text-sm font-bold font-mono text-amber-400 w-4">
                      {idx + 1}
                    </span>
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-slate-100 truncate">
                        {f.title}
                      </div>
                      <div className="text-[11px] text-slate-400 truncate">
                        {f.subtitle} · ₹{f.estimatedLossInrLakhs[0]}–{f.estimatedLossInrLakhs[1]}L sim loss
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2.5 shrink-0">
                    <span className="text-base font-bold font-mono text-slate-100">
                      {f.riskScore}
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                        f.status === 'fixed'
                          ? 'bg-emerald-500/20 text-emerald-300'
                          : f.actionDecision === 'Act'
                            ? 'bg-rose-500/20 text-rose-300'
                            : 'bg-amber-500/20 text-amber-300'
                      }`}
                    >
                      {f.status === 'fixed' ? 'Safe' : f.actionDecision}
                    </span>
                  </div>
                </div>
              ))}
          </div>
        </div>

        <div className="xl:col-span-5 rounded-2xl border border-slate-800 bg-[#0B1120] p-4">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-semibold text-slate-100 flex items-center gap-2">
              <Clock className="w-4 h-4 text-cyan-400" />
              Jagrit Overnight Change Feed
            </h3>
            <button
              onClick={() => onNavigate('changes')}
              className="text-xs text-cyan-400 hover:underline"
            >
              View all
            </button>
          </div>
          <div className="space-y-2.5">
            {state.changes.slice(0, 5).map((c) => (
              <div
                key={c.id}
                className="rounded-xl border border-slate-800/80 bg-slate-950/60 p-3 space-y-1"
              >
                <div className="flex items-center justify-between text-[11px]">
                  <span className="font-mono text-cyan-300">{c.category}</span>
                  <span className="text-slate-500">
                    Sig {Math.round(c.significanceScore * 100)} · Conf {Math.round(c.confidence * 100)}%
                  </span>
                </div>
                <div className="text-xs font-medium text-slate-100">{c.title}</div>
                <div className="text-[11px] text-slate-400">{c.assetHost}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
