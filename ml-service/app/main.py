import os
from collections import defaultdict
from datetime import datetime
from typing import Dict, Any, Optional, List
from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from .data_engine import data_engine

app = FastAPI(
    title="ArthaDrishti AI - Dynamic AML Intelligence Service",
    description="Multi-factor Risk Engine, NetworkX Graph Intelligence, Real-Time Surveillance Alerts, and Regulatory Reporting.",
    version="2.2.0"
)

# Enable CORS for React frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class RiskPredictionRequest(BaseModel):
    account_id: Optional[str] = None
    amount: Optional[float] = None
    sender: Optional[str] = None
    receiver: Optional[str] = None
    transaction_type: Optional[str] = "TRANSFER"
    raw_data: Optional[Dict[str, Any]] = None

class RiskSimulationRequest(BaseModel):
    kycWeight: Optional[int] = 30
    complaintWeight: Optional[int] = 40
    networkWeight: Optional[int] = 30
    pepMultiplier: Optional[float] = 1.5
    sanctionsHardOverride: Optional[bool] = True
    highRiskCutoff: Optional[int] = 75
    entitySample: Optional[Dict[str, Any]] = None

class AlertActionRequest(BaseModel):
    action: str  # 'ACKNOWLEDGE', 'ESCALATE', 'FALSE_POSITIVE', 'RESOLVE'
    investigator: Optional[str] = "Senior AML Analyst"
    comment: Optional[str] = ""

class ReportGenerateRequest(BaseModel):
    caseId: Optional[str] = None
    accountId: Optional[str] = None
    entityName: Optional[str] = None
    riskScore: Optional[int] = None
    reportType: Optional[str] = "SAR (Suspicious Activity Report)"
    filingAuthority: Optional[str] = "Financial Intelligence Unit (FIU-IND)"
    customNarrative: Optional[str] = ""

class ReportActionRequest(BaseModel):
    action: str  # 'FILED', 'PENDING_APPROVAL', 'DRAFT', 'REJECTED'
    signoff_by: Optional[str] = "Senior AML Compliance Officer"
    comment: Optional[str] = ""

class SettingsUpdateRequest(BaseModel):
    settings: Dict[str, Any]

@app.get("/health")
def health_check():
    return {
        "status": "ok",
        "service": "ArthaDrishti ML Service",
        "entities_indexed": len(data_engine.kyc_map),
        "graph_nodes": data_engine.graph.number_of_nodes(),
        "graph_edges": data_engine.graph.number_of_edges(),
        "cases_available": len(data_engine.cases_list),
        "alerts_active": len(data_engine.alerts_list),
        "reports_available": len(data_engine.reports_list),
        "audit_logs_count": len(data_engine.audit_logs_list)
    }

@app.get("/api/reload")
def reload_data_engine():
    data_engine.load_data()
    data_engine.account_risk_cache.clear()
    data_engine.compute_all_risks_and_cases()
    data_engine.compute_transactions()
    data_engine.compute_alerts()
    data_engine.compute_initial_reports()
    data_engine.compute_initial_audit_logs()
    data_engine.log_audit_event("DATASET_RELOADED", "GLOBAL", "Full dataset re-ingestion and graph re-scoring executed.")
    return {
        "status": "reloaded",
        "cases_count": len(data_engine.cases_list),
        "entities_count": len(data_engine.kyc_map),
        "relationships_count": data_engine.graph.number_of_edges(),
        "alerts_count": len(data_engine.alerts_list),
        "reports_count": len(data_engine.reports_list)
    }

@app.get("/api/dashboard/stats")
def get_dashboard_stats():
    """Return live dashboard KPIs, risk distribution, and complaints timeline computed from datasets."""
    return data_engine.dashboard_stats

@app.get("/api/cases")
def get_cases(
    limit: int = Query(default=100, ge=1, le=1000),
    status: Optional[str] = None,
    risk_level: Optional[str] = None,
    search: Optional[str] = None
):
    """Return dynamically computed cases ranked by risk score."""
    if not data_engine.cases_list:
        data_engine.compute_all_risks_and_cases()

    cases = data_engine.cases_list

    if status and status.upper() != "ALL":
        cases = [c for c in cases if c["status"].lower() == status.lower()]
    if risk_level and risk_level.upper() != "ALL":
        cases = [c for c in cases if c["riskLevel"].upper() == risk_level.upper()]
    if search:
        s = search.lower()
        cases = [
            c for c in cases
            if s in c["id"].lower() or s in c["primaryAccount"].lower() or s in c["entityName"].lower()
        ]

    return cases[:limit]

@app.get("/api/cases/{case_id}")
def get_case_detail(case_id: str):
    """Return detailed case profile including KYC, complaints, indicators, and AI analysis."""
    if case_id in data_engine.cases_by_id:
        case_obj = data_engine.cases_by_id[case_id]
        account_id = case_obj["primaryAccount"]
        risk_profile = data_engine.calculate_account_risk(account_id)
        
        return {
            **case_obj,
            "kycProfile": risk_profile["kyc_profile"],
            "complaints": risk_profile["complaints"],
            "networkDetails": {
                "degree": risk_profile["degree"],
                "connectedAccountsCount": risk_profile["connected_count"]
            }
        }

    # If case_id is an account_id
    if case_id in data_engine.kyc_map or case_id in data_engine.complaints_map:
        risk_profile = data_engine.calculate_account_risk(case_id)
        ai_summary = data_engine.generate_ai_case_summary(risk_profile)
        return {
            "id": f"CASE-ACC-{case_id}",
            "primaryAccount": case_id,
            "entityName": risk_profile["kyc_profile"].get("full_name", f"Entity {case_id}"),
            "country": risk_profile["kyc_profile"].get("country", "Global"),
            "occupation": risk_profile["kyc_profile"].get("occupation", "Commercial Account"),
            "riskScore": risk_profile["risk_score"],
            "riskLevel": risk_profile["risk_level"],
            "kycScore": risk_profile["kyc_score"],
            "complaintScore": risk_profile["complaint_score"],
            "networkScore": risk_profile["network_score"],
            "status": "Under Investigation",
            "indicators": risk_profile["indicators"],
            "complaintsCount": len(risk_profile["complaints"]),
            "connectedAccountsCount": risk_profile["connected_count"],
            "assignedInvestigator": "Senior AML Analyst",
            "createdAt": "2026-08-19T10:30:00Z",
            "aiSummary": ai_summary,
            "kycProfile": risk_profile["kyc_profile"],
            "complaints": risk_profile["complaints"]
        }

    raise HTTPException(status_code=404, detail=f"Case or Account '{case_id}' not found.")

@app.get("/api/cases/{case_id}/network")
def get_case_network(case_id: str):
    """Return dynamic ego-subgraph for ReactFlow network visualization."""
    account_id = case_id
    if case_id in data_engine.cases_by_id:
        account_id = data_engine.cases_by_id[case_id]["primaryAccount"]

    return data_engine.get_subgraph_data(account_id)

@app.get("/api/network/scenarios")
def get_network_scenarios():
    """Return pre-identified graph investigation patterns."""
    return data_engine.get_network_scenarios()

@app.get("/api/network/graph/{account_id}")
def get_network_graph(account_id: str):
    """Fetch network topology graph centered around specific entity."""
    return data_engine.get_subgraph_data(account_id)

@app.get("/api/transactions")
def get_transactions(
    limit: int = Query(default=100, ge=1, le=1000),
    risk_level: Optional[str] = None,
    txn_type: Optional[str] = None,
    account_id: Optional[str] = None,
    search: Optional[str] = None
):
    """Return dynamic transaction stream generated from relationship graph."""
    if not data_engine.transactions_list:
        data_engine.compute_transactions()

    txns = data_engine.transactions_list

    if risk_level and risk_level.upper() != "ALL":
        txns = [t for t in txns if t["riskLevel"].upper() == risk_level.upper()]
    if txn_type and txn_type.upper() != "ALL":
        txns = [t for t in txns if t["type"].upper() == txn_type.upper()]
    if account_id:
        txns = [t for t in txns if t["sender"] == account_id or t["receiver"] == account_id]
    if search:
        s = search.lower()
        txns = [
            t for t in txns
            if s in t["id"].lower()
            or s in t["sender"].lower()
            or s in t["receiver"].lower()
            or s in t["senderName"].lower()
            or s in t["receiverName"].lower()
            or s in t.get("flag", "").lower()
        ]

    return txns[:limit]

@app.get("/api/transactions/stats")
def get_transaction_stats():
    """Return aggregate statistics for transaction monitoring."""
    if not data_engine.transactions_list:
        data_engine.compute_transactions()

    txns = data_engine.transactions_list
    total_volume = sum(t["amount"] for t in txns)
    critical_txns = sum(1 for t in txns if t["riskLevel"] == "CRITICAL")
    high_txns = sum(1 for t in txns if t["riskLevel"] == "HIGH")
    cross_border_count = sum(1 for t in txns if t["type"] == "CROSS_BORDER")

    return {
        "totalTransactionsCount": len(txns),
        "totalVolumeFormatted": f"₹{total_volume:,.2f}",
        "flaggedHighRiskCount": critical_txns + high_txns,
        "crossBorderCount": cross_border_count,
        "averageAmount": f"₹{total_volume / max(1, len(txns)):,.2f}"
    }

# ================= RISK ANALYTICS ENDPOINTS =================
@app.get("/api/risk/analytics")
def get_risk_analytics():
    """Aggregate risk distribution, breakdown by jurisdiction and occupation."""
    jurisdictions = defaultdict(lambda: {"total": 0, "highRisk": 0, "avgScore": 0, "scores": []})
    occupations = defaultdict(lambda: {"total": 0, "highRisk": 0, "scores": []})

    for c in data_engine.cases_list[:200]:
        jur = c.get("country", "India")
        occ = c.get("occupation", "Trading")
        score = c.get("riskScore", 50)
        
        jurisdictions[jur]["total"] += 1
        jurisdictions[jur]["scores"].append(score)
        if c["riskLevel"] in ["CRITICAL", "HIGH"]:
            jurisdictions[jur]["highRisk"] += 1

        occupations[occ]["total"] += 1
        occupations[occ]["scores"].append(score)
        if c["riskLevel"] in ["CRITICAL", "HIGH"]:
            occupations[occ]["highRisk"] += 1

    jur_list = [
        {
            "jurisdiction": k,
            "entityCount": v["total"],
            "highRiskRatio": f"{(v['highRisk'] / max(1, v['total']) * 100):.1f}%",
            "avgRiskScore": round(sum(v["scores"]) / max(1, len(v["scores"])))
        }
        for k, v in sorted(jurisdictions.items(), key=lambda x: len(x[1]["scores"]), reverse=True)[:8]
    ]

    occ_list = [
        {
            "occupation": k,
            "entityCount": v["total"],
            "avgRiskScore": round(sum(v["scores"]) / max(1, len(v["scores"])))
        }
        for k, v in sorted(occupations.items(), key=lambda x: len(x[1]["scores"]), reverse=True)[:8]
    ]

    return {
        "jurisdictionBreakdown": jur_list,
        "occupationBreakdown": occ_list,
        "currentWeights": data_engine.settings,
        "highRiskEntities": data_engine.cases_list[:10]
    }

@app.post("/api/risk/simulate")
def simulate_risk(req: RiskSimulationRequest):
    """Simulate risk score across dataset or for a target sample with customized weights."""
    weights = {
        "kycWeight": req.kycWeight,
        "complaintWeight": req.complaintWeight,
        "networkWeight": req.networkWeight,
        "pepMultiplier": req.pepMultiplier,
        "sanctionsHardOverride": req.sanctionsHardOverride,
        "highRiskCutoff": req.highRiskCutoff
    }
    
    if req.entitySample and req.entitySample.get("account_id"):
        target_id = req.entitySample["account_id"]
    else:
        target_id = data_engine.cases_list[0]["primaryAccount"] if data_engine.cases_list else "800737690"

    sim_res = data_engine.calculate_account_risk(target_id, custom_weights=weights)
    
    return {
        "simulatedProfile": sim_res,
        "appliedWeights": weights,
        "explanation": f"Simulated under KYC {weights['kycWeight']}%, Complaints {weights['complaintWeight']}%, Network {weights['networkWeight']}%."
    }

@app.post("/predict-risk")
def predict_risk(req: RiskPredictionRequest):
    """Dynamic risk calculation for any account or transaction input."""
    target_acc = req.account_id or req.sender or (req.raw_data.get("account_id") if req.raw_data else None)
    
    if target_acc:
        risk_data = data_engine.calculate_account_risk(target_acc)
        return {
            "account_id": target_acc,
            "risk_score": risk_data["risk_score"],
            "risk_level": risk_data["risk_level"],
            "kyc_score": risk_data["kyc_score"],
            "complaint_score": risk_data["complaint_score"],
            "network_score": risk_data["network_score"],
            "indicators": [
                {"type": "Risk Factor", "severity": risk_data["risk_level"], "description": ind}
                for ind in risk_data["indicators"]
            ]
        }

    amount = req.amount or 50000.0
    calc_score = min(95, int(40 + (amount / 20000.0)))
    calc_level = "CRITICAL" if calc_score >= 80 else ("HIGH" if calc_score >= 65 else "MEDIUM")
    
    return {
        "risk_score": calc_score,
        "risk_level": calc_level,
        "indicators": [
            {"type": "Amount Anomaly", "severity": calc_level, "value": f"₹{amount:,.2f}", "description": "Transaction volume deviates from standard baseline profile."}
        ]
    }

# ================= ALERTS ENDPOINTS =================
@app.get("/api/alerts")
def get_alerts(
    severity: Optional[str] = None,
    category: Optional[str] = None,
    status: Optional[str] = None
):
    """Return live AML surveillance alerts."""
    if not data_engine.alerts_list:
        data_engine.compute_alerts()

    alerts = data_engine.alerts_list
    if severity and severity.upper() != "ALL":
        alerts = [a for a in alerts if a["severity"].upper() == severity.upper()]
    if category and category.upper() != "ALL":
        alerts = [a for a in alerts if a["category"].lower() == category.lower()]
    if status and status.upper() != "ALL":
        alerts = [a for a in alerts if a["status"].upper() == status.upper()]

    stats = {
        "totalAlerts": len(data_engine.alerts_list),
        "criticalCount": sum(1 for a in data_engine.alerts_list if a["severity"] == "CRITICAL"),
        "highCount": sum(1 for a in data_engine.alerts_list if a["severity"] == "HIGH"),
        "newCount": sum(1 for a in data_engine.alerts_list if a["status"] == "NEW"),
        "investigatingCount": sum(1 for a in data_engine.alerts_list if a["status"] in ["INVESTIGATING", "ESCALATED"])
    }

    return {"alerts": alerts, "stats": stats}

@app.post("/api/alerts/{alert_id}/action")
def take_alert_action(alert_id: str, req: AlertActionRequest):
    """Acknowledge, escalate, resolve, or mark false positive on an alert."""
    for alert in data_engine.alerts_list:
        if alert["id"] == alert_id:
            alert["status"] = req.action.upper()
            data_engine.log_audit_event(
                f"ALERT_{req.action.upper()}",
                alert_id,
                f"Alert status transitioned to {req.action.upper()}. Comment: {req.comment or 'None'}",
                req.investigator or "Senior AML Analyst"
            )
            return {"status": "success", "alert": alert}

    raise HTTPException(status_code=404, detail=f"Alert '{alert_id}' not found.")

# ================= REPORTS / SAR ENDPOINTS =================
@app.get("/api/reports")
def get_reports(status: Optional[str] = None):
    """Fetch generated SAR and STR regulatory reports."""
    if not data_engine.reports_list:
        data_engine.compute_initial_reports()

    reports = data_engine.reports_list
    if status and status.upper() != "ALL":
        reports = [r for r in reports if r["status"].upper() == status.upper()]
    
    return {
        "reports": reports,
        "stats": {
            "totalFiled": sum(1 for r in data_engine.reports_list if r["status"] == "FILED"),
            "pendingApproval": sum(1 for r in data_engine.reports_list if r["status"] == "PENDING_APPROVAL"),
            "drafts": sum(1 for r in data_engine.reports_list if r["status"] == "DRAFT")
        }
    }

@app.post("/api/reports/generate")
def generate_report(req: ReportGenerateRequest):
    """Generate a new formal SAR / STR report from a Case or Account ID."""
    target_id = req.caseId or req.accountId or "CASE-1042"
    case_obj = data_engine.cases_by_id.get(target_id)
    
    if not case_obj:
        risk_data = data_engine.calculate_account_risk(target_id)
        case_obj = {
            "id": f"CASE-{target_id}",
            "primaryAccount": target_id,
            "entityName": req.entityName or risk_data["kyc_profile"].get("full_name", f"Entity {target_id}"),
            "country": risk_data["kyc_profile"].get("country", "India"),
            "riskScore": req.riskScore if req.riskScore is not None else risk_data["risk_score"],
            "riskLevel": risk_data["risk_level"],
            "indicators": risk_data["indicators"],
            "assignedInvestigator": "Senior AML Analyst",
            "aiSummary": data_engine.generate_ai_case_summary(risk_data)
        }

    entity_name = req.entityName or case_obj.get("entityName", f"Entity {target_id}")
    risk_score = req.riskScore if req.riskScore is not None else case_obj.get("riskScore", 85)
    risk_level = case_obj.get("riskLevel", "HIGH")
    jurisdiction = case_obj.get("country", "India")
    indicators = case_obj.get("indicators", [])

    report_id = f"REP-2026-{200 + len(data_engine.reports_list) + 1}"
    new_report = {
        "id": report_id,
        "title": f"{req.reportType} - {entity_name}",
        "reportType": req.reportType,
        "caseId": case_obj.get("id", req.caseId or f"CASE-{target_id}"),
        "accountId": case_obj.get("primaryAccount", req.accountId or target_id),
        "entityName": entity_name,
        "status": "PENDING_APPROVAL",
        "riskScore": risk_score,
        "riskLevel": risk_level,
        "jurisdiction": jurisdiction,
        "filedBy": "Senior AML Analyst",
        "filingAuthority": req.filingAuthority or "Financial Intelligence Unit (FIU-IND)",
        "createdAt": datetime.utcnow().strftime("%Y-%m-%d %H:%M:%S UTC"),
        "indicators": indicators,
        "estimatedVolume": f"₹{(risk_score * 620000):,}",
        "narrative": req.customNarrative if req.customNarrative else case_obj.get("aiSummary", "Formal Suspicious Activity Report filed for regulatory review.")
    }

    data_engine.reports_list.insert(0, new_report)
    data_engine.log_audit_event("SAR_FILED", report_id, f"Generated and queued {req.reportType} for {entity_name}.")
    return new_report

@app.post("/api/reports/{report_id}/action")
def take_report_action(report_id: str, req: ReportActionRequest):
    """Approve, file, or update the regulatory status of a report."""
    for report in data_engine.reports_list:
        if report["id"] == report_id:
            report["status"] = req.action.upper()
            if req.action.upper() == "FILED":
                report["filedDate"] = datetime.utcnow().strftime("%Y-%m-%d %H:%M:%S UTC")
                report["filedBy"] = req.signoff_by or report.get("filedBy", "Senior AML Compliance Officer")

            data_engine.log_audit_event(
                f"REPORT_{req.action.upper()}",
                report_id,
                f"Report {report_id} regulatory status transitioned to {req.action.upper()}. Comment: {req.comment or 'Approved and submitted to FIU repository.'}",
                req.signoff_by or "Senior AML Compliance Officer"
            )
            return {"status": "success", "report": report}

    raise HTTPException(status_code=404, detail=f"Report '{report_id}' not found.")

# ================= AUDIT LOGS ENDPOINTS =================
@app.get("/api/audit-logs")
def get_audit_logs(limit: int = Query(default=100, ge=1, le=500), action: Optional[str] = None):
    """Retrieve immutable chronological audit trail."""
    logs = data_engine.audit_logs_list
    if action and action.upper() != "ALL":
        logs = [l for l in logs if action.lower() in l["action"].lower()]
    return logs[:limit]

# ================= SETTINGS ENDPOINTS =================
@app.get("/api/settings")
def get_settings():
    """Retrieve system configuration, weights, and dataset metrics."""
    return {
        "settings": data_engine.settings,
        "datasetMetrics": {
            "totalKyc": data_engine.total_kyc_count,
            "totalRelationships": data_engine.total_rels_count,
            "totalComplaints": data_engine.total_complaints_count,
            "totalCasesScored": len(data_engine.cases_list),
            "totalTransactionsTracked": len(data_engine.transactions_list),
            "engineStatus": "ONLINE - SYNCHRONIZED"
        }
    }

@app.post("/api/settings/update")
def update_settings(req: SettingsUpdateRequest):
    """Update risk weights and system thresholds dynamically."""
    data_engine.settings.update(req.settings)
    data_engine.account_risk_cache.clear()
    data_engine.compute_all_risks_and_cases()
    data_engine.log_audit_event("SETTINGS_UPDATED", "CONFIG-01", f"Updated weights: {req.settings}")
    return {"status": "updated", "currentSettings": data_engine.settings}
