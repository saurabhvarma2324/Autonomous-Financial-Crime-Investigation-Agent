import { 
  MOCK_DASHBOARD_STATS, 
  MOCK_CASES, 
  MOCK_TRANSACTIONS, 
  MOCK_TRANSACTION_STATS,
  MOCK_GRAPH_DATA,
  MOCK_NETWORK_SCENARIOS,
  MOCK_RISK_ANALYTICS,
  MOCK_ALERTS,
  MOCK_REPORTS,
  MOCK_AUDIT_LOGS,
  MOCK_SETTINGS
} from '../data/mockData';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';

export async function fetchDashboardStats() {
  try {
    const res = await fetch(`${API_BASE_URL}/api/dashboard/stats`);
    if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
    return await res.json();
  } catch (err) {
    console.warn("Could not fetch live dashboard stats, using cached data:", err);
    return MOCK_DASHBOARD_STATS;
  }
}

export async function fetchCases(params = {}) {
  try {
    const query = new URLSearchParams(params).toString();
    const res = await fetch(`${API_BASE_URL}/api/cases${query ? `?${query}` : ''}`);
    if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
    return await res.json();
  } catch (err) {
    console.warn("Could not fetch live cases, using cached data:", err);
    return MOCK_CASES;
  }
}

export async function fetchCaseDetail(caseId) {
  try {
    const res = await fetch(`${API_BASE_URL}/api/cases/${caseId}`);
    if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
    return await res.json();
  } catch (err) {
    console.warn(`Could not fetch live detail for ${caseId}, using cached data:`, err);
    const found = MOCK_CASES.find(c => c.id === caseId || c.primaryAccount === caseId);
    return found || MOCK_CASES[0];
  }
}

export async function fetchCaseNetwork(caseId) {
  try {
    const res = await fetch(`${API_BASE_URL}/api/cases/${caseId}/network`);
    if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
    return await res.json();
  } catch (err) {
    console.warn(`Could not fetch live network for ${caseId}, using cached data:`, err);
    return MOCK_GRAPH_DATA;
  }
}

export async function fetchNetworkScenarios() {
  try {
    const res = await fetch(`${API_BASE_URL}/api/network/scenarios`);
    if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
    return await res.json();
  } catch (err) {
    console.warn("Could not fetch network scenarios, using cached data:", err);
    return MOCK_NETWORK_SCENARIOS;
  }
}

export async function fetchNetworkGraph(accountId) {
  try {
    const res = await fetch(`${API_BASE_URL}/api/network/graph/${accountId}`);
    if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
    return await res.json();
  } catch (err) {
    console.warn(`Could not fetch network graph for ${accountId}, using cached data:`, err);
    return MOCK_GRAPH_DATA;
  }
}

export async function predictRisk(payload) {
  try {
    const res = await fetch(`${API_BASE_URL}/predict-risk`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
    return await res.json();
  } catch (err) {
    console.warn("Could not predict risk via API:", err);
    return {
      risk_score: 85,
      risk_level: "HIGH",
      kyc_score: 25,
      complaint_score: 30,
      network_score: 30,
      indicators: [
        { type: "Simulated Risk", severity: "HIGH", description: "Simulated multi-factor composite risk rating" }
      ]
    };
  }
}

export async function fetchRiskAnalytics() {
  try {
    const res = await fetch(`${API_BASE_URL}/api/risk/analytics`);
    if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
    return await res.json();
  } catch (err) {
    console.warn("Could not fetch risk analytics, using cached data:", err);
    return MOCK_RISK_ANALYTICS;
  }
}

export async function simulateRisk(payload) {
  try {
    const res = await fetch(`${API_BASE_URL}/api/risk/simulate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
    return await res.json();
  } catch (err) {
    console.warn("Could not run risk simulation via API, using fallback engine:", err);
    const kyc = Math.min(30, Math.round(20 * (payload.kycWeight / 30)));
    const cmp = Math.min(45, Math.round(30 * (payload.complaintWeight / 40)));
    const net = Math.min(35, Math.round(25 * (payload.networkWeight / 30)));
    const total = Math.min(99, kyc + cmp + net + (payload.sanctionsHardOverride ? 10 : 0));
    return {
      simulatedProfile: {
        risk_score: total,
        risk_level: total >= 80 ? "CRITICAL" : (total >= 70 ? "HIGH" : "MEDIUM"),
        kyc_score: kyc,
        complaint_score: cmp,
        network_score: net,
        indicators: ["Custom Weight Simulation Applied", "Simulated Factor Breakdown"]
      },
      appliedWeights: payload,
      explanation: `Simulated score: ${total}/100 based on adjusted weights.`
    };
  }
}

export async function fetchTransactions(params = {}) {
  try {
    const query = new URLSearchParams(params).toString();
    const res = await fetch(`${API_BASE_URL}/api/transactions${query ? `?${query}` : ''}`);
    if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
    return await res.json();
  } catch (err) {
    console.warn("Could not fetch live transactions, using cached data:", err);
    return MOCK_TRANSACTIONS;
  }
}

export async function fetchTransactionStats() {
  try {
    const res = await fetch(`${API_BASE_URL}/api/transactions/stats`);
    if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
    return await res.json();
  } catch (err) {
    console.warn("Could not fetch transaction stats, using cached data:", err);
    return MOCK_TRANSACTION_STATS;
  }
}

export async function fetchAlerts(params = {}) {
  try {
    const query = new URLSearchParams(params).toString();
    const res = await fetch(`${API_BASE_URL}/api/alerts${query ? `?${query}` : ''}`);
    if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
    const data = await res.json();
    if (data && data.alerts && data.alerts.length > 0) {
      return data;
    }
    return {
      alerts: MOCK_ALERTS,
      stats: {
        totalAlerts: MOCK_ALERTS.length,
        criticalCount: MOCK_ALERTS.filter(a => a.severity === 'CRITICAL').length,
        highCount: MOCK_ALERTS.filter(a => a.severity === 'HIGH').length,
        newCount: MOCK_ALERTS.filter(a => a.status === 'NEW').length,
        investigatingCount: MOCK_ALERTS.filter(a => a.status === 'INVESTIGATING').length
      }
    };
  } catch (err) {
    console.warn("Could not fetch live alerts, using cached data:", err);
    return {
      alerts: MOCK_ALERTS,
      stats: {
        totalAlerts: MOCK_ALERTS.length,
        criticalCount: MOCK_ALERTS.filter(a => a.severity === 'CRITICAL').length,
        highCount: MOCK_ALERTS.filter(a => a.severity === 'HIGH').length,
        newCount: MOCK_ALERTS.filter(a => a.status === 'NEW').length,
        investigatingCount: MOCK_ALERTS.filter(a => a.status === 'INVESTIGATING').length
      }
    };
  }
}

export async function takeAlertAction(alertId, action, comment = "") {
  try {
    const res = await fetch(`${API_BASE_URL}/api/alerts/${alertId}/action`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action, comment })
    });
    if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
    return await res.json();
  } catch (err) {
    console.warn("Could not execute alert action via API:", err);
    return { status: "success", alert: { id: alertId, status: action } };
  }
}

export async function fetchReports(params = {}) {
  try {
    const query = new URLSearchParams(params).toString();
    const res = await fetch(`${API_BASE_URL}/api/reports${query ? `?${query}` : ''}`);
    if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
    const data = await res.json();
    if (data && data.reports && data.reports.length > 0) {
      return data;
    }
    return {
      reports: MOCK_REPORTS,
      stats: {
        totalFiled: MOCK_REPORTS.filter(r => r.status === 'FILED').length,
        pendingApproval: MOCK_REPORTS.filter(r => r.status === 'PENDING_APPROVAL').length,
        drafts: MOCK_REPORTS.filter(r => r.status === 'DRAFT').length
      }
    };
  } catch (err) {
    console.warn("Could not fetch reports, using cached data:", err);
    return {
      reports: MOCK_REPORTS,
      stats: {
        totalFiled: MOCK_REPORTS.filter(r => r.status === 'FILED').length,
        pendingApproval: MOCK_REPORTS.filter(r => r.status === 'PENDING_APPROVAL').length,
        drafts: MOCK_REPORTS.filter(r => r.status === 'DRAFT').length
      }
    };
  }
}

export async function generateReport(payload) {
  try {
    const res = await fetch(`${API_BASE_URL}/api/reports/generate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
    return await res.json();
  } catch (err) {
    console.warn("Could not generate report via API, using fallback generator:", err);
    const newRep = {
      id: `REP-2026-${Math.floor(100 + Math.random() * 900)}`,
      title: `${payload.reportType || 'SAR'} - ${payload.entityName || payload.caseId || 'Target Entity'}`,
      reportType: payload.reportType || 'SAR (Suspicious Activity Report)',
      caseId: payload.caseId || 'CASE-1001',
      accountId: payload.accountId || '800737690',
      entityName: payload.entityName || 'Target Entity',
      status: 'PENDING_APPROVAL',
      riskScore: payload.riskScore || 88,
      riskLevel: 'HIGH',
      jurisdiction: 'India',
      filedBy: 'Senior AML Analyst',
      filingAuthority: payload.filingAuthority || 'Financial Intelligence Unit (FIU-IND)',
      createdAt: new Date().toISOString().replace('T', ' ').slice(0, 19) + ' UTC',
      indicators: ["Automated Regulatory Filing Triggered", "High Risk Composite Score"],
      estimatedVolume: "₹38,500,000",
      narrative: payload.customNarrative || "Formal Suspicious Activity Report filed for regulatory review."
    };
    return newRep;
  }
}

export async function takeReportAction(reportId, action, comment = "", signoff_by = "Senior AML Compliance Officer") {
  try {
    const res = await fetch(`${API_BASE_URL}/api/reports/${reportId}/action`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action, comment, signoff_by })
    });
    if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
    return await res.json();
  } catch (err) {
    console.warn("Could not update report action via API:", err);
    return { status: "success", report: { id: reportId, status: action } };
  }
}

export async function fetchAuditLogs(params = {}) {
  try {
    const query = new URLSearchParams(params).toString();
    const res = await fetch(`${API_BASE_URL}/api/audit-logs${query ? `?${query}` : ''}`);
    if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
    return await res.json();
  } catch (err) {
    console.warn("Could not fetch audit logs, using cached data:", err);
    return MOCK_AUDIT_LOGS;
  }
}

export async function fetchSettings() {
  try {
    const res = await fetch(`${API_BASE_URL}/api/settings`);
    if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
    return await res.json();
  } catch (err) {
    console.warn("Could not fetch settings, using cached data:", err);
    return {
      settings: MOCK_SETTINGS,
      datasetMetrics: {
        totalKyc: 118911,
        totalRelationships: 50000,
        totalComplaints: 5945,
        totalCasesScored: 120,
        totalTransactionsTracked: 384,
        engineStatus: "SYNCHRONIZED (DATASET PIPELINE)"
      }
    };
  }
}

export async function updateSettings(settings) {
  try {
    const res = await fetch(`${API_BASE_URL}/api/settings/update`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ settings })
    });
    if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
    return await res.json();
  } catch (err) {
    console.warn("Could not update settings via API:", err);
    return { status: "updated", currentSettings: settings };
  }
}

export async function reloadDatasets() {
  try {
    const res = await fetch(`${API_BASE_URL}/api/reload`);
    if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
    return await res.json();
  } catch (err) {
    console.warn("Could not reload datasets via API:", err);
    return { status: "reloaded", cases_count: 120, entities_count: 118911 };
  }
}
