import { createInitialLabState } from '../server/data/labBankDataset.js';
import { runLabEvaluation } from '../server/engines/evaluation.js';
import { verifyLedgerIntegrity } from '../server/engines/governance.js';

const state = createInitialLabState();
const report = runLabEvaluation(state);
const ledgerCheck = verifyLedgerIntegrity(state.auditLedger);

console.log('=== TRINETRA LAB BANK EVALUATION REPORT ===');
console.log(`Scale: ${report.labScale.totalGroundTruthHosts} hosts across ${report.labScale.domains} domains (${report.labScale.shadowHosts} shadow, ${report.labScale.orphanedHosts} orphaned, ${report.labScale.impostors} impostors)`);
console.log(`APIs: ${report.labScale.apis} | Vendors: ${report.labScale.vendors} | Supply Paths: ${report.labScale.attackPaths}`);
console.log('--- Metrics ---');
for (const c of report.checksPassed) {
  console.log(`[${c.passed ? 'PASS' : 'FAIL'}] ${c.name}: ${c.measured} (Target: ${c.target})`);
}
console.log(`Audit Ledger SHA-256 Chain: ${ledgerCheck.valid ? 'VALID' : 'BROKEN'} (${ledgerCheck.checkedEntries} entries)`);

if (!ledgerCheck.valid || report.checksPassed.some((c) => !c.passed)) {
  process.exit(1);
}
