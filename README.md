# TRINETRA (त्रिनेत्र) — Prototype Submission

> **See every exposure. Predict every breach. Heal with one click.**  
> AI-Powered External Attack Surface, Vulnerability & Third-Party Supply Chain Intelligence Platform for **AU Lab Bank** (Authorised Fictional Target).

## Quick Start

```bash
npm install
npm run dev
```

- **Web Console**: http://localhost:5173
- **API Server**: http://localhost:3001
- **Production Build & Single-Port Server**:
  ```bash
  npm run build
  npm start
  ```
- **Run Lab Bank Ground-Truth Evaluation CLI**:
  ```bash
  npm run eval
  ```

## What Is Implemented

1. **Drishti (Task 1 — External Asset Discovery & Attribution)**:
   - Maps 80 hosts across 3 lab domains (`10` shadow, `5` orphaned, `3` look-alike impostors).
   - Logistic ML-calibrated ownership attribution with per-signal confidence bars (TLS cert, analytics ID, favicon hash, DNS provider, text similarity, naming convention).
   - Live passive discovery lookup via public DNS-over-HTTPS & crt.sh Certificate Transparency logs (`0` intrusive packets).
2. **API Atlas & Environment Classifier (Task 2)**:
   - Classifies assets across all 6 environments (`Production`, `UAT`, `QA`, `Development`, `Testing`, `Sandbox`) and flags non-production sites holding realistic PII.
   - Maps 14 REST, SOAP, and GraphQL APIs with versions, auth mechanisms, documentation status, and zombie/undocumented flags (OWASP API9:2023).
3. **StackPrint & CVE Truth Engine (Task 3)**:
   - Fingerprints servers, frameworks, CMS, languages, and JS libraries to CPE 2.3.
   - 5-stage CVE Truth Funnel (All known → Right version → Backport/WAF filter → AI applicability → Safe proof test) with strict **Evidence Floors** (AI alone can never confirm or close a finding).
4. **Supply Web & Script Watch (Task 4)**:
   - Maps 25 third- and fourth-party vendors across all 8 categories (Cloud, CDN, Payments, CRM, HR, Analytics, External APIs, Open-source) and traces 3 supply-chain attack paths.
   - Interactive **Script Watch** synthetic Luhn test-card probe catching checkout script exfiltration (`PCI DSS 4.0.1 · 6.4.3 & 11.6.1`).
5. **Risk Compass & Jagrit Continuous Monitoring (Task 5)**:
   - Ranks findings via the 6-factor score (`Severity × Exploitability × Exposure × Asset Criticality × Business Importance × Confidence`), SSVC action (`Act` / `Attend` / `Track`), and simulated ₹ loss range.
   - Jagrit anomaly-scored overnight change feed.
6. **The Eye Dashboard & Attack-Surface Graph (Task 6)**:
   - Concentric trust-ring graph (`Crown Jewels → Own Assets → Suppliers → Fourth Parties & Impostors`) with 30-day timeline slider, finding inspector, and `Ask Trinetra` (`Ctrl+K`) read-only NL-to-graph query bar.
7. **Chakravyuh (Beyond the Brief #1)**:
   - Live 10,000-trial Monte Carlo contagion simulator + Attacker–Defender Game Solver computing a 3-layer defense plan (`PERIMETER`, `SUPPLIER`, `CROWN_JEWEL`) that outperforms "fix highest scores first" under the same budget.
8. **Sanjeevani (Beyond the Brief #2)**:
   - Tested reversible recipe catalogue with Before/After diff preview, Maker-Checker dual approval, Jagrit verification re-scan, and automatic rollback if a post-apply health check fails.
9. **Evaluation Harness & AI Governance**:
   - Automated benchmark evaluating precision/recall/accuracy against the 80-host Lab Bank ground truth.
   - **Kavach Egress Shield** live PII/secret masking, Scope Enforcement Gate, and **SHA-256 hash-chained tamper-evident Audit Ledger**.
