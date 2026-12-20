import crypto from 'crypto';
import type { AuditLedgerEntry, KavachRedactionResult } from '../../shared/types.js';

/**
 * Computes deterministic SHA-256 hash for a tamper-evident ledger entry.
 */
export function computeLedgerHash(
  entry: Omit<AuditLedgerEntry, 'hash'>,
): string {
  const payload = [
    entry.index,
    entry.timestamp,
    entry.actor,
    entry.action,
    entry.target,
    entry.details,
    entry.prevHash,
  ].join('|');
  return crypto.createHash('sha256').update(payload).digest('hex');
}

export function appendLedgerEntry(
  ledger: AuditLedgerEntry[],
  actor: string,
  action: string,
  target: string,
  details: string,
  timestamp = new Date().toISOString(),
): AuditLedgerEntry {
  const prevHash =
    ledger.length > 0 ? ledger[ledger.length - 1].hash : '0'.repeat(64);
  const index = ledger.length;
  const base: Omit<AuditLedgerEntry, 'hash'> = {
    id: `led-${String(index + 1).padStart(4, '0')}`,
    index,
    timestamp,
    actor,
    action,
    target,
    details,
    prevHash,
  };
  const hash = computeLedgerHash(base);
  const fullEntry: AuditLedgerEntry = { ...base, hash };
  ledger.push(fullEntry);
  return fullEntry;
}

export function verifyLedgerIntegrity(ledger: AuditLedgerEntry[]): {
  valid: boolean;
  checkedEntries: number;
  brokenAtIndex: number | null;
} {
  for (let i = 0; i < ledger.length; i++) {
    const entry = ledger[i];
    const expectedPrev = i === 0 ? '0'.repeat(64) : ledger[i - 1].hash;
    if (entry.prevHash !== expectedPrev) {
      return { valid: false, checkedEntries: i + 1, brokenAtIndex: i };
    }
    const recomputed = computeLedgerHash({
      id: entry.id,
      index: entry.index,
      timestamp: entry.timestamp,
      actor: entry.actor,
      action: entry.action,
      target: entry.target,
      details: entry.details,
      prevHash: entry.prevHash,
    });
    if (recomputed !== entry.hash) {
      return { valid: false, checkedEntries: i + 1, brokenAtIndex: i };
    }
  }
  return { valid: true, checkedEntries: ledger.length, brokenAtIndex: null };
}

/**
 * Kavach Egress Shield:
 * Redacts sensitive bank identifiers, tokens, IPs, emails, PAN/Aadhaar/Card patterns
 * before any prompt leaves the host for cloud LLMs, or routes highly sensitive
 * queries directly to local Ollama.
 */
export function runKavachShield(
  input: string,
  preferLocal = false,
): KavachRedactionResult {
  let redacted = input;
  const counts: Record<string, { placeholder: string; count: number }> = {};

  const rules: { type: string; regex: RegExp; placeholder: string }[] = [
    {
      type: 'Card / PAN Number',
      regex: /\b(?:\d[ -]*?){13,16}\b/g,
      placeholder: '[REDACTED_CARD_PAN]',
    },
    {
      type: 'API Secret / Bearer Token',
      regex: /\b(?:sk_live_|pk_live_|au_sec_|Bearer\s+)[A-Za-z0-9_\-.]{8,}\b/g,
      placeholder: '[REDACTED_SECRET_KEY]',
    },
    {
      type: 'Indian PAN / IFSC Identifier',
      regex: /\b(?:[A-Z]{5}\d{4}[A-Z]|AUBL\d{7})\b/g,
      placeholder: '[REDACTED_FIN_ID]',
    },
    {
      type: 'Private / Internal IPv4',
      regex: /\b(?:10\.\d{1,3}|172\.(?:1[6-9]|2\d|3[01])|192\.168)\.\d{1,3}\.\d{1,3}\b/g,
      placeholder: '[REDACTED_INTERNAL_IP]',
    },
    {
      type: 'Email Address',
      regex: /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g,
      placeholder: '[REDACTED_EMAIL]',
    },
    {
      type: 'Bank Domain / Hostname',
      regex: /\b[a-z0-9-]+(?:\.[a-z0-9-]+)*\.(?:ausfb-lab\.in|au-payments-lab\.in|aulabs-uat\.in|aubank\.in)\b/gi,
      placeholder: '[BANK_ASSET_TOKEN]',
    },
  ];

  for (const rule of rules) {
    const matches = redacted.match(rule.regex);
    if (matches && matches.length > 0) {
      counts[rule.type] = {
        placeholder: rule.placeholder,
        count: matches.length,
      };
      redacted = redacted.replace(rule.regex, rule.placeholder);
    }
  }

  const redactions = Object.entries(counts).map(([type, info]) => ({
    type,
    placeholder: info.placeholder,
    count: info.count,
  }));

  const hasSecrets = redactions.some(
    (r) =>
      r.type === 'Card / PAN Number' || r.type === 'API Secret / Bearer Token',
  );

  return {
    original: input,
    redacted,
    redactions,
    routedTo: preferLocal || hasSecrets ? 'local_ollama' : 'cloud_gateway_masked',
    blockedLeakRisk: redactions.length > 0,
  };
}
