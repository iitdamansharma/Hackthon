import React, { useMemo, useState } from 'react';
import {
  ShieldAlert,
  Sparkles,
  Wrench,
  Activity,
  CheckCircle2,
  Clock,
  Eye,
} from 'lucide-react';
import type { EyeGraphData, EyeNode, PlatformState, UnifiedFinding } from '../../shared/types';

interface PlacedNode extends EyeNode {
  x: number;
  y: number;
}

const FACTOR_LABELS: Array<{
  key: keyof UnifiedFinding['factors'];
  label: string;
  color: string;
}> = [
  { key: 'severity', label: 'Severity', color: 'bg-rose-500' },
  { key: 'exploitability', label: 'Exploitability', color: 'bg-amber-500' },
  { key: 'exposure', label: 'Exposure', color: 'bg-cyan-400' },
  { key: 'assetCriticality', label: 'Asset criticality', color: 'bg-yellow-400' },
  { key: 'businessImportance', label: 'Business importance', color: 'bg-violet-400' },
  { key: 'confidence', label: 'Confidence', color: 'bg-emerald-400' },
];

export function TheEyeGraph({
  state,
  graph,
  dayOffset,
  onDayOffsetChange,
  onSimulateInChakravyuh,
  onFixWithSanjeevani,
}: {
  state: PlatformState;
  graph: EyeGraphData;
  dayOffset: number;
  onDayOffsetChange: (d: number) => void;
  onSimulateInChakravyuh: (triggerNodeId: string) => void;
  onFixWithSanjeevani: (recipeId?: string) => void;
}) {
  const [selectedNodeId, setSelectedNodeId] = useState<string>('v-pulse');
  const [filterDecision, setFilterDecision] = useState<string>('ALL');

  const cx = 310;
  const cy = 275;
  const ringRadii: Record<number, number> = {
    0: 34,
    1: 114,
    2: 182,
    3: 244,
  };

  const placedNodes = useMemo<PlacedNode[]>(() => {
    const byRing: Record<number, EyeNode[]> = { 0: [], 1: [], 2: [], 3: [] };
    for (const n of graph.nodes) {
      if (filterDecision !== 'ALL' && n.ring !== 0 && n.decision !== filterDecision) {
        continue;
      }
      byRing[n.ring].push(n);
    }

    const out: PlacedNode[] = [];
    for (const ring of [0, 1, 2, 3]) {
      const list = byRing[ring];
      const r = ringRadii[ring];
      list.forEach((n, idx) => {
        const angleOffset = ring === 0 ? -Math.PI / 4 : ring === 1 ? 0.3 : ring === 2 ? -0.5 : 0.15;
        const angle = angleOffset + (idx / Math.max(1, list.length)) * Math.PI * 2;
        out.push({
          ...n,
          x: cx + Math.cos(angle) * r,
          y: cy + Math.sin(angle) * r,
        });
      });
    }
    return out;
  }, [graph.nodes, filterDecision]);

  const nodeMap = useMemo(() => {
    const m = new Map<string, PlacedNode>();
    for (const n of placedNodes) m.set(n.id, n);
    return m;
  }, [placedNodes]);

  const selectedNode = nodeMap.get(selectedNodeId) ?? placedNodes[0];

  // Resolve finding attached to selected node (default to flagship find-1 if ring center)
  const selectedFinding: UnifiedFinding | undefined = useMemo(() => {
    if (!selectedNode) return state.findings[0];
    if (selectedNode.findingId) {
      const match = state.findings.find((f) => f.id === selectedNode.findingId);
      if (match) return match;
    }
    const byAsset = state.findings.find((f) => f.assetId === selectedNode.assetId);
    if (byAsset) return byAsset;
    const byVendor = state.findings.find((f) => f.vendorId === selectedNode.vendorId);
    return byVendor ?? state.findings[0];
  }, [selectedNode, state.findings]);

  function nodeColor(n: PlacedNode) {
    if (n.status === 'fixed') return '#10B981';
    if (n.kind === 'crown_jewel') return '#F59E0B';
    if (n.decision === 'Act' || n.kind === 'impostor') return '#F43F5E';
    if (n.decision === 'Attend') return '#F97316';
    if (n.kind === 'vendor' || n.kind === 'fourth_party') return '#22D3EE';
    return '#64748B';
  }

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
      {/* Left/Center: Interactive Attack-Surface Graph "The Eye" */}
      <div className="xl:col-span-7 rounded-2xl border border-slate-800 bg-[#080E1E] p-4 flex flex-col">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
          <div className="flex items-center gap-2">
            <Eye className="w-4 h-4 text-amber-400" />
            <h2 className="text-sm font-semibold text-slate-100">
              Attack-surface graph · The Eye
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
            {['ALL', 'Act', 'Attend', 'Track', 'Impostor'].map((d) => (
              <button
                key={d}
                onClick={() => setFilterDecision(d)}
                className={`rounded-full px-2.5 py-0.5 border transition ${
                  filterDecision === d
                    ? 'border-amber-500 bg-amber-500/15 text-amber-300'
                    : 'border-slate-700 bg-slate-900 text-slate-400 hover:text-slate-200'
                }`}
              >
                {d === 'ALL' ? 'All rings' : d}
              </button>
            ))}
          </div>
        </div>

        {/* Legend matching Slide 13 */}
        <div className="flex flex-wrap items-center gap-4 text-[11px] text-slate-400 mb-2">
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-400" /> Crown jewels
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-rose-500" /> Act now
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-orange-400" /> Attend
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-cyan-400" /> Suppliers
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" /> Verified safe
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rotate-45 bg-rose-500 inline-block" /> Impostor
          </span>
        </div>

        <div className="relative flex-1 flex items-center justify-center overflow-hidden rounded-xl bg-[#050914] border border-slate-800/70">
          <svg viewBox="0 0 620 550" className="w-full max-w-[620px] h-auto select-none">
            <defs>
              <radialGradient id="eyeGlow" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#F59E0B" stopOpacity="0.22" />
                <stop offset="65%" stopColor="#F59E0B" stopOpacity="0.04" />
                <stop offset="100%" stopColor="#050914" stopOpacity="0" />
              </radialGradient>
            </defs>

            {/* Ambient central glow */}
            <circle cx={cx} cy={cy} r={255} fill="url(#eyeGlow)" />

            {/* Concentric Trust Rings */}
            {[
              { r: 74, label: 'own assets', dash: 'none', stroke: '#334155' },
              { r: 146, label: 'suppliers (3rd party)', dash: 'none', stroke: '#1E293B' },
              { r: 214, label: 'fourth parties · impostors', dash: '4 4', stroke: '#334155' },
              { r: 262, label: '', dash: '2 4', stroke: '#1E293B' },
            ].map((ring, i) => (
              <g key={i}>
                <circle
                  cx={cx}
                  cy={cy}
                  r={ring.r}
                  fill="none"
                  stroke={ring.stroke}
                  strokeWidth={1}
                  strokeDasharray={ring.dash}
                />
                {ring.label && (
                  <text
                    x={cx}
                    y={cy - ring.r - 5}
                    textAnchor="middle"
                    className="fill-slate-500 text-[9px] uppercase tracking-wider"
                  >
                    {ring.label}
                  </text>
                )}
              </g>
            ))}

            {/* Central Crown Jewels Ring */}
            <circle
              cx={cx}
              cy={cy}
              r={54}
              fill="#0B1120"
              stroke="#F59E0B"
              strokeWidth={2}
              strokeOpacity={0.75}
            />
            <text
              x={cx}
              y={cy + 3}
              textAnchor="middle"
              className="fill-amber-300 text-[10px] font-semibold tracking-wide"
            >
              Crown Jewels
            </text>

            {/* Edges */}
            {graph.links.map((l, idx) => {
              const s = nodeMap.get(l.source);
              const t = nodeMap.get(l.target);
              if (!s || !t) return null;
              const isHot = l.highlighted;
              return (
                <line
                  key={idx}
                  x1={s.x}
                  y1={s.y}
                  x2={t.x}
                  y2={t.y}
                  stroke={isHot ? '#F43F5E' : l.kind === 'fourth_party' ? '#22D3EE' : '#1E293B'}
                  strokeWidth={isHot ? 2 : 1}
                  strokeDasharray={isHot ? '5 4' : undefined}
                  strokeOpacity={isHot ? 0.9 : 0.55}
                />
              );
            })}

            {/* Nodes */}
            {placedNodes.map((n) => {
              const isSelected = selectedNode?.id === n.id;
              const color = nodeColor(n);
              const radius = n.kind === 'crown_jewel' ? 7 : n.decision === 'Act' ? 7 : 5.5;

              return (
                <g
                  key={n.id}
                  onClick={() => setSelectedNodeId(n.id)}
                  className="cursor-pointer group"
                >
                  {isSelected && (
                    <circle
                      cx={n.x}
                      cy={n.y}
                      r={radius + 6}
                      fill="none"
                      stroke="#F59E0B"
                      strokeWidth={1.5}
                    />
                  )}
                  {n.decision === 'Act' && n.status !== 'fixed' && (
                    <circle
                      cx={n.x}
                      cy={n.y}
                      r={radius + 4}
                      fill={color}
                      fillOpacity={0.22}
                    />
                  )}

                  {n.kind === 'impostor' ? (
                    <rect
                      x={n.x - 5}
                      y={n.y - 5}
                      width={10}
                      height={10}
                      transform={`rotate(45 ${n.x} ${n.y})`}
                      fill={color}
                      stroke="#050914"
                      strokeWidth={1.5}
                    />
                  ) : (
                    <circle
                      cx={n.x}
                      cy={n.y}
                      r={radius}
                      fill={color}
                      stroke="#050914"
                      strokeWidth={1.5}
                    />
                  )}

                  {(isSelected || n.decision === 'Act' || n.kind === 'crown_jewel' || n.kind === 'impostor') && (
                    <text
                      x={n.x}
                      y={n.y - radius - 6}
                      textAnchor="middle"
                      className="fill-slate-200 text-[9px] font-medium pointer-events-none"
                    >
                      {n.label.length > 22 ? `${n.label.slice(0, 20)}…` : n.label}
                    </text>
                  )}
                </g>
              );
            })}
          </svg>
        </div>

        {/* 30-day Timeline Slider (Slide 13 bottom) */}
        <div className="mt-3 flex items-center gap-3 px-1">
          <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
          <span className="text-[11px] text-slate-400 whitespace-nowrap">30 days ago</span>
          <input
            type="range"
            min={-30}
            max={0}
            value={dayOffset}
            onChange={(e) => onDayOffsetChange(Number(e.target.value))}
            className="w-full accent-amber-400 cursor-pointer"
          />
          <span className="text-[11px] font-semibold text-amber-300 whitespace-nowrap">
            {dayOffset === 0 ? 'Now (Live)' : `${Math.abs(dayOffset)}d ago`}
          </span>
        </div>
      </div>

      {/* Right: Evidence-backed Finding Inspector + One-click Actions (Slide 13) */}
      <div className="xl:col-span-5 space-y-4">
        {selectedFinding ? (
          <div className="rounded-2xl border border-rose-500/40 bg-[#0B1120] p-5 space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="text-[11px] uppercase tracking-wider text-amber-400 font-semibold">
                  Selected Finding · {selectedFinding.category}
                </div>
                <h3 className="text-base font-bold text-slate-100 mt-1">
                  {selectedFinding.title}
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">{selectedFinding.subtitle}</p>
              </div>
              <span
                className={`rounded-full px-3 py-1 text-xs font-bold uppercase ${
                  selectedFinding.status === 'fixed'
                    ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                    : selectedFinding.actionDecision === 'Act'
                      ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
                      : 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                }`}
              >
                {selectedFinding.status === 'fixed' ? 'VERIFIED SAFE' : selectedFinding.actionDecision}
              </span>
            </div>

            <div className="flex items-baseline gap-4 border-y border-slate-800/80 py-3">
              <div>
                <div className="text-3xl font-bold font-display text-amber-300">
                  {selectedFinding.riskScore}
                </div>
                <div className="text-[11px] text-slate-400">
                  Risk Compass · SSVC: {selectedFinding.actionDecision}
                </div>
              </div>
              <div className="border-l border-slate-800 pl-4">
                <div className="text-lg font-semibold text-rose-300">
                  {selectedFinding.chakravyuhReachPct}%
                </div>
                <div className="text-[11px] text-slate-400">Crown Jewel Reach</div>
              </div>
              <div className="border-l border-slate-800 pl-4">
                <div className="text-lg font-semibold text-slate-200">
                  ₹{selectedFinding.estimatedLossInrLakhs[0]}–{selectedFinding.estimatedLossInrLakhs[1]}L
                </div>
                <div className="text-[11px] text-slate-400">Est. Exposure (Sim)</div>
              </div>
            </div>

            {/* 6-Factor Bars (Slide 11 & 13) */}
            <div className="space-y-2">
              {FACTOR_LABELS.map((fl) => {
                const val = Math.round(selectedFinding.factors[fl.key] * 100);
                return (
                  <div key={fl.key} className="grid grid-cols-12 items-center gap-2 text-xs">
                    <span className="col-span-4 text-slate-400">{fl.label}</span>
                    <div className="col-span-7 h-2 rounded-full bg-slate-800 overflow-hidden">
                      <div
                        className={`h-full rounded-full ${fl.color}`}
                        style={{ width: `${val}%` }}
                      />
                    </div>
                    <span className="col-span-1 text-right font-mono text-[11px] text-slate-300">
                      {val}
                    </span>
                  </div>
                );
              })}
            </div>

            {/* Evidence Pills */}
            <div className="space-y-1.5">
              <div className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold">
                Supporting Evidence (Confidence {selectedFinding.confidence.toFixed(2)})
              </div>
              <div className="flex flex-wrap gap-1.5">
                {selectedFinding.regulatoryTags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full border border-rose-500/40 bg-rose-500/10 px-2.5 py-0.5 text-[11px] text-rose-200"
                  >
                    {tag}
                  </span>
                ))}
              </div>
              <ul className="space-y-1 pt-1">
                {selectedFinding.evidence.map((ev, i) => (
                  <li key={i} className="flex items-start gap-2 text-xs text-slate-300">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 mt-0.5 shrink-0" />
                    <span>{ev}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* One-Click Actions (Slide 13 bottom right) */}
            <div className="grid grid-cols-2 gap-3 pt-2">
              <button
                onClick={() =>
                  onSimulateInChakravyuh(
                    selectedFinding.vendorId || selectedFinding.assetId || 'v-pulse',
                  )
                }
                className="flex items-center justify-center gap-2 rounded-xl border border-rose-500/60 bg-rose-500/15 px-3 py-2.5 text-xs font-semibold text-rose-200 hover:bg-rose-500/25 transition"
              >
                <Activity className="w-4 h-4" />
                Simulate in Chakravyuh
              </button>
              <button
                onClick={() => onFixWithSanjeevani(selectedFinding.sanjeevaniRecipeId)}
                className="flex items-center justify-center gap-2 rounded-xl bg-emerald-500 px-3 py-2.5 text-xs font-semibold text-slate-950 hover:bg-emerald-400 transition"
              >
                <Wrench className="w-4 h-4" />
                Fix with Sanjeevani
              </button>
            </div>
          </div>
        ) : null}

        {/* Quick Node Selector List */}
        <div className="rounded-2xl border border-slate-800 bg-[#0B1120] p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-slate-300">
              Active Risk Nodes ({state.findings.filter((f) => f.status === 'open').length} open)
            </span>
            <span className="text-[11px] text-slate-500">Click node or row</span>
          </div>
          <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
            {state.findings.map((f) => (
              <button
                key={f.id}
                onClick={() => setSelectedNodeId(f.vendorId || f.assetId)}
                className={`w-full text-left flex items-center justify-between rounded-xl px-3 py-2 text-xs border transition ${
                  selectedFinding?.id === f.id
                    ? 'border-amber-500/60 bg-amber-500/10 text-amber-200'
                    : 'border-slate-800/80 bg-slate-950/60 text-slate-300 hover:border-slate-700'
                }`}
              >
                <span className="truncate pr-2">{f.title}</span>
                <span
                  className={`font-mono font-semibold shrink-0 ${
                    f.status === 'fixed'
                      ? 'text-emerald-400'
                      : f.riskScore >= 80
                        ? 'text-rose-400'
                        : 'text-amber-300'
                  }`}
                >
                  {f.status === 'fixed' ? 'SAFE' : f.riskScore}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
