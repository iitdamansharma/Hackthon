import React, { useCallback, useEffect, useState } from 'react';
import {
  Activity,
  Award,
  Bug,
  Clock,
  Eye,
  EyeOff,
  Globe,
  LayoutDashboard,
  Link2,
  Menu,
  RefreshCw,
  Search,
  Server,
  ShieldCheck,
  Sparkles,
  Webhook,
  Wrench,
  X,
} from 'lucide-react';
import type { EyeGraphData, PlatformState, ScopeMode } from '../shared/types';
import { TrinetraLogo } from './components/TrinetraLogo';
import { AskTrinetraModal } from './components/AskTrinetraModal';
import { OverviewAndDemo } from './components/OverviewAndDemo';
import { TheEyeGraph } from './components/TheEyeGraph';
import {
  ApisView,
  AssetsView,
  InfrastructureView,
  ShadowAssetsView,
} from './components/InventoriesViews';
import {
  ChangesView,
  ThirdPartiesView,
  VulnerabilitiesView,
} from './components/VulnsAndSupplyViews';
import {
  ChakravyuhView,
  SanjeevaniView,
} from './components/ChakravyuhAndSanjeevani';
import {
  EvaluationView,
  GovernanceView,
} from './components/EvaluationAndGovernance';

interface ApiStatePayload {
  state: PlatformState;
  cveFunnel: {
    stages: Array<{ key: string; label: string; count: number }>;
    dismissedFalsePositives: number;
    explicitFpTrapsCaught: number;
    fpReductionPct: number;
  };
  eyeGraph: EyeGraphData;
  ledgerVerification: {
    valid: boolean;
    checkedEntries: number;
    brokenAtIndex: number | null;
  };
}

type NavView =
  | 'overview'
  | 'eye'
  | 'assets'
  | 'apis'
  | 'infrastructure'
  | 'vulnerabilities'
  | 'third_parties'
  | 'shadow'
  | 'changes'
  | 'chakravyuh'
  | 'sanjeevani'
  | 'evaluation'
  | 'governance';

export default function App() {
  const [payload, setPayload] = useState<ApiStatePayload | null>(null);
  const [view, setView] = useState<NavView>('overview');
  const [dayOffset, setDayOffset] = useState(0);
  const [askOpen, setAskOpen] = useState(false);
  const [chakravyuhTrigger, setChakravyuhTrigger] = useState('v-pulse');
  const [sanjeevaniRecipe, setSanjeevaniRecipe] = useState<string | undefined>('rec-1');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const fetchState = useCallback(async (offset = dayOffset) => {
    const res = await fetch(`/api/state?dayOffset=${offset}`);
    const data = (await res.json()) as ApiStatePayload;
    setPayload(data);
  }, [dayOffset]);

  useEffect(() => {
    fetchState(dayOffset);
  }, [dayOffset, fetchState]);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setAskOpen((prev) => !prev);
      }
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  async function handleResetDemo() {
    const res = await fetch('/api/demo/reset', { method: 'POST' });
    const data = (await res.json()) as ApiStatePayload;
    setPayload(data);
  }

  async function handleRunSweep() {
    const res = await fetch('/api/sweep/run', { method: 'POST' });
    const data = (await res.json()) as ApiStatePayload;
    setPayload(data);
  }

  async function handleScopeChange(scopeMode: ScopeMode) {
    const res = await fetch('/api/scope', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ scopeMode }),
    });
    const data = (await res.json()) as ApiStatePayload;
    setPayload(data);
  }

  if (!payload) {
    return (
      <div className="min-h-screen bg-[#050914] flex items-center justify-center text-slate-300 text-sm">
        <div className="flex items-center gap-3">
          <TrinetraLogo size={36} />
          <span>Initialising TRINETRA EASM & Supply-Chain Graph…</span>
        </div>
      </div>
    );
  }

  const { state, cveFunnel, eyeGraph, ledgerVerification } = payload;

  const navItems: Array<{
    id: NavView;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    badge?: string | number;
    accent?: string;
  }> = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'eye', label: 'The Eye (Graph)', icon: Eye, accent: 'text-amber-400' },
    { id: 'assets', label: 'Assets', icon: Globe, badge: state.assets.length },
    { id: 'apis', label: 'APIs', icon: Webhook, badge: state.apis.length },
    { id: 'infrastructure', label: 'Infrastructure', icon: Server },
    {
      id: 'vulnerabilities',
      label: 'Vulnerabilities',
      icon: Bug,
      badge: state.vulnerabilities.filter((v) => v.stage === 'confirmed' && v.status === 'open').length,
    },
    { id: 'third_parties', label: 'Third parties', icon: Link2, badge: state.vendors.length },
    {
      id: 'shadow',
      label: 'Shadow assets',
      icon: EyeOff,
      badge: state.assets.filter((a) => a.attribution === 'ours' && a.inventoryStatus === 'shadow').length,
    },
    { id: 'changes', label: 'Changes (Jagrit)', icon: Clock, badge: state.changes.length },
    { id: 'chakravyuh', label: 'Chakravyuh', icon: Activity, accent: 'text-rose-400' },
    { id: 'sanjeevani', label: 'Sanjeevani', icon: Wrench, accent: 'text-emerald-400' },
    { id: 'evaluation', label: 'Evaluation', icon: Award, accent: 'text-cyan-400' },
    { id: 'governance', label: 'Governance', icon: ShieldCheck },
  ];

  const activeNav = navItems.find((n) => n.id === view);

  return (
    <div className="min-h-screen bg-[#050914] text-slate-100 flex">
      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/60 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Left Navigation Sidebar matching Slide 13 */}
      <aside
        className={`fixed lg:static inset-y-0 left-0 z-40 w-60 shrink-0 border-r border-slate-800/90 bg-[#070C1A] flex flex-col justify-between transition-transform lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="p-4 space-y-5 overflow-y-auto">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <TrinetraLogo size={32} />
              <div>
                <div className="font-display font-bold tracking-wider text-sm text-slate-100">
                  TRINETRA
                </div>
                <div className="text-[10px] text-amber-400">त्रिनेत्र · EASM & Supply AI</div>
              </div>
            </div>
            <button
              onClick={() => setSidebarOpen(false)}
              className="lg:hidden text-slate-400 p-1"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <nav className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = view === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    setView(item.id);
                    setSidebarOpen(false);
                  }}
                  className={`w-full flex items-center justify-between rounded-xl px-3 py-2 text-xs font-medium transition ${
                    active
                      ? 'bg-amber-500/15 text-amber-200 border border-amber-500/40'
                      : 'text-slate-400 hover:bg-slate-900/70 hover:text-slate-200 border border-transparent'
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <Icon
                      className={`w-4 h-4 ${
                        active ? 'text-amber-400' : item.accent ?? 'text-slate-500'
                      }`}
                    />
                    {item.label}
                  </span>
                  {item.badge !== undefined && (
                    <span className="font-mono text-[11px] text-slate-500">{item.badge}</span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="p-4 border-t border-slate-800/80 space-y-2">
          <div className="rounded-xl border border-cyan-500/30 bg-cyan-950/20 px-3 py-2 text-[11px]">
            <div className="font-semibold text-cyan-300">Target: AU Lab Bank</div>
            <div className="text-slate-400 mt-0.5">
              Scope: <span className="text-amber-300">{state.scopeMode.replace('_', ' ')}</span>
            </div>
          </div>
          <div className="text-[10px] text-slate-500 text-center">
            Trinetra sees · Chakravyuh predicts · Sanjeevani heals
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Command Header */}
        <header className="sticky top-0 z-20 border-b border-slate-800/90 bg-[#070C1A]/90 backdrop-blur-md px-4 lg:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 flex-1 min-w-[240px]">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden rounded-lg border border-slate-800 p-1.5 text-slate-300"
            >
              <Menu className="w-4 h-4" />
            </button>

            <button
              onClick={() => setAskOpen(true)}
              className="flex-1 max-w-xl flex items-center justify-between rounded-xl border border-slate-700/80 bg-[#0B1120] px-3.5 py-2 text-xs text-slate-400 hover:border-amber-500/50 transition"
            >
              <span className="flex items-center gap-2 truncate">
                <Sparkles className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                <span className="truncate">
                  Ask Trinetra — what breaks if our CDN goes down?
                </span>
              </span>
              <kbd className="hidden sm:inline-block rounded border border-slate-700 bg-slate-900 px-1.5 py-0.5 text-[10px] font-mono text-slate-400">
                Ctrl K
              </kbd>
            </button>
          </div>

          <div className="flex items-center gap-2.5 text-xs">
            <span className="hidden md:inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-[11px] text-emerald-300">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              Live · passive-first
            </span>
            <button
              onClick={handleRunSweep}
              className="flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs text-slate-200 hover:border-cyan-500/50 transition"
            >
              <RefreshCw className="w-3.5 h-3.5 text-cyan-400" />
              Sweep Now
            </button>
          </div>
        </header>

        {/* Active View Body */}
        <main className="flex-1 p-4 lg:p-6 max-w-[1440px] w-full mx-auto space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h1 className="text-lg font-bold font-display text-slate-100">
                {activeNav?.label}
              </h1>
              <p className="text-xs text-slate-400">
                {state.orgName} · {state.assets.length} hosts · {state.apis.length} APIs ·{' '}
                {state.vendors.length} third/fourth parties
              </p>
            </div>
            <div className="text-[11px] text-slate-500 font-mono">
              Ledger: {ledgerVerification.valid ? 'SHA-256 VALID' : 'ALERT'} ({ledgerVerification.checkedEntries} entries)
            </div>
          </div>

          {view === 'overview' && (
            <OverviewAndDemo
              state={state}
              onNavigate={(v) => setView(v as NavView)}
              onResetDemo={handleResetDemo}
              onSelectChakravyuh={(nodeId) => {
                setChakravyuhTrigger(nodeId);
                setView('chakravyuh');
              }}
              onSelectSanjeevani={(recId) => {
                if (recId) setSanjeevaniRecipe(recId);
                setView('sanjeevani');
              }}
            />
          )}

          {view === 'eye' && (
            <TheEyeGraph
              state={state}
              graph={eyeGraph}
              dayOffset={dayOffset}
              onDayOffsetChange={setDayOffset}
              onSimulateInChakravyuh={(nodeId) => {
                setChakravyuhTrigger(nodeId);
                setView('chakravyuh');
              }}
              onFixWithSanjeevani={(recId) => {
                if (recId) setSanjeevaniRecipe(recId);
                setView('sanjeevani');
              }}
            />
          )}

          {view === 'assets' && (
            <AssetsView state={state} onLedgerUpdate={() => fetchState(dayOffset)} />
          )}

          {view === 'apis' && <ApisView state={state} />}

          {view === 'infrastructure' && <InfrastructureView state={state} />}

          {view === 'vulnerabilities' && (
            <VulnerabilitiesView state={state} cveFunnel={cveFunnel} />
          )}

          {view === 'third_parties' && (
            <ThirdPartiesView
              state={state}
              onSimulateChakravyuh={(nodeId) => {
                setChakravyuhTrigger(nodeId);
                setView('chakravyuh');
              }}
              onLedgerUpdate={() => fetchState(dayOffset)}
            />
          )}

          {view === 'shadow' && <ShadowAssetsView state={state} />}

          {view === 'changes' && (
            <ChangesView state={state} onRunSweep={handleRunSweep} />
          )}

          {view === 'chakravyuh' && (
            <ChakravyuhView
              state={state}
              initialTrigger={chakravyuhTrigger}
              onOpenSanjeevani={(recId) => {
                if (recId) setSanjeevaniRecipe(recId);
                setView('sanjeevani');
              }}
            />
          )}

          {view === 'sanjeevani' && (
            <SanjeevaniView
              state={state}
              initialRecipeId={sanjeevaniRecipe}
              onStateChange={() => fetchState(dayOffset)}
            />
          )}

          {view === 'evaluation' && <EvaluationView />}

          {view === 'governance' && (
            <GovernanceView
              state={state}
              ledgerValid={ledgerVerification}
              onScopeChange={handleScopeChange}
            />
          )}
        </main>
      </div>

      <AskTrinetraModal
        open={askOpen}
        onClose={() => setAskOpen(false)}
        onNavigate={(v) => setView(v as NavView)}
      />
    </div>
  );
}
