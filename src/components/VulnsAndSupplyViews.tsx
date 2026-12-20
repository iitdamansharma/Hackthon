import React, { useState } from 'react';
import {
  Activity,
  AlertOctagon,
  Bug,
  CheckCircle2,
  CreditCard,
  Filter,
  GitBranch,
  Layers,
  Radar,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import type { PlatformState } from '../../shared/types';

interface CveFunnel {
  stages: Array<{ key: string; label: string; count: number }>;
  dismissedFalsePositives: number;
  explicitFpTrapsCaught: number;
  fpReductionPct: number;
}

export function VulnerabilitiesView({
  state,
  cveFunnel,
}: {
  state: PlatformState;
  cveFunnel: CveFunnel;
}) {
  const [showDismissed, setShowDismissed] = useState(true);
  const visibleCves = state.vulnerabilities.filter(
    (v) => showDismissed || v.stage !== 'dismissed_fp',
  );

  return (
    <div className="space-y-5">
      {/* Top Row: StackPrint + CVE Truth Engine Funnel (Slide 9) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <div className="xl:col-span-6 rounded-2xl border border-slate-800 bg-[#0B1120] p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-slate-100 flex items-center gap-2">
              <Layers className="w-4 h-4 text-amber-400" />
              CVE Truth Engine Funnel ({cveFunnel.fpReductionPct}% False Alarms Eliminated)
            </h3>
            <span className="rounded-full border border-amber-500/40 bg-amber-500/10 px-2.5 py-0.5 text-[11px] text-amber-300">
              Evidence Floor Enforced
            </span>
          </div>
          <p className="text-xs text-slate-400">
            AI may only pick from official NVD CPE products and can never confirm or close a finding without a deterministic proof check.
          </p>

          <div className="space-y-2.5 pt-1">
            {cveFunnel.stages.map((st, idx) => {
              const max = cveFunnel.stages[0].count;
              const pct = Math.max(12, Math.round((st.count / max) * 100));
              const isFinal = st.key === 'confirmed';
              return (
                <div key={st.key} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className={isFinal ? 'font-semibold text-amber-300' : 'text-slate-300'}>
                      {idx + 1}. {st.label}
                    </span>
                    <span className="font-mono font-bold text-slate-100">{st.count}</span>
                  </div>
                  <div className="h-2.5 rounded-full bg-slate-900 overflow-hidden border border-slate-800">
                    <div
                      className={`h-full rounded-full ${
                        isFinal
                          ? 'bg-amber-400'
                          : idx === 3
                            ? 'bg-violet-400'
                            : 'bg-cyan-500/70'
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* StackPrint Fingerprints */}
        <div className="xl:col-span-6 rounded-2xl border border-slate-800 bg-[#0B1120] p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-slate-100">
              StackPrint Technology Fingerprints ({state.technologies.length} verified stacks)
            </h3>
            <span className="text-[11px] text-slate-400">CPE 2.3 Normalised</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-[260px] overflow-y-auto pr-1">
            {state.technologies.map((t) => (
              <div
                key={t.id}
                className="rounded-xl border border-slate-800 bg-slate-950/70 p-3 space-y-1"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-100">
                    {t.product} <span className="text-amber-300">{t.version}</span>
                  </span>
                  <span className="font-mono text-[11px] text-emerald-400">
                    {t.confidence.toFixed(2)}
                  </span>
                </div>
                <div className="text-[11px] font-mono text-slate-400 truncate">{t.host}</div>
                <div className="text-[10px] text-slate-500 truncate">{t.evidence[0]}</div>
                {t.previousVersion && (
                  <div className="text-[10px] text-cyan-300">
                    Changed from {t.previousVersion}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* CVE Table with False-Positive Traps */}
      <div className="rounded-2xl border border-slate-800 bg-[#0B1120] p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-semibold text-slate-100 flex items-center gap-2">
            <Bug className="w-4 h-4 text-rose-400" />
            CVE Applicability & False-Positive Reduction Log
          </h3>
          <button
            onClick={() => setShowDismissed(!showDismissed)}
            className="flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 py-1 text-xs text-slate-300 hover:border-amber-500/50"
          >
            <Filter className="w-3.5 h-3.5" />
            {showDismissed ? 'Showing False-Positive Traps' : 'Show Dismissed FPs'}
          </button>
        </div>

        <div className="space-y-2.5">
          {visibleCves.map((v) => {
            const isFp = v.stage === 'dismissed_fp';
            return (
              <div
                key={v.id}
                className={`rounded-xl border p-4 space-y-2 ${
                  isFp
                    ? 'border-slate-800/80 bg-slate-950/40 opacity-80'
                    : v.status === 'fixed'
                      ? 'border-emerald-500/40 bg-emerald-950/15'
                      : 'border-rose-500/30 bg-slate-950/80'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span className="font-mono text-xs font-bold text-amber-300">{v.cveId}</span>
                    <span className="text-xs font-semibold text-slate-100">{v.title}</span>
                  </div>
                  <div className="flex items-center gap-2 text-[11px]">
                    <span className="rounded-md bg-slate-900 border border-slate-700 px-2 py-0.5 font-mono">
                      CVSS {v.cvss}
                    </span>
                    <span className="rounded-md bg-slate-900 border border-slate-700 px-2 py-0.5 font-mono">
                      EPSS {Math.round(v.epss * 100)}%
                    </span>
                    {v.cisaKev && (
                      <span className="rounded-md bg-rose-500/20 border border-rose-500/40 px-2 py-0.5 text-rose-300 font-semibold">
                        CISA KEV
                      </span>
                    )}
                    <span
                      className={`rounded-full px-2.5 py-0.5 font-semibold ${
                        isFp
                          ? 'bg-slate-800 text-slate-400'
                          : v.status === 'fixed'
                            ? 'bg-emerald-500/20 text-emerald-300'
                            : 'bg-rose-500/20 text-rose-300'
                      }`}
                    >
                      {isFp
                        ? 'Dismissed False Alarm'
                        : v.status === 'fixed'
                          ? 'Fixed & Verified'
                          : `Confirmed · ${Math.round(v.confidence * 100)}%`}
                    </span>
                  </div>
                </div>

                <div className="text-xs text-slate-300">
                  <span className="font-mono text-cyan-300">{v.host}</span> ({v.product}{' '}
                  {v.version}) — {v.aiReasoning}
                </div>

                <div className="flex flex-wrap gap-2 pt-1">
                  {v.proofEvidence.map((pe, i) => (
                    <span
                      key={i}
                      className="inline-flex items-center gap-1 rounded-md border border-slate-800 bg-slate-900 px-2 py-0.5 text-[11px] text-slate-300"
                    >
                      {isFp ? (
                        <XCircle className="w-3 h-3 text-slate-500" />
                      ) : (
                        <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                      )}
                      {pe}
                    </span>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export function ThirdPartiesView({
  state,
  onSimulateChakravyuh,
  onLedgerUpdate,
}: {
  state: PlatformState;
  onSimulateChakravyuh: (triggerNodeId: string) => void;
  onLedgerUpdate: () => void;
}) {
  const [catFilter, setCatFilter] = useState('ALL');
  const [probeLoading, setProbeLoading] = useState(false);
  const [probeResult, setProbeResult] = useState<{
    targetUrl: string;
    syntheticTestCard: string;
    scriptObserved: string;
    exfiltrationBlocked: boolean;
    outboundAttempt: string;
    pciDssStatus: string;
  } | null>(null);

  const categories = [
    'ALL',
    'Cloud',
    'CDN',
    'Payments',
    'CRM',
    'HR',
    'Analytics',
    'External APIs',
    'Open-source',
  ];

  const vendors = state.vendors.filter(
    (v) => catFilter === 'ALL' || v.category === catFilter,
  );

  async function runScriptWatchProbe() {
    setProbeLoading(true);
    try {
      const res = await fetch('/api/script-watch/test', { method: 'POST' });
      const data = await res.json();
      setProbeResult(data.result);
      onLedgerUpdate();
    } finally {
      setProbeLoading(false);
    }
  }

  return (
    <div className="space-y-5">
      {/* Script Watch Interactive Synthetic Card Tester (Slide 10) */}
      <div className="rounded-2xl border border-amber-500/30 bg-[#0B1120] p-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="text-[11px] uppercase tracking-wider text-amber-400 font-semibold flex items-center gap-1.5">
              <CreditCard className="w-3.5 h-3.5" />
              Script Watch · PCI DSS 4.0.1 (6.4.3 & 11.6.1)
            </div>
            <h3 className="text-base font-bold text-slate-100">
              Headless Fake-Card Exfiltration Detector on pay.ausfb-lab.in
            </h3>
            <p className="text-xs text-slate-400">
              Types a dummy Luhn test card into checkout and monitors every outbound beacon to catch hijacked scripts by behaviour, not only file hash.
            </p>
          </div>
          <button
            onClick={runScriptWatchProbe}
            disabled={probeLoading}
            className="rounded-xl bg-amber-500 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-amber-400 disabled:opacity-50 shrink-0"
          >
            {probeLoading ? 'Testing Checkout...' : 'Run Script Watch Card Probe'}
          </button>
        </div>

        {probeResult && (
          <div
            className={`mt-4 rounded-xl border p-4 text-xs space-y-1.5 ${
              probeResult.exfiltrationBlocked
                ? 'border-emerald-500/50 bg-emerald-950/20'
                : 'border-rose-500/50 bg-rose-950/25'
            }`}
          >
            <div className="flex items-center justify-between font-semibold">
              <span
                className={
                  probeResult.exfiltrationBlocked ? 'text-emerald-300' : 'text-rose-300'
                }
              >
                {probeResult.pciDssStatus}
              </span>
              <span className="font-mono text-slate-400">{probeResult.syntheticTestCard}</span>
            </div>
            <div className="text-slate-200 font-mono">{probeResult.outboundAttempt}</div>
            <div className="text-slate-400">Script observed: {probeResult.scriptObserved}</div>
          </div>
        )}
      </div>

      {/* 3 Supply-Chain Attack Paths */}
      <div className="space-y-3">
        <h3 className="text-sm font-semibold text-slate-200 flex items-center gap-2">
          <GitBranch className="w-4 h-4 text-rose-400" />
          Supply-Chain Attack Paths (Including 4th Parties)
        </h3>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {state.supplyPaths.map((sp) => (
            <div
              key={sp.id}
              className="rounded-2xl border border-slate-800 bg-[#0B1120] p-4 flex flex-col justify-between space-y-3"
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="text-rose-300 font-semibold">{sp.mitreAttack}</span>
                  <span className="font-mono text-amber-300">
                    Reach {Math.round(sp.likelihood * 100)}%
                  </span>
                </div>
                <h4 className="text-xs font-bold text-slate-100">{sp.title}</h4>
                <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                  {sp.nodes.map((node, i) => (
                    <React.Fragment key={node.id}>
                      <span
                        className={`rounded-lg border px-2 py-1 ${
                          node.type === 'crown_jewel'
                            ? 'border-amber-500/50 bg-amber-500/10 text-amber-200'
                            : 'border-rose-500/40 bg-rose-500/10 text-rose-200'
                        }`}
                      >
                        {node.label}
                      </span>
                      {i < sp.nodes.length - 1 && <span className="text-slate-500">→</span>}
                    </React.Fragment>
                  ))}
                </div>
                <p className="text-[11px] text-slate-300 leading-relaxed">{sp.aiExplanation}</p>
              </div>
              <button
                onClick={() => onSimulateChakravyuh(sp.nodes[0].id)}
                className="w-full rounded-xl border border-rose-500/40 bg-rose-500/10 py-1.5 text-xs font-semibold text-rose-200 hover:bg-rose-500/20 transition"
              >
                Forecast Contagion in Chakravyuh
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* 25 Vendors across 8 categories */}
      <div className="rounded-2xl border border-slate-800 bg-[#0B1120] p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-semibold text-slate-100">
            Supply Web · {state.vendors.length} Third & Fourth-Party Dependencies
          </h3>
          <div className="flex flex-wrap gap-1.5 text-[11px]">
            {categories.map((c) => (
              <button
                key={c}
                onClick={() => setCatFilter(c)}
                className={`rounded-full px-2.5 py-0.5 border ${
                  catFilter === c
                    ? 'border-cyan-400 bg-cyan-500/15 text-cyan-300'
                    : 'border-slate-700 bg-slate-900 text-slate-400'
                }`}
              >
                {c}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
          {vendors.map((v) => (
            <div
              key={v.id}
              className={`rounded-xl border p-3.5 space-y-1.5 ${
                v.healthStatus === 'hijacked' || v.healthStatus === 'breached'
                  ? 'border-rose-500/50 bg-rose-950/15'
                  : 'border-slate-800 bg-slate-950/60'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-100">{v.name}</span>
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase ${
                    v.healthStatus === 'hijacked' || v.healthStatus === 'breached'
                      ? 'bg-rose-500/20 text-rose-300'
                      : v.healthStatus === 'degraded'
                        ? 'bg-amber-500/20 text-amber-300'
                        : 'bg-emerald-500/15 text-emerald-300'
                  }`}
                >
                  {v.healthStatus}
                </span>
              </div>
              <div className="text-[11px] text-cyan-300">
                {v.category} · {v.tier} party · Risk {v.riskScore}
              </div>
              <p className="text-[11px] text-slate-400">{v.summary}</p>
              <div className="text-[10px] text-slate-500">Found via: {v.discoveryMethod}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function ChangesView({
  state,
  onRunSweep,
}: {
  state: PlatformState;
  onRunSweep: () => void;
}) {
  const cadences = [
    { name: 'Certificate Transparency stream', freq: 'Live', pct: 95, color: 'bg-rose-400' },
    { name: 'DNS records & dangling CNAMEs', freq: 'Hourly', pct: 75, color: 'bg-amber-400' },
    { name: 'Threat feeds: KEV · NVD · EPSS · OSV · CERT-In', freq: 'Hourly', pct: 75, color: 'bg-amber-400' },
    { name: 'Web pages, APIs & checkout scripts', freq: 'Daily', pct: 55, color: 'bg-yellow-400' },
    { name: 'Ports (authorised scope only)', freq: 'Weekly', pct: 35, color: 'bg-cyan-400' },
  ];

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
      <div className="xl:col-span-4 rounded-2xl border border-slate-800 bg-[#0B1120] p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-slate-100 flex items-center gap-2">
            <Radar className="w-4 h-4 text-amber-400" />
            Jagrit Sweep Cadence
          </h3>
          <button
            onClick={onRunSweep}
            className="rounded-lg bg-cyan-500/15 border border-cyan-500/40 px-2.5 py-1 text-[11px] font-semibold text-cyan-300 hover:bg-cyan-500/25"
          >
            Trigger Sweep
          </button>
        </div>
        <div className="space-y-3">
          {cadences.map((c) => (
            <div key={c.name} className="space-y-1">
              <div className="flex justify-between text-xs">
                <span className="text-slate-300">{c.name}</span>
                <span className="font-mono text-amber-300">{c.freq}</span>
              </div>
              <div className="h-2 rounded-full bg-slate-900 overflow-hidden">
                <div className={`h-full rounded-full ${c.color}`} style={{ width: `${c.pct}%` }} />
              </div>
            </div>
          ))}
        </div>
        <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-200">
          Jagrit learns: new CVEs & threat advisories map to affected bank assets within minutes. AI-drafted read-only checks run only after lab validation & approval.
        </div>
      </div>

      <div className="xl:col-span-8 rounded-2xl border border-slate-800 bg-[#0B1120] p-5 space-y-3">
        <h3 className="text-sm font-semibold text-slate-100">
          Anomaly-Scored Change Feed ({state.changes.length} events)
        </h3>
        <div className="space-y-2.5">
          {state.changes.map((c) => (
            <div
              key={c.id}
              className="rounded-xl border border-slate-800 bg-slate-950/70 p-4 space-y-1.5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-[11px] text-amber-400">
                    {c.timestamp.slice(11, 16)} UTC
                  </span>
                  <span className="rounded-full border border-cyan-500/30 bg-cyan-500/10 px-2.5 py-0.5 text-[10px] font-semibold text-cyan-300">
                    {c.category}
                  </span>
                  <span className="font-mono text-xs text-slate-400">{c.assetHost}</span>
                </div>
                <div className="flex items-center gap-2 text-[11px]">
                  <span className="text-slate-400">
                    Significance{' '}
                    <strong className="text-rose-300">
                      {Math.round(c.significanceScore * 100)}
                    </strong>
                  </span>
                  <span className="text-slate-400">
                    Conf <strong>{Math.round(c.confidence * 100)}%</strong>
                  </span>
                </div>
              </div>
              <div className="text-xs font-semibold text-slate-100">{c.title}</div>
              <div className="text-xs text-slate-400">{c.detail}</div>
              <div className="text-[10px] text-slate-500">Source: {c.source}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
