import type { PlatformState, RemediationRecipe } from '../../shared/types.js';
import { appendLedgerEntry } from './governance.js';

export function makerApproveRecipe(
  state: PlatformState,
  recipeId: string,
  makerName = 'SOC Analyst (Aarav)',
): RemediationRecipe {
  const recipe = state.recipes.find((r) => r.id === recipeId);
  if (!recipe) throw new Error(`Recipe ${recipeId} not found`);

  recipe.makerApproved = true;
  recipe.makerName = makerName;
  recipe.state = 'maker_approved';

  const finding = state.findings.find((f) => f.id === recipe.targetFindingId);
  if (finding && finding.status === 'open') {
    finding.status = 'pending_approval';
  }

  appendLedgerEntry(
    state.auditLedger,
    makerName,
    'SANJEEVANI_MAKER_APPROVE',
    recipe.targetHost,
    `Maker approved recipe "${recipe.name}" (${recipe.category}). Awaiting second-person checker.`,
  );

  return recipe;
}

export function checkerApplyAndVerifyRecipe(
  state: PlatformState,
  recipeId: string,
  checkerName = 'CISO Delegate (Meera)',
  simulateHealthCheckFail = false,
): {
  recipe: RemediationRecipe;
  healthCheckPassed: boolean;
  message: string;
} {
  const recipe = state.recipes.find((r) => r.id === recipeId);
  if (!recipe) throw new Error(`Recipe ${recipeId} not found`);

  if (state.scopeMode !== 'authorised_active') {
    throw new Error(
      'Scope Gate blocked Sanjeevani execution: Scope mode must be Authorised Active.',
    );
  }

  if (!recipe.makerApproved) {
    recipe.makerApproved = true;
    recipe.makerName = 'SOC Analyst (Aarav)';
  }
  recipe.checkerApproved = true;
  recipe.checkerName = checkerName;
  recipe.state = 'applied';

  appendLedgerEntry(
    state.auditLedger,
    checkerName,
    'SANJEEVANI_APPLY_RECIPE',
    recipe.targetHost,
    `Dual-approved (${recipe.makerName} + ${checkerName}). Applied "${recipe.name}".`,
  );

  const finding = state.findings.find((f) => f.id === recipe.targetFindingId);

  if (simulateHealthCheckFail) {
    // Automatic rollback on failed health check!
    recipe.state = 'rolled_back';
    recipe.simulateHealthCheckFail = true;
    recipe.verificationEvidence = [
      'Post-apply health check HTTP 502 on synthetic probe',
      'Automatic rollback executed in 1.4s — prior configuration restored',
    ];
    if (finding) {
      finding.status = 'rolled_back';
    }
    state.changes.unshift({
      id: `chg-${Date.now()}`,
      timestamp: new Date().toISOString(),
      category: 'SECURITY_CONTROL',
      title: `Sanjeevani auto-rolled back ${recipe.targetHost} after health check failed`,
      detail: recipe.verificationEvidence.join(' · '),
      assetHost: recipe.targetHost,
      significanceScore: 0.72,
      source: 'Sanjeevani Health Guard',
      confidence: 0.99,
      acknowledged: false,
    });
    appendLedgerEntry(
      state.auditLedger,
      'Sanjeevani Health Guard',
      'AUTO_ROLLBACK',
      recipe.targetHost,
      `Health check failed after applying "${recipe.name}". Automatically restored previous safe state.`,
    );
    return {
      recipe,
      healthCheckPassed: false,
      message:
        'Health check failed — Sanjeevani automatically rolled back the change and kept the service online.',
    };
  }

  // Healthy verification by Jagrit re-scan
  const now = new Date().toISOString();
  recipe.state = 'verified';
  recipe.verifiedAt = now;
  recipe.simulateHealthCheckFail = false;
  recipe.verificationEvidence = [
    `Jagrit fresh probe on ${recipe.targetHost}: synthetic transaction HTTP 200 OK`,
    'Vulnerability / exfiltration vector re-test: BLOCKED (0 outbound leaks)',
    `Risk score dropped ${recipe.riskDrop[0]} -> ${recipe.riskDrop[1]}`,
  ];

  if (finding) {
    finding.status = 'fixed';
    finding.riskScore = recipe.riskDrop[1];
    finding.actionDecision = 'Track';
    finding.chakravyuhReachPct = Math.max(2, Math.round(finding.chakravyuhReachPct * 0.14));
  }

  // Update related Script Watch / Vendor / CVE state if applicable
  if (recipe.id === 'rec-1') {
    state.demoPhase = '220am_healed';
    for (const sw of state.scriptAlerts) {
      sw.status = 'blocked';
    }
    const pulse = state.vendors.find((v) => v.id === 'v-pulse');
    if (pulse) {
      pulse.healthStatus = 'healthy';
      pulse.riskScore = 14;
    }
    const edge = state.vendors.find((v) => v.id === 'v-edgecast');
    if (edge) {
      edge.healthStatus = 'healthy';
      edge.riskScore = 16;
    }
  } else if (recipe.id === 'rec-3') {
    const sf = state.vendors.find((v) => v.id === 'v-salesforce');
    if (sf) {
      sf.healthStatus = 'healthy';
      sf.riskScore = 18;
    }
  } else if (recipe.id === 'rec-5') {
    for (const v of state.vulnerabilities) {
      if (v.assetId === 'asset-loans-test' && v.status === 'open') {
        v.status = 'fixed';
        v.fixedAt = now;
      }
    }
  } else if (recipe.id === 'rec-2') {
    for (const v of state.vulnerabilities) {
      if (v.assetId === 'asset-kyc-uat' && v.status === 'open') {
        v.status = 'fixed';
        v.fixedAt = now;
      }
    }
  }

  state.changes.unshift({
    id: `chg-${Date.now()}`,
    timestamp: now,
    category: 'SECURITY_CONTROL',
    title: `Verified fix on ${recipe.targetHost}: ${recipe.name}`,
    detail: recipe.verificationEvidence.join(' · '),
    assetHost: recipe.targetHost,
    significanceScore: 0.92,
    source: 'Sanjeevani + Jagrit Re-scan',
    confidence: 0.99,
    acknowledged: true,
  });

  appendLedgerEntry(
    state.auditLedger,
    'Jagrit Verifier',
    'REMEDIATION_VERIFIED',
    recipe.targetHost,
    `Fresh re-scan confirmed "${recipe.name}" succeeded. Risk ${recipe.riskDrop[0]} -> ${recipe.riskDrop[1]}.`,
  );

  return {
    recipe,
    healthCheckPassed: true,
    message: `Verified fix applied on ${recipe.targetHost}. Risk dropped from ${recipe.riskDrop[0]} to ${recipe.riskDrop[1]}.`,
  };
}

export function rollbackRecipe(
  state: PlatformState,
  recipeId: string,
  actor = 'SOC Analyst (Aarav)',
): RemediationRecipe {
  const recipe = state.recipes.find((r) => r.id === recipeId);
  if (!recipe) throw new Error(`Recipe ${recipeId} not found`);

  recipe.state = 'rolled_back';
  recipe.makerApproved = false;
  recipe.checkerApproved = false;
  recipe.verificationEvidence = ['Manually rolled back via Sanjeevani reversible recipe'];

  const finding = state.findings.find((f) => f.id === recipe.targetFindingId);
  if (finding) {
    finding.status = 'open';
    finding.riskScore = recipe.riskDrop[0];
    finding.actionDecision = recipe.riskDrop[0] >= 80 ? 'Act' : 'Attend';
  }

  appendLedgerEntry(
    state.auditLedger,
    actor,
    'SANJEEVANI_MANUAL_ROLLBACK',
    recipe.targetHost,
    `Rolled back recipe "${recipe.name}" to prior snapshot.`,
  );

  return recipe;
}
