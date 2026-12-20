export type ScopeMode = 'passive' | 'verified' | 'authorised_active';

export type AssetType =
  | 'website'
  | 'portal'
  | 'api_gateway'
  | 'admin'
  | 'legacy'
  | 'mail'
  | 'storage'
  | 'cdn_edge'
  | 'impostor';

export type AttributionClass = 'ours' | 'third_party' | 'impostor' | 'unrelated';
export type InventoryStatus = 'known' | 'shadow' | 'orphaned';
export type EnvironmentType =
  | 'Production'
  | 'UAT'
  | 'QA'
  | 'Development'
  | 'Testing'
  | 'Sandbox';

export interface AttributionSignal {
  signal: string;
  label: string;
  weight: number;
  matched: boolean;
  evidence: string;
}

export interface ExternalAsset {
  id: string;
  host: string;
  rootDomain: string;
  type: AssetType;
  ip: string;
  asn: string;
  cloudProvider: string;
  cdnWaf: string;
  dnsProvider: string;
  openPorts: number[];
  tls: {
    version: string;
    issuer: string;
    certFingerprint: string;
    expiresInDays: number;
    weakCiphers: boolean;
  };
  discoverySources: string[];
  attribution: AttributionClass;
  attributionConfidence: number;
  attributionSignals: AttributionSignal[];
  inventoryStatus: InventoryStatus;
  environment: EnvironmentType;
  environmentConfidence: number;
  environmentClues: string[];
  containsRealisticData: boolean;
  businessUnit: string;
  criticality: number; // 0-100
  crownJewelDistance: number; // 0 = crown jewel, 1..4 hops
  isCrownJewel?: boolean;
  firstSeen: string;
  lastSeen: string;
  isActive: boolean;
  danglingCname?: string;
}

export interface ApiEndpoint {
  id: string;
  assetId: string;
  host: string;
  path: string;
  protocol: 'REST' | 'SOAP' | 'GraphQL';
  version: string;
  authMechanism: 'OAuth2' | 'mTLS' | 'JWT' | 'API Key' | 'Basic' | 'None';
  documented: boolean;
  docSource: 'OpenAPI' | 'WSDL' | 'Introspection' | 'Undocumented';
  exposure: 'Internet' | 'Partner IP' | 'Internal';
  isZombie: boolean;
  handlesPii: boolean;
  riskLevel: 'Critical' | 'High' | 'Medium' | 'Low';
  aiSummary: string;
  evidence: string[];
  confidence: number;
}

export interface TechDetection {
  id: string;
  assetId: string;
  host: string;
  product: string;
  version: string;
  cpe: string;
  category:
    | 'Server'
    | 'Framework'
    | 'CMS'
    | 'Database'
    | 'OS'
    | 'Language'
    | 'Cloud'
    | 'JS Library';
  evidence: string[];
  confidence: number;
  previousVersion?: string;
  versionChangedAt?: string;
}

export type CvePipelineStage =
  | 'all_known'
  | 'right_version'
  | 'backport_filtered'
  | 'ai_applicable'
  | 'safe_proof_tested'
  | 'confirmed'
  | 'dismissed_fp';

export interface VulnerabilityFinding {
  id: string;
  cveId: string;
  assetId: string;
  host: string;
  techId: string;
  product: string;
  version: string;
  title: string;
  description: string;
  cvss: number;
  epss: number;
  cisaKev: boolean;
  exploitDb: boolean;
  stage: CvePipelineStage;
  aiVerdict: 'applicable' | 'false_positive' | 'needs_proof';
  aiReasoning: string;
  evidenceFloorMet: boolean;
  proofEvidence: string[];
  confidence: number;
  status: 'open' | 'fixed' | 'dismissed_fp';
  fixedAt?: string;
}

export type VendorCategory =
  | 'Cloud'
  | 'CDN'
  | 'Payments'
  | 'CRM'
  | 'HR'
  | 'Analytics'
  | 'External APIs'
  | 'Open-source';

export interface ThirdPartyVendor {
  id: string;
  name: string;
  domain: string;
  category: VendorCategory;
  tier: '3rd' | '4th';
  parentVendorId?: string;
  connectedAssetIds: string[];
  discoveryMethod: string;
  riskScore: number;
  healthStatus: 'healthy' | 'degraded' | 'breached' | 'hijacked';
  pciDssScope: boolean;
  dataAccess: string[];
  summary: string;
}

export interface SupplyChainPath {
  id: string;
  title: string;
  nodes: {
    id: string;
    label: string;
    type: 'fourth_party' | 'vendor' | 'script' | 'asset' | 'crown_jewel';
  }[];
  likelihood: number;
  mitreAttack: string;
  aiExplanation: string;
  impactDescription: string;
}

export interface ScriptWatchAlert {
  id: string;
  assetId: string;
  host: string;
  scriptUrl: string;
  vendorId: string;
  vendorName: string;
  detectedAt: string;
  hashBefore: string;
  hashAfter: string;
  outboundDomain: string;
  testCardSent: boolean;
  exfiltrationCaught: boolean;
  pciDssControl: string;
  confidence: number;
  status: 'active' | 'blocked';
}

export interface RiskFactors {
  severity: number; // 0-1
  exploitability: number; // 0-1
  exposure: number; // 0-1
  assetCriticality: number; // 0-1
  businessImportance: number; // 0-1
  confidence: number; // 0-1
}

export interface UnifiedFinding {
  id: string;
  title: string;
  subtitle: string;
  category:
    | 'Supply Chain'
    | 'Shadow / UAT'
    | 'API Risk'
    | 'CVE'
    | 'DNS / Takeover'
    | 'Impostor'
    | 'Misconfiguration';
  assetId: string;
  host: string;
  vendorId?: string;
  riskScore: number; // 0-100
  actionDecision: 'Act' | 'Attend' | 'Track';
  estimatedLossInrLakhs: [number, number];
  factors: RiskFactors;
  evidence: string[];
  confidence: number;
  chakravyuhReachPct: number;
  sanjeevaniRecipeId?: string;
  status: 'open' | 'pending_approval' | 'fixed' | 'rolled_back';
  regulatoryTags: string[];
  detectedAt: string;
  timelineDayOffset: number; // -30..0 for 30-day slider
}

export interface ChangeEvent {
  id: string;
  timestamp: string;
  category:
    | 'NEW_ASSET'
    | 'DEPENDENCY'
    | 'SECURITY_CONTROL'
    | 'CERTIFICATE'
    | 'NEW_CVE'
    | 'VERSION_CHANGE'
    | 'DARK_WEB_LEAD';
  title: string;
  detail: string;
  assetHost: string;
  significanceScore: number; // 0-1
  source: string;
  confidence: number;
  acknowledged: boolean;
}

export interface EyeNode {
  id: string;
  label: string;
  ring: 0 | 1 | 2 | 3; // 0=Crown Jewel, 1=Own Assets, 2=Suppliers, 3=4th Parties & Impostors
  kind: 'crown_jewel' | 'asset' | 'shadow' | 'vendor' | 'fourth_party' | 'impostor';
  decision: 'Act' | 'Attend' | 'Track' | 'Impostor' | 'Crown';
  riskScore: number;
  findingId?: string;
  assetId?: string;
  vendorId?: string;
  timelineDayOffset: number;
  status: 'open' | 'fixed' | 'breached';
}

export interface EyeLink {
  source: string;
  target: string;
  kind: 'dependency' | 'attack_path' | 'ownership' | 'fourth_party';
  probability: number;
  highlighted?: boolean;
}

export interface EyeGraphData {
  nodes: EyeNode[];
  links: EyeLink[];
}

export interface ChakravyuhResult {
  triggerNodeId: string;
  triggerLabel: string;
  trials: number;
  baselineReachProbability: number;
  postPlanReachProbability: number;
  greedyBaselineProbability: number;
  budgetUnits: number;
  crownJewelImpactProbabilities: {
    jewelId: string;
    label: string;
    beforePct: number;
    afterPct: number;
  }[];
  likeliestAttackPath: {
    nodeId: string;
    label: string;
    hopProbability: number;
    cumulativePct: number;
  }[];
  threeLayerPlan: {
    layer: 'PERIMETER' | 'SUPPLIER' | 'CROWN_JEWEL';
    action: string;
    recipeId: string;
    cost: number;
    riskReductionPct: number;
    targetNode: string;
  }[];
  distributionHistogram: {
    bin: string;
    before: number;
    after: number;
  }[];
  simulationMs: number;
}

export type RecipeCategory =
  | 'DNS'
  | 'Page security'
  | 'TLS'
  | 'Hosts (authorised)'
  | 'Web firewall'
  | 'Access'
  | 'Code and config'
  | 'APIs and secrets';

export interface RemediationRecipe {
  id: string;
  category: RecipeCategory;
  name: string;
  description: string;
  targetFindingId: string;
  targetHost: string;
  diffBefore: string;
  diffAfter: string;
  blastRadius: string;
  riskDrop: [number, number];
  rollbackSupported: boolean;
  makerApproved: boolean;
  makerName?: string;
  checkerApproved: boolean;
  checkerName?: string;
  state: 'suggested' | 'maker_approved' | 'applied' | 'verified' | 'rolled_back';
  verifiedAt?: string;
  verificationEvidence?: string[];
  simulateHealthCheckFail?: boolean;
}

export interface AuditLedgerEntry {
  id: string;
  index: number;
  timestamp: string;
  actor: string;
  action: string;
  target: string;
  details: string;
  prevHash: string;
  hash: string;
}

export interface KavachRedactionResult {
  original: string;
  redacted: string;
  redactions: { type: string; placeholder: string; count: number }[];
  routedTo: 'local_ollama' | 'cloud_gateway_masked';
  blockedLeakRisk: boolean;
}

export interface EvaluationReport {
  timestamp: string;
  labScale: {
    domains: number;
    totalGroundTruthHosts: number;
    shadowHosts: number;
    orphanedHosts: number;
    impostors: number;
    apis: number;
    vendors: number;
    attackPaths: number;
  };
  metrics: {
    assetsFoundPct: number;
    ownershipAccuracyPct: number;
    apisFoundPct: number;
    environmentAccuracyPct: number;
    techAccuracyPct: number;
    vendorCategoryAccuracyPct: number;
    cvePrecisionPct: number;
    cveFalsePositiveReductionPct: number;
    naiveFalsePositives: number;
    trinetraFalsePositives: number;
    riskRankingSpearman: number;
    chakravyuhBeforePct: number;
    chakravyuhAfterPct: number;
    greedyAfterPct: number;
    sanjeevaniAutoFixablePct: number;
    meanTimeToVerifySec: number;
  };
  targets: Record<string, number>;
  checksPassed: { name: string; measured: string; target: string; passed: boolean }[];
}

export interface PlatformState {
  orgName: string;
  labDomain: string;
  scopeMode: ScopeMode;
  lastSweepAt: string;
  demoPhase:
    | 'baseline'
    | '214am_detected'
    | '215am_script_caught'
    | '216am_chakravyuh'
    | '220am_healed';
  assets: ExternalAsset[];
  apis: ApiEndpoint[];
  technologies: TechDetection[];
  vulnerabilities: VulnerabilityFinding[];
  vendors: ThirdPartyVendor[];
  supplyPaths: SupplyChainPath[];
  scriptAlerts: ScriptWatchAlert[];
  findings: UnifiedFinding[];
  changes: ChangeEvent[];
  recipes: RemediationRecipe[];
  auditLedger: AuditLedgerEntry[];
}
