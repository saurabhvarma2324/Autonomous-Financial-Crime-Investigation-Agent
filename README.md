# ArthaDrishti AI - Intelligent AML & Financial Crime Investigation Platform

ArthaDrishti AI is a next-generation, AI-driven Anti-Money Laundering (AML) and financial crime investigation platform designed for Financial Intelligence Units (FIUs), banks, and compliance investigators. It transforms massive relational transaction datasets into actionable risk intelligence, network topology visualizers, real-time surveillance alert streams, and automated regulatory SAR/STR filings.

---

## Key System Modules & Pages

1. **Investigation Dashboard (`/`)**
   - Live KPI overview (118k Entities, 50k Relationships, 5.9k Complaints, High-Risk counts).
   - Anomaly velocity timeline chart and entity risk distribution breakdown.
   - Priority High-Risk cases ranking table.

2. **Case Management (`/cases`)**
   - Filterable & searchable investigation dossiers.
   - Multi-tier filtering by Risk Level, Investigation Status, and assigned investigator.
   - One-click CSV dossier export.

3. **Case Deep-Dive Investigation (`/cases/:caseId`)**
   - Multi-factor risk scorecard (KYC score, Complaints score, Network topology score).
   - Explainable AI narrative report generated from entity telemetry.
   - Interactive ReactFlow ego-subgraph visualization.
   - Direct SAR report generation and escalation triggers.

4. **Transaction Surveillance Ledger (`/transactions`)**
   - Real-time ledger analysis with channel classification (`CROSS_BORDER`, `RTGS`, `NEFT`, `IMPS`).
   - Flagged anomaly badges (Structuring, Rapid Layering, High Ownership concentration).
   - Detailed ledger inspector modal.

5. **NetworkX Graph Intelligence Studio (`/network`)**
   - Interactive graph visualizer powered by ReactFlow.
   - Pre-configured investigation scenario presets:
     - *Fan-Out Layering Smurfing Ring*
     - *Circular Pass-Through Wash Loop*
     - *High-Centrality Shell Company Cluster*
     - *Bipartite Mule Remittance Network*
   - Node forensics inspector drawer with instant case and transaction pivots.

6. **Multi-Factor Risk Scoring Sandbox (`/risk`)**
   - Interactive weight calibration sliders (KYC %, Complaint %, Network Topology %, PEP Multiplier).
   - Instant "What-If" recalculation with AI explainability.
   - Jurisdictional risk exposure & sector vulnerability matrices.

7. **Regulatory Reporting & SAR Filing Studio (`/reports`)**
   - Automated Suspicious Activity Report (SAR) & Suspicious Transaction Report (STR) generator.
   - Formal regulatory dossier viewer modal with FIU-IND / FinCEN templates.
   - Printable dossier view and JSON/CSV compliance exports.

8. **Real-Time Surveillance Alerts (`/alerts`)**
   - Continuous heuristic & ML anomaly detection stream.
   - One-click triage actions: Acknowledge, Resolve, Escalate to Case, Inspect Graph.
   - Multi-parameter filtering by severity and rule category.

9. **Forensic Audit Trail (`/audit`)**
   - Immutable, SHA-256 cryptographically sealed action ledger.
   - Tracks all SAR dispatches, risk recalibrations, and investigator interventions.
   - Full event inspector modal and auditor export.

10. **System Settings & Policy Engine (`/settings`)**
    - AML scoring weight persistence.
    - Structuring limits and threshold configurations.
    - Dataset Management Console with real-time record counters (118k KYC, 50k Edges, 5.9k Disputes) and one-click "Re-ingest & Re-score" trigger.

---

## Tech Stack

- **Frontend**: React 19, Vite, Tailwind CSS v4, `@xyflow/react` (React Flow), Recharts, Lucide Icons, React Router v7.
- **Data & ML Service**: Python 3.11, FastAPI, Pandas, NetworkX, Scikit-Learn, Pydantic, Uvicorn.
- **Datasets**: Ingests real local datasets from `data/` (`kyc.csv`, `account_relationships.csv`, `complaints.csv`, `kyc_demo.csv`, `complaints_demo.csv`).

---

## Running Locally

### 1. Start the Python ML & Data Engine
```bash
cd ml-service
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

### 2. Start the Frontend Application
```bash
cd frontend
npm install
npm run dev
```
Open your browser at `http://localhost:5173`.
The frontend connects automatically to the FastAPI backend at `http://localhost:8000` with graceful fallback resilience.
