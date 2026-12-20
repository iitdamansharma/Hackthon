import React, { useState } from 'react';
import { ShieldCheck, Sparkles, Search, X, ArrowRight, Lock } from 'lucide-react';
import type { KavachRedactionResult } from '../../shared/types';

interface AskResult {
  kavach: KavachRedactionResult;
  answerTitle: string;
  answerSummary: string;
  matchedItems: Array<{ label: string; detail: string; badge: string; navView?: string }>;
  suggestedFollowUp: string;
}

const PRESET_QUERIES = [
  'What breaks if our CDN goes down?',
  'Show shadow UAT sites with real data',
  'Which APIs have no authentication?',
  'What changed overnight at 2:14 AM?',
];

export function AskTrinetraModal({
  open,
  onClose,
  onNavigate,
}: {
  open: boolean;
  onClose: () => void;
  onNavigate: (view: string) => void;
}) {
  const [query, setQuery] = useState('What breaks if our CDN goes down?');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<AskResult | null>(null);

  if (!open) return null;

  async function runQuery(qText: string) {
    setQuery(qText);
    setLoading(true);
    try {
      const res = await fetch('/api/ask', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: qText }),
      });
      const data = (await res.json()) as AskResult;
      setResult(data);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center bg-black/70 backdrop-blur-sm pt-16 px-4">
      <div className="w-full max-w-2xl rounded-2xl border border-slate-700/80 bg-[#0B1120] shadow-2xl overflow-hidden">
        <div className="flex items-center gap-3 border-b border-slate-800 px-4 py-3">
          <Sparkles className="w-5 h-5 text-amber-400 shrink-0" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && runQuery(query)}
            placeholder="Ask Trinetra — e.g. what breaks if our CDN goes down?"
            className="w-full bg-transparent text-sm text-slate-100 placeholder-slate-500 focus:outline-none"
            autoFocus
          />
          <button
            onClick={() => runQuery(query)}
            disabled={loading}
            className="rounded-lg bg-amber-500 px-3 py-1.5 text-xs font-semibold text-slate-950 hover:bg-amber-400 disabled:opacity-50"
          >
            {loading ? 'Querying...' : 'Ask'}
          </button>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-200 p-1">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 space-y-4 max-h-[70vh] overflow-y-auto">
          <div className="flex flex-wrap gap-2">
            {PRESET_QUERIES.map((pq) => (
              <button
                key={pq}
                onClick={() => runQuery(pq)}
                className="flex items-center gap-1.5 rounded-full border border-slate-700 bg-slate-900/70 px-3 py-1 text-xs text-slate-300 hover:border-amber-500/60 hover:text-amber-200 transition"
              >
                <Search className="w-3 h-3 text-amber-400" />
                {pq}
              </button>
            ))}
          </div>

          {result && (
            <div className="space-y-3">
              {/* Kavach Egress Shield Indicator */}
              <div className="rounded-xl border border-violet-500/30 bg-violet-950/20 px-3 py-2 text-xs flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-violet-300">
                  <Lock className="w-3.5 h-3.5" />
                  <span className="font-semibold">Kavach Egress Shield:</span>
                  <span className="font-mono text-slate-300">"{result.kavach.redacted}"</span>
                </div>
                <span className="rounded-full bg-violet-500/20 px-2 py-0.5 text-[11px] text-violet-200">
                  {result.kavach.routedTo === 'local_ollama'
                    ? 'Local Ollama'
                    : 'Cloud Gateway (Masked)'}
                </span>
              </div>

              <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-4 space-y-2">
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-semibold text-amber-300">{result.answerTitle}</h4>
                  <span className="flex items-center gap-1 text-[11px] text-emerald-400">
                    <ShieldCheck className="w-3.5 h-3.5" /> Read-Only Graph Query
                  </span>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">{result.answerSummary}</p>
              </div>

              <div className="space-y-2">
                {result.matchedItems.map((item, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between rounded-xl border border-slate-800/90 bg-slate-950/70 px-3.5 py-2.5"
                  >
                    <div>
                      <div className="text-xs font-semibold text-slate-100">{item.label}</div>
                      <div className="text-[11px] text-slate-400">{item.detail}</div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="rounded-full border border-slate-700 bg-slate-900 px-2.5 py-0.5 text-[11px] text-amber-300">
                        {item.badge}
                      </span>
                      {item.navView && (
                        <button
                          onClick={() => {
                            onNavigate(item.navView!);
                            onClose();
                          }}
                          className="rounded-lg bg-slate-800 p-1.5 text-slate-300 hover:bg-amber-500 hover:text-slate-950 transition"
                          title="Open view"
                        >
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
