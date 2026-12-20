import React, { useMemo, useState } from 'react';
import {
  Globe,
  Search,
  Server,
  ShieldAlert,
  Sparkles,
  CheckCircle2,
  XCircle,
  Lock,
  Unlock,
  AlertTriangle,
} from 'lucide-react';
import type { ExternalAsset, PlatformState } from '../../shared/types';

interface PassiveReport {
  domain: string;
  mode: string;
  checkedAt: string;
  dnsRecords: { type: string; value: string }[];
  discoveredSubdomains: string[];
  notes: string[];
}

export function AssetsView({
  state,
  onLedgerUpdate,
}: {
  state: PlatformState;
  onLedgerUpdate: () => void;
}) {
  const [search, setSearch] = useState('');
  const [invFilter, setInvFilter] = useState<string>('ALL');
  const [envFilter, setEnvFilter] = useState<string>('ALL');
  const [selectedAssetId, setSelectedAssetId] = useState<string>('asset-loans-test');
  const [passiveDomain, setPassiveDomain] = useState('ausfb-lab.in');
  const [passiveLoading, setPassiveLoading] = useState(false);
  const [passiveReport, setPassiveReport] = useState<PassiveReport | null>(null);

  const filtered = useMemo(() => {
    return state.assets.filter((a) => {
      if (invFilter === 'shadow' && !(a.attribution === 'ours' && a.inventoryStatus === 'shadow')) return false;
      if (invFilter === 'orphaned' && a.inventoryStatus !== 'orphaned') return false;
      if (invFilter === 'impostor' && a.attribution !== 'impostor') return false;
      if (invFilter === 'known' && a.inventoryStatus !== 'known') return false;
      if (envFilter !== 'ALL' && a.environment !== envFilter) return false;
      if (search && !`${a.host} ${a.businessUnit} ${a.ip}`.toLowerCase().includes(search.toLowerCase())) {
        return false;
      }
      return true;
    });
  }, [state.assets, invFilter, envFilter, search]);

  const selectedAsset: ExternalAsset | undefined =
    state.assets.find((a) => a.id === selectedAssetId) ?? filtered[0];

  async function handlePassiveLookup() {
    setPassiveLoading(true);
    try {
      const res = await fetch('/api/passive-discover', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ domain: passiveDomain }),
      });
      const data = await res.json();
      if (data.report) {
        setPassiveReport(data.report);
        onLedgerUpdate();
      }
    } finally {
      setPassiveLoading(false);
    }
  }

  return (
    <div className="space-y-5">
      {/* Live Passive Discovery Bar (Task 1) */}
      <div className="rounded-2xl border border-slate-800 bg-[#0B1120] p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-semibold text-slate-100 flex items-center gap-2">
              <Globe className="w-4 h-4 text-amber-400" />
              Drishti Live Passive Discovery (CT Logs & Public DNS)
            </h3>
            <p className="text-xs text-slate-400">
              Zero intrusive packets sent to target. Queries public DNS-over-HTTPS & crt.sh logs.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <input
              type="text"
              value={passiveDomain}
              onChange={(e) => setPassiveDomain(e.target.value)}
              placeholder="e.g. ausfb-lab.in"
              className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs text-slate-100 focus:border-amber-500 focus:outline-none"
            />
            <button
              onClick={handlePassiveLookup}
              disabled={passiveLoading}
              className="rounded-xl bg-amber-500 px-3.5 py-1.5 text-xs font-semibold text-slate-950 hover:bg-amber-400 disabled:opacity-50"
            >
              {passiveLoading ? 'Querying...' : 'Run Passive Sweep'}
            </button>
          </div>
        </div>

        {passiveReport && (
          <div className="mt-3 rounded-xl border border-cyan-500/30 bg-slate-950/80 p-3 text-xs space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-cyan-300">
                Passive Report for {passiveReport.domain} ({passiveReport.mode})
              </span>
              <span className="text-slate-500">{passiveReport.notes[0]}</span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <div className="text-[11px] text-slate-400 mb-1">DNS Records</div>
                <div className="space-y-1 max-h-28 overflow-y-auto font-mono text-[11px]">
                  {passiveReport.dnsRecords.map((r, i) => (
                    <div key={i} className="text-slate-300">
                      <span className="text-amber-400">{r.type}</span> {r.value}
                    </div>
                  ))}
                  {passiveReport.dnsRecords.length === 0 && (
                    <span className="text-slate-500">No DNS rows returned</span>
                  )}
                </div>
              </div>
              <div>
                <div className="text-[11px] text-slate-400 mb-1">
                  CT Subdomains ({passiveReport.discoveredSubdomains.length})
                </div>
                <div className="flex flex-wrap gap-1.5 max-h-28 overflow-y-auto">
                  {passiveReport.discoveredSubdomains.map((s) => (
                    <span
                      key={s}
                      className="rounded-md border border-slate-700 bg-slate-900 px-2 py-0.5 font-mono text-[11px] text-slate-200"
                    >
                      {s}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Filters + Table + Attribution Inspector (Slide 7) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <div className="xl:col-span-7 rounded-2xl border border-slate-800 bg-[#0B1120] p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="relative flex-1 min-w-[200px]">
              <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-2.5" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search 80 discovered hosts, IPs, business units..."
                className="w-full rounded-xl border border-slate-800 bg-slate-950 pl-8 pr-3 py-1.5 text-xs text-slate-100 focus:border-amber-500 focus:outline-none"
              />
            </div>

            <div className="flex flex-wrap gap-1.5 text-[11px]">
              {[
                ['ALL', `All (${state.assets.length})`],
                ['shadow', 'Shadow (10)'],
                ['orphaned', 'Orphaned (5)'],
                ['impostor', 'Impostor (3)'],
              ].map(([k, label]) => (
                <button
                  key={k}
                  onClick={() => setInvFilter(k)}
                  className={`rounded-full px-2.5 py-1 border ${
                    invFilter === k
                      ? 'border-amber-500 bg-amber-500/15 text-amber-300'
                      : 'border-slate-700 bg-slate-900 text-slate-400'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5 text-[11px]">
            {['ALL', 'Production', 'UAT', 'QA', 'Development', 'Testing', 'Sandbox'].map((e) => (
              <button
                key={e}
                onClick={() => setEnvFilter(e)}
                className={`rounded-lg px-2 py-0.5 border ${
                  envFilter === e
                    ? 'border-cyan-500 bg-cyan-500/15 text-cyan-300'
                    : 'border-slate-800 bg-slate-950 text-slate-400'
                }`}
              >
                {e}
              </button>
            ))}
          </div>

          <div className="overflow-x-auto max-h-[460px] overflow-y-auto">
            <table className="w-full text-left text-xs">
              <thead className="sticky top-0 bg-[#0B1120] text-[11px] text-slate-400 border-b border-slate-800">
                <tr>
                  <th className="py-2 pr-3">Host</th>
                  <th className="py-2 pr-3">Env</th>
                  <th className="py-2 pr-3">Status</th>
                  <th className="py-2 pr-3">Attribution</th>
                  <th className="py-2">BU</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {filtered.map((a) => (
                  <tr
                    key={a.id}
                    onClick={() => setSelectedAssetId(a.id)}
                    className={`cursor-pointer hover:bg-slate-900/70 ${
                      selectedAsset?.id === a.id ? 'bg-amber-500/10' : ''
                    }`}
                  >
                    <td className="py-2 pr-3 font-mono text-slate-100">{a.host}</td>
                    <td className="py-2 pr-3">
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] ${
                          a.environment === 'Production'
                            ? 'bg-emerald-500/15 text-emerald-300'
                            : 'bg-amber-500/15 text-amber-300'
                        }`}
                      >
                        {a.environment}
                      </span>
                    </td>
                    <td className="py-2 pr-3">
                      <span
                        className={`text-[11px] ${
                          a.attribution === 'impostor'
                            ? 'text-rose-400 font-semibold'
                            : a.inventoryStatus === 'shadow'
                              ? 'text-rose-300'
                              : a.inventoryStatus === 'orphaned'
                                ? 'text-orange-300'
                                : 'text-slate-400'
                        }`}
                      >
                        {a.attribution === 'impostor' ? 'Impostor' : a.inventoryStatus}
                      </span>
                    </td>
                    <td className="py-2 pr-3 font-mono text-amber-300">
                      {Math.round(a.attributionConfidence * 100)}%
                    </td>
                    <td className="py-2 text-slate-400 truncate max-w-[120px]">{a.businessUnit}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right: Drishti Attribution & Environment Inspector (Slide 7) */}
        <div className="xl:col-span-5 rounded-2xl border border-slate-800 bg-[#0B1120] p-5 space-y-4">
          {selectedAsset ? (
            <>
              <div>
                <div className="text-[11px] uppercase tracking-wider text-amber-400 font-semibold">
                  Drishti Attribution & Environment Inspector
                </div>
                <h3 className="text-base font-bold font-mono text-slate-100 mt-1">
                  {selectedAsset.host}
                </h3>
                <div className="flex flex-wrap gap-2 mt-2">
                  <span className="rounded-full border border-emerald-500/40 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] text-emerald-300">
                    {selectedAsset.attribution === 'impostor' ? 'Impostor' : 'Ours'} ·{' '}
                    {Math.round(selectedAsset.attributionConfidence * 100)}%
                  </span>
                  {selectedAsset.inventoryStatus === 'shadow' && (
                    <span className="rounded-full border border-rose-500/40 bg-rose-500/10 px-2.5 py-0.5 text-[11px] text-rose-300">
                      Not in CMDB (Shadow)
                    </span>
                  )}
                  <span className="rounded-full border border-amber-500/40 bg-amber-500/10 px-2.5 py-0.5 text-[11px] text-amber-300">
                    {selectedAsset.environment} · {Math.round(selectedAsset.environmentConfidence * 100)}%
                  </span>
                  {selectedAsset.containsRealisticData && selectedAsset.environment !== 'Production' && (
                    <span className="rounded-full border border-rose-500/60 bg-rose-500/20 px-2.5 py-0.5 text-[11px] text-rose-200 font-semibold">
                      Realistic PII Data Exposed
                    </span>
                  )}
                </div>
              </div>

              {/* Why Trinetra thinks it is ours (Slide 7) */}
              <div className="space-y-2.5 pt-2 border-t border-slate-800">
                <div className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold">
                  Why Trinetra Thinks It Belongs To Us
                </div>
                {selectedAsset.attributionSignals.map((sig) => (
                  <div key={sig.signal} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-200 flex items-center gap-1.5">
                        {sig.matched ? (
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                        ) : (
                          <XCircle className="w-3.5 h-3.5 text-slate-600" />
                        )}
                        {sig.label}
                      </span>
                      <span className="font-mono text-[11px] text-slate-400">
                        w={sig.weight.toFixed(2)}
                      </span>
                    </div>
                    <div className="h-1.5 rounded-full bg-slate-800 overflow-hidden">
                      <div
                        className={`h-full rounded-full ${
                          sig.matched ? 'bg-amber-400' : 'bg-slate-700'
                        }`}
                        style={{ width: sig.matched ? `${Math.min(100, sig.weight * 380)}%` : '8%' }}
                      />
                    </div>
                    <div className="text-[11px] text-slate-500">{sig.evidence}</div>
                  </div>
                ))}
              </div>

              <div className="pt-2 border-t border-slate-800 space-y-1.5">
                <div className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold">
                  Environment Classifier Clues & Discovery Sources
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {selectedAsset.discoverySources.map((s) => (
                    <span
                      key={s}
                      className="rounded-md border border-cyan-500/30 bg-cyan-500/10 px-2 py-0.5 text-[11px] text-cyan-200"
                    >
                      {s}
                    </span>
                  ))}
                </div>
                <ul className="text-xs text-slate-300 space-y-1 pt-1">
                  {selectedAsset.environmentClues.map((c, i) => (
                    <li key={i}>• {c}</li>
                  ))}
                </ul>
              </div>
            </>
          ) : null}
        </div>
      </div>
    </div>
  );
}

export function ApisView({ state }: { state: PlatformState }) {
  const [protoFilter, setProtoFilter] = useState('ALL');
  const apis = state.apis.filter(
    (a) => protoFilter === 'ALL' || a.protocol === protoFilter,
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-800 bg-[#0B1120] p-4">
        <div>
          <h3 className="text-sm font-semibold text-slate-100">
            API Atlas · REST, SOAP & GraphQL Risk Inventory ({state.apis.length} APIs)
          </h3>
          <p className="text-xs text-slate-400">
            Detects undocumented, unauthenticated & deprecated zombie APIs (OWASP API9:2023).
          </p>
        </div>
        <div className="flex gap-1.5 text-xs">
          {['ALL', 'REST', 'SOAP', 'GraphQL'].map((p) => (
            <button
              key={p}
              onClick={() => setProtoFilter(p)}
              className={`rounded-lg px-3 py-1 border ${
                protoFilter === p
                  ? 'border-amber-500 bg-amber-500/15 text-amber-300'
                  : 'border-slate-700 bg-slate-900 text-slate-400'
              }`}
            >
              {p}
            </button>
          ))}
        </div>
      </div>

      <div className="rounded-2xl border border-slate-800 bg-[#0B1120] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-950/70 text-[11px] text-slate-400 border-b border-slate-800">
              <tr>
                <th className="py-3 px-4">Endpoint</th>
                <th className="py-3 px-3">Type</th>
                <th className="py-3 px-3">Ver</th>
                <th className="py-3 px-3">Auth</th>
                <th className="py-3 px-3">Docs</th>
                <th className="py-3 px-3">Exposure</th>
                <th className="py-3 px-3">Risk</th>
                <th className="py-3 px-4">AI Explanation & Evidence</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {apis.map((api) => (
                <tr key={api.id} className="hover:bg-slate-900/40">
                  <td className="py-3 px-4 font-mono text-slate-100">
                    <div>{api.path}</div>
                    <div className="text-[11px] text-slate-500">{api.host}</div>
                  </td>
                  <td className="py-3 px-3 text-cyan-300">{api.protocol}</td>
                  <td className="py-3 px-3 font-mono text-slate-300">{api.version}</td>
                  <td className="py-3 px-3">
                    <span
                      className={`inline-flex items-center gap-1 font-medium ${
                        api.authMechanism === 'None' ? 'text-rose-400' : 'text-slate-200'
                      }`}
                    >
                      {api.authMechanism === 'None' ? (
                        <Unlock className="w-3 h-3" />
                      ) : (
                        <Lock className="w-3 h-3 text-emerald-400" />
                      )}
                      {api.authMechanism}
                    </span>
                  </td>
                  <td className="py-3 px-3">
                    <span
                      className={
                        api.documented ? 'text-slate-300' : 'text-rose-300 font-semibold'
                      }
                    >
                      {api.docSource}
                      {api.isZombie ? ' · zombie' : ''}
                    </span>
                  </td>
                  <td className="py-3 px-3 text-slate-300">{api.exposure}</td>
                  <td className="py-3 px-3">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                        api.riskLevel === 'Critical'
                          ? 'bg-rose-500/20 text-rose-300'
                          : api.riskLevel === 'High'
                            ? 'bg-orange-500/20 text-orange-300'
                            : api.riskLevel === 'Medium'
                              ? 'bg-amber-500/20 text-amber-300'
                              : 'bg-emerald-500/20 text-emerald-300'
                      }`}
                    >
                      {api.riskLevel}
                    </span>
                  </td>
                  <td className="py-3 px-4 max-w-xs">
                    <div className="text-slate-300">{api.aiSummary}</div>
                    <div className="text-[11px] text-slate-500 mt-0.5">
                      Conf {Math.round(api.confidence * 100)}% · {api.evidence[0]}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export function InfrastructureView({ state }: { state: PlatformState }) {
  const activeAssets = state.assets.filter((a) => a.isActive);
  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-slate-800 bg-[#0B1120] p-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-sm font-semibold text-slate-100 flex items-center gap-2">
            <Server className="w-4 h-4 text-cyan-400" />
            Infrastructure, ASN, Cloud/CDN & TLS Posture
          </h3>
          <p className="text-xs text-slate-400">
            Passively maps IPs, ASNs, cloud regions, CDN/WAF bypasses, open ports & weak TLS configs.
          </p>
        </div>
        <div className="flex gap-3 text-xs">
          <span className="rounded-xl border border-slate-700 bg-slate-900 px-3 py-1.5">
            Direct Origin (No WAF):{' '}
            <strong className="text-rose-300">
              {activeAssets.filter((a) => a.cdnWaf.includes('None')).length}
            </strong>
          </span>
          <span className="rounded-xl border border-slate-700 bg-slate-900 px-3 py-1.5">
            Weak TLS / Ciphers:{' '}
            <strong className="text-amber-300">
              {activeAssets.filter((a) => a.tls.weakCiphers).length}
            </strong>
          </span>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-800 bg-[#0B1120] overflow-x-auto max-h-[540px] overflow-y-auto">
        <table className="w-full text-left text-xs">
          <thead className="sticky top-0 bg-slate-950 text-[11px] text-slate-400 border-b border-slate-800">
            <tr>
              <th className="py-3 px-4">Host</th>
              <th className="py-3 px-3">IP & ASN</th>
              <th className="py-3 px-3">Cloud / Hosting</th>
              <th className="py-3 px-3">CDN / WAF</th>
              <th className="py-3 px-3">Ports</th>
              <th className="py-3 px-3">TLS & Expiry</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/70">
            {activeAssets.slice(0, 30).map((a) => (
              <tr key={a.id} className="hover:bg-slate-900/40">
                <td className="py-2.5 px-4 font-mono text-slate-100">{a.host}</td>
                <td className="py-2.5 px-3">
                  <div className="font-mono text-slate-200">{a.ip}</div>
                  <div className="text-[11px] text-slate-500">{a.asn}</div>
                </td>
                <td className="py-2.5 px-3 text-slate-300">{a.cloudProvider}</td>
                <td className="py-2.5 px-3">
                  <span
                    className={
                      a.cdnWaf.includes('None') ? 'text-rose-300 font-medium' : 'text-emerald-300'
                    }
                  >
                    {a.cdnWaf}
                  </span>
                </td>
                <td className="py-2.5 px-3 font-mono text-slate-300">
                  {a.openPorts.join(', ') || '—'}
                </td>
                <td className="py-2.5 px-3">
                  <span
                    className={
                      a.tls.weakCiphers ? 'text-rose-400 font-semibold' : 'text-slate-200'
                    }
                  >
                    {a.tls.version}
                  </span>
                  <div className="text-[11px] text-slate-500">
                    {a.tls.issuer} · {a.tls.expiresInDays}d
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function ShadowAssetsView({ state }: { state: PlatformState }) {
  const shadows = state.assets.filter(
    (a) => a.attribution === 'ours' && a.inventoryStatus === 'shadow',
  );
  const orphaned = state.assets.filter((a) => a.inventoryStatus === 'orphaned');
  const impostors = state.assets.filter((a) => a.attribution === 'impostor');

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="rounded-2xl border border-rose-500/30 bg-[#0B1120] p-4">
          <div className="text-xs text-slate-400">Shadow Assets (Not in CMDB)</div>
          <div className="text-2xl font-bold text-rose-400 mt-1">{shadows.length}</div>
          <div className="text-[11px] text-slate-400 mt-1">
            Includes {shadows.filter((s) => s.containsRealisticData).length} non-prod sites holding realistic PII
          </div>
        </div>
        <div className="rounded-2xl border border-amber-500/30 bg-[#0B1120] p-4">
          <div className="text-xs text-slate-400">Orphaned / Gone Offline</div>
          <div className="text-2xl font-bold text-amber-300 mt-1">{orphaned.length}</div>
          <div className="text-[11px] text-slate-400 mt-1">
            Historical CT & Wayback remnants tracked for dangling DNS
          </div>
        </div>
        <div className="rounded-2xl border border-rose-500/30 bg-[#0B1120] p-4">
          <div className="text-xs text-slate-400">Look-alike Impostors</div>
          <div className="text-2xl font-bold text-rose-400 mt-1">{impostors.length}</div>
          <div className="text-[11px] text-slate-400 mt-1">
            Detected via CertStream typosquats & favicon perceptual hash
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {shadows.map((s) => (
          <div
            key={s.id}
            className="rounded-2xl border border-slate-800 bg-[#0B1120] p-4 space-y-2"
          >
            <div className="flex items-center justify-between">
              <span className="font-mono text-sm font-semibold text-slate-100">{s.host}</span>
              <span className="rounded-full bg-rose-500/15 border border-rose-500/40 px-2.5 py-0.5 text-[11px] text-rose-300">
                {s.environment} · Ours {Math.round(s.attributionConfidence * 100)}%
              </span>
            </div>
            <div className="text-xs text-slate-400">
              {s.businessUnit} · {s.cloudProvider} · {s.cdnWaf}
            </div>
            <div className="flex flex-wrap gap-1.5 pt-1">
              {s.environmentClues.map((c, i) => (
                <span
                  key={i}
                  className="rounded-md bg-slate-900 border border-slate-800 px-2 py-0.5 text-[11px] text-slate-300"
                >
                  {c}
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Impostors */}
      <div className="rounded-2xl border border-rose-500/30 bg-[#0B1120] p-4 space-y-3">
        <h3 className="text-sm font-semibold text-rose-300 flex items-center gap-2">
          <AlertTriangle className="w-4 h-4" />
          External Look-alike Impostor Domains
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {impostors.map((imp) => (
            <div key={imp.id} className="rounded-xl border border-slate-800 bg-slate-950/70 p-3 space-y-1">
              <div className="font-mono text-xs font-semibold text-rose-300">{imp.host}</div>
              <div className="text-[11px] text-slate-400">
                {imp.ip} · {imp.asn}
              </div>
              <div className="text-[11px] text-slate-300 pt-1">{imp.environmentClues.join(' · ')}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
