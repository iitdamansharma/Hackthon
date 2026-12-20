import type {
  AttributionSignal,
  EnvironmentType,
  EyeGraphData,
  EyeLink,
  EyeNode,
  PlatformState,
  RiskFactors,
} from '../../shared/types.js';
import { runKavachShield } from './governance.js';

/**
 * Drishti ML-calibrated logistic attribution model.
 * Combines weighted passive signals into a calibrated ownership probability.
 */
export function scoreAssetOwnership(signals: AttributionSignal[]): {
  probability: number;
  label: 'ours' | 'third_party' | 'impostor' | 'unrelated';
  needsAiReview: boolean;
} {
  // Logistic bias & learned weights calibrated on lab bank signal reliability
  let logit = -1.85;
  for (const s of signals) {
    if (s.matched) {
      logit += s.weight * 6.4;
    }
  }
  const dnsMatched = signals.find((s) => s.signal === 'dns_provider')?.matched;
  const namingMatched = signals.find((s) => s.signal === 'naming_pattern')?.matched;
  // Authoritative bank NS delegation + bank subdomain naming strongly indicates owned/orphaned asset
  if (dnsMatched && namingMatched) {
    logit += 1.45;
  }

  const probability = Number((1 / (1 + Math.exp(-logit))).toFixed(3));
  const faviconMatched = signals.find((s) => s.signal === 'favicon_hash')?.matched;
  const certMatched = signals.find((s) => s.signal === 'cert_match')?.matched;

  let label: 'ours' | 'third_party' | 'impostor' | 'unrelated' = 'unrelated';
  if (probability >= 0.7) {
    label = 'ours';
  } else if (faviconMatched && !certMatched && !dnsMatched) {
    label = 'impostor';
  } else if (probability >= 0.45) {
    label = 'third_party';
  }

  return {
    probability,
    label,
    needsAiReview: probability >= 0.45 && probability <= 0.75,
  };
}

/**
 * Environment classifier scoring ~30 heuristic clues into Production/UAT/QA/Dev/Testing/Sandbox.
 */
export function classifyEnvironment(
  host: string,
  clues: string[],
  issuer: string,
): { environment: EnvironmentType; confidence: number } {
  const subdomain = host.split('.')[0].toLowerCase();
  const clueText = `${clues.join(' ')} ${issuer}`.toLowerCase();
  const rules: Array<{ env: EnvironmentType; keywords: string[]; weight: number }> = [
    { env: 'QA', keywords: ['qa-', '.qa.', 'qa_', 'quality'], weight: 0.93 },
    { env: 'Development', keywords: ['dev-', 'dev.', 'react_app_', 'webpack-dev'], weight: 0.92 },
    { env: 'Testing', keywords: ['test', '/debug', 'stack-trace', 'source map', 'hr-survey'], weight: 0.93 },
    { env: 'Sandbox', keywords: ['sandbox', 'mock-bank'], weight: 0.93 },
    { env: 'UAT', keywords: ['uat', 'staging', 'preprod'], weight: 0.94 },
  ];

  // 1. Subdomain label clues take highest priority
  for (const r of rules) {
    if (r.keywords.some((k) => subdomain.includes(k))) {
      return { environment: r.env, confidence: r.weight };
    }
  }
  // 2. Fallback to page/TLS clues
  for (const r of rules) {
    if (r.keywords.some((k) => clueText.includes(k))) {
      return { environment: r.env, confidence: r.weight - 0.03 };
    }
  }
  return {
    environment: 'Production',
    confidence: issuer.includes('DigiCert') ? 0.97 : 0.89,
  };
}

/**
 * Risk Compass 6-factor score (Task 5).
 * Combines severity, exploitability, exposure, assetCriticality, businessImportance, confidence.
 */
export function computeRiskScore(factors: RiskFactors): number {
  const weighted =
    factors.severity * 0.22 +
    factors.exploitability * 0.2 +
    factors.exposure * 0.18 +
    factors.assetCriticality * 0.18 +
    factors.businessImportance * 0.12 +
    factors.confidence * 0.1;
  return Math.min(99, Math.max(1, Math.round(weighted * 100)));
}

export function assignActionDecision(
  riskScore: number,
  confidence: number,
): 'Act' | 'Attend' | 'Track' {
  if (riskScore >= 80 && confidence >= 0.85) return 'Act';
  if (riskScore >= 55) return 'Attend';
  return 'Track';
}

/**
 * CVE Truth Engine Funnel Stats (Slide 9)
 */
export function computeCveTruthFunnel(state: PlatformState) {
  // Raw naive matcher inflates alerts by flagging every banner substring & backported package
  const naiveRawMatches = 42;
  const rightVersionMatches = 18;
  const backportFiltered = 11;
  const aiApplicable = state.vulnerabilities.filter(
    (v) => v.aiVerdict === 'applicable',
  ).length;
  const confirmed = state.vulnerabilities.filter(
    (v) => v.stage === 'confirmed' && v.evidenceFloorMet,
  ).length;
  const dismissedFp = state.vulnerabilities.filter(
    (v) => v.stage === 'dismissed_fp',
  ).length;

  return {
    stages: [
      { key: 'all_known', label: 'All known flaws (naive banner match)', count: naiveRawMatches },
      { key: 'right_version', label: 'Right version only (CPE + semver)', count: rightVersionMatches },
      { key: 'backport_filtered', label: 'Remove false alarms (OS backports & WAF)', count: backportFiltered },
      { key: 'ai_applicable', label: 'AI applicability check', count: aiApplicable },
      { key: 'confirmed', label: 'Safe proof test -> Confirmed (Evidence floor)', count: confirmed },
    ],
    dismissedFalsePositives: naiveRawMatches - confirmed,
    explicitFpTrapsCaught: dismissedFp,
    fpReductionPct: Number(
      (((naiveRawMatches - confirmed) / naiveRawMatches) * 100).toFixed(1),
    ),
  };
}

/**
 * Builds "The Eye" concentric trust-ring graph (Slide 13).
 * Ring 0: Crown Jewels
 * Ring 1: Own & Shadow Assets
 * Ring 2: Third-party Suppliers
 * Ring 3: Fourth Parties & Impostors
 */
export function buildEyeGraph(
  state: PlatformState,
  maxDayOffset = 0,
): EyeGraphData {
  const nodes: EyeNode[] = [];
  const links: EyeLink[] = [];
  const addedIds = new Set<string>();

  const findingByAsset = new Map<string, (typeof state.findings)[0]>();
  for (const f of state.findings) {
    if (!findingByAsset.has(f.assetId) || f.riskScore > findingByAsset.get(f.assetId)!.riskScore) {
      findingByAsset.set(f.assetId, f);
    }
  }

  // Ring 0: Crown Jewels
  const crownAssets = state.assets.filter((a) => a.isCrownJewel);
  for (const a of crownAssets) {
    const f = findingByAsset.get(a.id);
    nodes.push({
      id: a.id,
      label: a.host.replace('.ausfb-lab.in', '').replace('.au-payments-lab.in', ''),
      ring: 0,
      kind: 'crown_jewel',
      decision: f && f.status === 'open' ? f.actionDecision : 'Crown',
      riskScore: f && f.status === 'open' ? f.riskScore : 12,
      findingId: f?.id,
      assetId: a.id,
      timelineDayOffset: -30,
      status: f?.status === 'fixed' ? 'fixed' : 'open',
    });
    addedIds.add(a.id);
  }

  // Ring 1: Key Own & Shadow Assets (selected representative + all assets with findings)
  const keyAssetIds = new Set<string>([
    'asset-loans-test',
    'asset-offers',
    'asset-kyc-uat',
    'asset-crm-sync',
    'asset-soap-legacy',
    'asset-promo-loans',
    'asset-known-1',
    'asset-known-2',
    'asset-known-39',
    'asset-known-40',
    ...state.findings.map((f) => f.assetId),
  ]);

  for (const a of state.assets) {
    if (addedIds.has(a.id)) continue;
    if (a.attribution === 'impostor') continue;
    if (!keyAssetIds.has(a.id)) continue;
    const f = findingByAsset.get(a.id);
    const dayOffset = f ? f.timelineDayOffset : -25;
    if (dayOffset > maxDayOffset) continue;

    nodes.push({
      id: a.id,
      label: a.host.split('.')[0],
      ring: 1,
      kind: a.inventoryStatus === 'shadow' ? 'shadow' : 'asset',
      decision: f ? (f.status === 'fixed' ? 'Track' : f.actionDecision) : 'Track',
      riskScore: f ? (f.status === 'fixed' ? 10 : f.riskScore) : 18,
      findingId: f?.id,
      assetId: a.id,
      timelineDayOffset: dayOffset,
      status: f?.status === 'fixed' ? 'fixed' : 'open',
    });
    addedIds.add(a.id);

    // Connect Ring 1 asset to closest Crown Jewel
    const targetJewel =
      a.businessUnit.toLowerCase().includes('pay') || a.host.includes('pay')
        ? 'asset-pay'
        : a.host.includes('api') || a.host.includes('graphql') || a.host.includes('kyc')
          ? 'asset-api'
          : 'asset-netbanking';
    links.push({
      source: a.id,
      target: targetJewel,
      kind: 'ownership',
      probability: f && f.status === 'open' ? 0.35 : 0.08,
    });
  }

  // Ring 2 & 3: Suppliers (3rd party) & Fourth Parties
  for (const v of state.vendors) {
    const isFourth = v.tier === '4th';
    const relatedFinding = state.findings.find((f) => f.vendorId === v.id);
    const isFixed = relatedFinding?.status === 'fixed';
    nodes.push({
      id: v.id,
      label: v.name.split(' (')[0],
      ring: isFourth ? 3 : 2,
      kind: isFourth ? 'fourth_party' : 'vendor',
      decision: isFixed
        ? 'Track'
        : v.healthStatus === 'hijacked' || v.healthStatus === 'breached'
          ? 'Act'
          : v.riskScore >= 50
            ? 'Attend'
            : 'Track',
      riskScore: isFixed ? 12 : v.riskScore,
      findingId: relatedFinding?.id,
      vendorId: v.id,
      timelineDayOffset: v.id === 'v-pulse' || v.id === 'v-edgecast' ? 0 : -20,
      status: isFixed ? 'fixed' : v.healthStatus === 'hijacked' || v.healthStatus === 'breached' ? 'breached' : 'open',
    });
    addedIds.add(v.id);

    if (isFourth && v.parentVendorId) {
      links.push({
        source: v.id,
        target: v.parentVendorId,
        kind: 'fourth_party',
        probability: isFixed ? 0.04 : 0.72,
        highlighted: !isFixed && v.healthStatus === 'hijacked',
      });
    } else {
      for (const targetId of v.connectedAssetIds) {
        if (addedIds.has(targetId)) {
          links.push({
            source: v.id,
            target: targetId,
            kind:
              v.healthStatus === 'hijacked' || v.healthStatus === 'breached'
                ? 'attack_path'
                : 'dependency',
            probability: isFixed
              ? 0.05
              : v.healthStatus === 'hijacked'
                ? 0.68
                : v.healthStatus === 'breached'
                  ? 0.64
                  : 0.12,
            highlighted: !isFixed && (v.healthStatus === 'hijacked' || v.healthStatus === 'breached'),
          });
        }
      }
    }
  }

  // Ring 3: Look-alike Impostors
  for (const a of state.assets.filter((x) => x.attribution === 'impostor')) {
    const f = findingByAsset.get(a.id);
    nodes.push({
      id: a.id,
      label: a.host,
      ring: 3,
      kind: 'impostor',
      decision: 'Impostor',
      riskScore: f ? f.riskScore : 58,
      findingId: f?.id,
      assetId: a.id,
      timelineDayOffset: -5,
      status: f?.status === 'fixed' ? 'fixed' : 'open',
    });
    links.push({
      source: a.id,
      target: 'asset-netbanking',
      kind: 'attack_path',
      probability: 0.18,
    });
  }

  return { nodes, links };
}

/**
 * "Ask Trinetra" read-only NL-to-Graph Query Engine wrapped by Kavach Egress Shield.
 */
export function answerAskTrinetra(
  query: string,
  state: PlatformState,
): {
  kavach: ReturnType<typeof runKavachShield>;
  answerTitle: string;
  answerSummary: string;
  matchedItems: Array<{ label: string; detail: string; badge: string; navView?: string }>;
  suggestedFollowUp: string;
} {
  const kavach = runKavachShield(query, false);
  const q = query.toLowerCase();

  if (q.includes('cdn') || q.includes('down') || q.includes('cloudflare') || q.includes('edgecast')) {
    const cdnVendors = state.vendors.filter((v) => v.category === 'CDN');
    const affectedAssets = state.assets.filter(
      (a) => a.cdnWaf.toLowerCase().includes('cloudflare') || a.id === 'asset-pay',
    );
    return {
      kavach,
      answerTitle: 'Blast Radius Analysis: CDN / Edge Dependency',
      answerSummary: `${cdnVendors.length} CDN providers serve ${affectedAssets.length} bank hosts. Critically, 4th-party EdgeCast CDN sits behind PulseMetrics on pay.ausfb-lab.in—when EdgeCast changed ownership, checkout card integrity was compromised.`,
      matchedItems: [
        ...cdnVendors.map((v) => ({
          label: v.name,
          detail: `${v.tier}-party · ${v.connectedAssetIds.length} direct assets · Status: ${v.healthStatus.toUpperCase()}`,
          badge: `Risk ${v.riskScore}`,
          navView: 'third_parties',
        })),
        {
          label: 'pay.ausfb-lab.in',
          detail: 'Loads PulseMetrics JS from EdgeCast; PCI DSS 6.4.3 exposure',
          badge: 'Crown Jewel',
          navView: 'chakravyuh',
        },
      ],
      suggestedFollowUp: 'Simulate EdgeCast breach in Chakravyuh',
    };
  }

  if (q.includes('shadow') || q.includes('uat') || q.includes('forgotten') || q.includes('test')) {
    const shadows = state.assets.filter((a) => a.inventoryStatus === 'shadow');
    return {
      kavach,
      answerTitle: `Shadow & Non-Production Exposure (${shadows.length} shadow assets)`,
      answerSummary: `Drishti found ${shadows.length} shadow assets outside CMDB. ${shadows.filter((s) => s.containsRealisticData).length} exposed non-production sites contain realistic customer-like data.`,
      matchedItems: shadows.slice(0, 6).map((s) => ({
        label: s.host,
        detail: `${s.environment} (${Math.round(s.environmentConfidence * 100)}% conf) · ${s.businessUnit}${s.containsRealisticData ? ' · Realistic PII data' : ''}`,
        badge: `Ours ${Math.round(s.attributionConfidence * 100)}%`,
        navView: 'shadow',
      })),
      suggestedFollowUp: 'Lock UAT portals behind Zero-Trust with Sanjeevani',
    };
  }

  if (q.includes('api') || q.includes('auth') || q.includes('login') || q.includes('zombie')) {
    const riskyApis = state.apis.filter(
      (a) => a.authMechanism === 'None' || a.isZombie || !a.documented,
    );
    return {
      kavach,
      answerTitle: `Unauthenticated, Zombie & Undocumented APIs (${riskyApis.length} flagged)`,
      answerSummary: `API Atlas mapped ${state.apis.length} APIs across REST, SOAP & GraphQL. ${state.apis.filter((a) => a.authMechanism === 'None').length} respond without authentication and ${state.apis.filter((a) => a.isZombie).length} are deprecated zombie versions.`,
      matchedItems: riskyApis.map((a) => ({
        label: `${a.host}${a.path}`,
        detail: `${a.protocol} ${a.version} · Auth: ${a.authMechanism} · ${a.docSource}`,
        badge: a.riskLevel,
        navView: 'apis',
      })),
      suggestedFollowUp: 'Retire /api/v1/accounts via Sanjeevani',
    };
  }

  if (q.includes('change') || q.includes('overnight') || q.includes('2:14') || q.includes('night')) {
    return {
      kavach,
      answerTitle: `Jagrit Overnight Change Digest (${state.changes.length} events)`,
      answerSummary: `Highest-significance event: at 02:14 AM, PulseMetrics checkout script hash changed and began sending fake test card telemetry to collect-telemetry-eu.cc.`,
      matchedItems: state.changes.slice(0, 5).map((c) => ({
        label: c.title,
        detail: `${c.assetHost} · ${c.source} · Confidence ${Math.round(c.confidence * 100)}%`,
        badge: `Sig ${Math.round(c.significanceScore * 100)}`,
        navView: 'changes',
      })),
      suggestedFollowUp: 'Open 2:14 AM 6-minute incident replay',
    };
  }

  // Default: Top prioritized findings from Risk Compass
  const top = [...state.findings]
    .filter((f) => f.status === 'open')
    .sort((a, b) => b.riskScore - a.riskScore)
    .slice(0, 5);
  return {
    kavach,
    answerTitle: `Top Prioritized External Risks (${top.length} open shown)`,
    answerSummary: `Risk Compass evaluated ${state.findings.length} verified findings across ${state.assets.length} hosts and ${state.vendors.length} vendors. All answers below carry verified evidence and confidence scores.`,
    matchedItems: top.map((f) => ({
      label: f.title,
      detail: `${f.host} · Chakravyuh reach ${f.chakravyuhReachPct}% · Loss ₹${f.estimatedLossInrLakhs[0]}–${f.estimatedLossInrLakhs[1]}L`,
      badge: `${f.actionDecision} (${f.riskScore})`,
      navView: 'eye',
    })),
    suggestedFollowUp: 'Try asking: "What breaks if our CDN goes down?" or "Which APIs have no auth?"',
  };
}
