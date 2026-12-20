import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import type { PlatformState, ScopeMode } from '../shared/types.js';
import { createInitialLabState } from './data/labBankDataset.js';
import {
  answerAskTrinetra,
  buildEyeGraph,
  computeCveTruthFunnel,
} from './engines/easmEngines.js';
import { runChakravyuhSimulation } from './engines/chakravyuh.js';
import {
  checkerApplyAndVerifyRecipe,
  makerApproveRecipe,
  rollbackRecipe,
} from './engines/sanjeevani.js';
import {
  appendLedgerEntry,
  runKavachShield,
  verifyLedgerIntegrity,
} from './engines/governance.js';
import { runLabEvaluation } from './engines/evaluation.js';
import { runPassiveDomainLookup } from './engines/passiveDiscovery.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(cors());
app.use(express.json());

let state: PlatformState = createInitialLabState();

function buildStatePayload(dayOffset = 0) {
  return {
    state,
    cveFunnel: computeCveTruthFunnel(state),
    eyeGraph: buildEyeGraph(state, dayOffset),
    ledgerVerification: verifyLedgerIntegrity(state.auditLedger),
  };
}

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, service: 'trinetra-api', timestamp: new Date().toISOString() });
});

app.get('/api/state', (req, res) => {
  const dayOffset = Number(req.query.dayOffset ?? 0);
  res.json(buildStatePayload(Number.isFinite(dayOffset) ? dayOffset : 0));
});

app.get('/api/graph', (req, res) => {
  const dayOffset = Number(req.query.dayOffset ?? 0);
  res.json(buildEyeGraph(state, Number.isFinite(dayOffset) ? dayOffset : 0));
});

app.post('/api/scope', (req, res) => {
  const { scopeMode } = req.body as { scopeMode?: ScopeMode };
  if (!scopeMode || !['passive', 'verified', 'authorised_active'].includes(scopeMode)) {
    res.status(400).json({ error: 'Invalid scopeMode' });
    return;
  }
  state.scopeMode = scopeMode;
  appendLedgerEntry(
    state.auditLedger,
    'CISO Operator',
    'SCOPE_MODE_CHANGED',
    state.labDomain,
    `Scope mode switched to ${scopeMode.toUpperCase()}.`,
  );
  res.json(buildStatePayload());
});

app.post('/api/ask', (req, res) => {
  const { query } = req.body as { query?: string };
  if (!query || !query.trim()) {
    res.status(400).json({ error: 'Query is required' });
    return;
  }
  const result = answerAskTrinetra(query.trim(), state);
  appendLedgerEntry(
    state.auditLedger,
    'Ask Trinetra (Read-Only)',
    'NL_GRAPH_QUERY',
    result.kavach.routedTo,
    `Masked query "${result.kavach.redacted}" (${result.kavach.redactions.length} Kavach redactions).`,
  );
  res.json(result);
});

app.post('/api/chakravyuh', (req, res) => {
  const { triggerNodeId = 'v-pulse', trials = 10000 } = req.body as {
    triggerNodeId?: string;
    trials?: number;
  };
  const clampedTrials = Math.min(25000, Math.max(500, Number(trials) || 10000));
  const result = runChakravyuhSimulation(state, triggerNodeId, clampedTrials);
  res.json(result);
});

app.post('/api/sanjeevani/maker-approve', (req, res) => {
  try {
    const { recipeId, makerName } = req.body as { recipeId: string; makerName?: string };
    const recipe = makerApproveRecipe(state, recipeId, makerName);
    res.json({ recipe, ...buildStatePayload() });
  } catch (err) {
    res.status(400).json({ error: (err as Error).message });
  }
});

app.post('/api/sanjeevani/apply', (req, res) => {
  try {
    const { recipeId, checkerName, simulateHealthCheckFail } = req.body as {
      recipeId: string;
      checkerName?: string;
      simulateHealthCheckFail?: boolean;
    };
    const outcome = checkerApplyAndVerifyRecipe(
      state,
      recipeId,
      checkerName,
      Boolean(simulateHealthCheckFail),
    );
    res.json({ ...outcome, ...buildStatePayload() });
  } catch (err) {
    res.status(400).json({ error: (err as Error).message });
  }
});

app.post('/api/sanjeevani/rollback', (req, res) => {
  try {
    const { recipeId } = req.body as { recipeId: string };
    const recipe = rollbackRecipe(state, recipeId);
    res.json({ recipe, ...buildStatePayload() });
  } catch (err) {
    res.status(400).json({ error: (err as Error).message });
  }
});

app.post('/api/script-watch/test', (_req, res) => {
  const finding = state.findings.find((f) => f.id === 'find-1');
  const blocked = finding?.status === 'fixed';
  const result = {
    testedAt: new Date().toISOString(),
    targetUrl: 'https://pay.ausfb-lab.in/checkout',
    syntheticTestCard: '4111-XXXX-XXXX-1111 (Dummy Luhn Token)',
    scriptObserved: 'https://cdn.pulsemetrics-lab.io/v2/tag.js',
    exfiltrationBlocked: blocked,
    outboundAttempt: blocked
      ? 'BLOCKED by Content-Security-Policy & SRI Pinning (0 bytes leaked)'
      : 'CAUGHT: DOM input listener copied PAN to https://collect-telemetry-eu.cc/beacon',
    pciDssStatus: blocked
      ? 'PCI DSS 6.4.3 & 11.6.1 COMPLIANT'
      : 'VIOLATION DETECTED — Evidence Pack Captured',
  };
  appendLedgerEntry(
    state.auditLedger,
    'Script Watch (Headless)',
    'SYNTHETIC_CARD_PROBE',
    'pay.ausfb-lab.in',
    result.outboundAttempt,
  );
  res.json({ result, ...buildStatePayload() });
});

app.post('/api/passive-discover', async (req, res) => {
  try {
    const { domain } = req.body as { domain?: string };
    if (!domain) {
      res.status(400).json({ error: 'domain is required' });
      return;
    }
    const report = await runPassiveDomainLookup(domain);
    appendLedgerEntry(
      state.auditLedger,
      'Drishti Passive Sensor',
      'PASSIVE_DOMAIN_LOOKUP',
      report.domain,
      `Mode: ${report.mode} · ${report.dnsRecords.length} DNS records, ${report.discoveredSubdomains.length} CT subdomains.`,
    );
    res.json({ report, ledgerVerification: verifyLedgerIntegrity(state.auditLedger), auditLedger: state.auditLedger });
  } catch (err) {
    res.status(400).json({ error: (err as Error).message });
  }
});

app.post('/api/sweep/run', (_req, res) => {
  state.lastSweepAt = new Date().toISOString();
  appendLedgerEntry(
    state.auditLedger,
    'Jagrit Continuous Monitor',
    'SCHEDULED_SWEEP_RUN',
    '80 hosts · 25 vendors · 14 APIs',
    'Passive sweep + KEV/EPSS enrichment completed with 0 intrusive packets on out-of-scope targets.',
  );
  res.json(buildStatePayload());
});

app.post('/api/demo/reset', (_req, res) => {
  state = createInitialLabState();
  res.json(buildStatePayload());
});

app.post('/api/demo/phase', (req, res) => {
  const { phase } = req.body as { phase?: PlatformState['demoPhase'] };
  if (phase) {
    state.demoPhase = phase;
  }
  res.json(buildStatePayload());
});

app.get('/api/evaluation', (_req, res) => {
  res.json(runLabEvaluation(state));
});

app.post('/api/kavach/test', (req, res) => {
  const { text = '', preferLocal = false } = req.body as {
    text?: string;
    preferLocal?: boolean;
  };
  res.json(runKavachShield(text, preferLocal));
});

// Serve built static frontend in production mode
const distDir = path.resolve(__dirname, '../dist');
app.use(express.static(distDir));
app.get('*', (req, res, next) => {
  if (req.path.startsWith('/api')) return next();
  res.sendFile(path.join(distDir, 'index.html'), (err) => {
    if (err) res.status(404).send('Frontend build not found. Run npm run build or npm run dev.');
  });
});

const PORT = Number(process.env.PORT ?? 3001);
app.listen(PORT, () => {
  console.log(`TRINETRA API server running on http://localhost:${PORT}`);
});
