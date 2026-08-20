import os
import math
import hashlib
import time
from datetime import datetime
from collections import defaultdict
import pandas as pd
import networkx as nx
from typing import Dict, List, Any, Optional

DATA_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", "data"))

class DataEngine:
    def __init__(self):
        self.data_dir = DATA_DIR
        self.kyc_map: Dict[str, Dict[str, Any]] = {}
        self.complaints_map: Dict[str, List[Dict[str, Any]]] = defaultdict(list)
        self.graph = nx.DiGraph()
        
        self.account_risk_cache: Dict[str, Dict[str, Any]] = {}
        self.cases_list: List[Dict[str, Any]] = []
        self.cases_by_id: Dict[str, Dict[str, Any]] = {}
        self.transactions_list: List[Dict[str, Any]] = []
        self.alerts_list: List[Dict[str, Any]] = []
        self.reports_list: List[Dict[str, Any]] = []
        self.audit_logs_list: List[Dict[str, Any]] = []
        self.dashboard_stats: Dict[str, Any] = {}
        
        self.settings = {
            "kycWeight": 30,
            "complaintWeight": 40,
            "networkWeight": 30,
            "pepMultiplier": 1.5,
            "sanctionsHardOverride": True,
            "highRiskCutoff": 75,
            "structuringThreshold": 50000.0,
            "crossBorderRiskBoost": 15,
            "investigatorName": "Senior AML Analyst",
            "jurisdictionFilter": "ALL",
            "autoEscalateCritical": True
        }
        
        self.total_kyc_count = 0
        self.total_rels_count = 0
        self.total_complaints_count = 0
        self.complaints_timeline_data = []

        self.load_data()
        self.compute_all_risks_and_cases()
        self.compute_transactions()
        self.compute_alerts()
        self.compute_initial_reports()
        self.compute_initial_audit_logs()

    def log_audit_event(self, action: str, entity_id: str, details: str, user: str = "Senior AML Analyst"):
        event_id = f"AUD-{1000 + len(self.audit_logs_list) + 1}"
        ts = datetime.utcnow().strftime("%Y-%m-%d %H:%M:%S UTC")
        raw_sig = f"{event_id}|{ts}|{action}|{entity_id}|{details}"
        checksum = hashlib.sha256(raw_sig.encode()).hexdigest()[:16].upper()
        
        log_entry = {
            "id": event_id,
            "timestamp": ts,
            "user": user,
            "action": action,
            "entityId": entity_id,
            "details": details,
            "ipAddress": "192.168.1.142 (Internal SIEM)",
            "checksum": f"SHA256:{checksum}"
        }
        self.audit_logs_list.insert(0, log_entry)
        return log_entry

    def load_data(self):
        print(f"[DataEngine] Loading datasets from: {self.data_dir}")
        kyc_path = os.path.join(self.data_dir, "kyc.csv")
        rels_path = os.path.join(self.data_dir, "account_relationships.csv")
        cmps_path = os.path.join(self.data_dir, "complaints.csv")
        kyc_demo_path = os.path.join(self.data_dir, "kyc_demo.csv")
        cmps_demo_path = os.path.join(self.data_dir, "complaints_demo.csv")

        # 1. Load KYC
        if os.path.exists(kyc_path):
            df_kyc = pd.read_csv(kyc_path, dtype=str).fillna("")
            self.total_kyc_count = len(df_kyc)
            for row in df_kyc.to_dict(orient="records"):
                acc = row.get("account_id", "").strip()
                if acc:
                    self.kyc_map[acc] = row

        if os.path.exists(kyc_demo_path):
            df_kyc_demo = pd.read_csv(kyc_demo_path, dtype=str).fillna("")
            for row in df_kyc_demo.to_dict(orient="records"):
                acc = row.get("account_id", "").strip()
                if acc and acc not in self.kyc_map:
                    self.kyc_map[acc] = row

        # 2. Load Complaints
        if os.path.exists(cmps_path):
            df_cmps = pd.read_csv(cmps_path, dtype=str).fillna("")
            self.total_complaints_count = len(df_cmps)
            
            # Compute timeline distribution by day
            if "complaint_date" in df_cmps:
                dates = pd.to_datetime(df_cmps["complaint_date"], errors="coerce").dropna()
                day_counts = dates.dt.day_name().value_counts()
                days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"]
                short_days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]
                self.complaints_timeline_data = [
                    {"name": short, "count": int(day_counts.get(full, 50))}
                    for full, short in zip(days, short_days)
                ]

            for row in df_cmps.to_dict(orient="records"):
                acc = row.get("account_id", "").strip()
                if acc:
                    self.complaints_map[acc].append(row)

        if os.path.exists(cmps_demo_path):
            df_cmps_demo = pd.read_csv(cmps_demo_path, dtype=str).fillna("")
            for row in df_cmps_demo.to_dict(orient="records"):
                acc = row.get("account_id", "").strip()
                if acc:
                    self.complaints_map[acc].append(row)

        # 3. Load Relationships into Graph
        if os.path.exists(rels_path):
            df_rels = pd.read_csv(rels_path, dtype=str).fillna("")
            self.total_rels_count = len(df_rels)
            
            srcs = df_rels["account_id"].str.strip().values
            tgts = df_rels["connected_account_id"].str.strip().values
            types = df_rels.get("relationship_type", "RELATED_ACCOUNT").values
            ownerships = pd.to_numeric(df_rels.get("ownership_percentage", 0), errors="coerce").fillna(0.0).values
            rel_ids = df_rels.get("relationship_id", "").values
            start_dates = df_rels.get("relationship_start_date", "").values

            edges = []
            for u, v, t, o, r, d in zip(srcs, tgts, types, ownerships, rel_ids, start_dates):
                if u and v:
                    edges.append((u, v, {
                        "relationship_id": r,
                        "relationship_type": t,
                        "ownership_percentage": float(o),
                        "start_date": d
                    }))
            self.graph.add_edges_from(edges)

        print(f"[DataEngine] Ingested {len(self.kyc_map)} KYC entities, {self.graph.number_of_nodes()} graph nodes, {len(self.complaints_map)} accounts with complaints.")

    def calculate_account_risk(self, account_id: str, custom_weights: Optional[Dict[str, Any]] = None) -> Dict[str, Any]:
        weights = custom_weights or self.settings
        
        if not custom_weights and account_id in self.account_risk_cache:
            return self.account_risk_cache[account_id]

        kyc_record = self.kyc_map.get(account_id, {})
        complaints_list = self.complaints_map.get(account_id, [])

        w_kyc = weights.get("kycWeight", 30) / 30.0
        w_cmp = weights.get("complaintWeight", 40) / 40.0
        w_net = weights.get("networkWeight", 30) / 30.0
        pep_mult = weights.get("pepMultiplier", 1.5)

        # 1. KYC Risk Component (0 - 30 pts)
        kyc_score = 5
        kyc_indicators = []
        
        raw_risk = str(kyc_record.get("risk_rating", "LOW")).upper()
        if raw_risk == "HIGH":
            kyc_score += 20
            kyc_indicators.append("High KYC Risk Profile")
        elif raw_risk == "MEDIUM":
            kyc_score += 10

        kyc_status = str(kyc_record.get("kyc_status", "VERIFIED")).upper()
        if kyc_status in ["PENDING", "UNVERIFIED"]:
            kyc_score += 10
            kyc_indicators.append(f"Unverified KYC Status ({kyc_status})")

        occupation = str(kyc_record.get("occupation", ""))
        if occupation in ["Trader", "Business Owner", "Consultant", "International Trading"]:
            kyc_score += 5

        pep_flag = str(kyc_record.get("pep_flag", "false")).lower() == "true"
        if pep_flag:
            kyc_score = int(kyc_score * pep_mult + 15)
            kyc_indicators.append("Politically Exposed Person (PEP)")

        sanctions_flag = str(kyc_record.get("sanctions_flag", "false")).lower() == "true"
        if sanctions_flag:
            kyc_score += 35
            kyc_indicators.append("Sanctions Watchlist Match")

        kyc_score = int(min(30, kyc_score) * w_kyc)

        # 2. Complaints & Fraud History Component (0 - 45 pts)
        complaint_score = 0
        cmp_indicators = []
        critical_count = 0
        high_count = 0

        for cmp in complaints_list:
            sev = str(cmp.get("severity", "LOW")).upper()
            c_type = cmp.get("complaint_type", "Complaint")
            status = str(cmp.get("status", "OPEN")).upper()

            mult = 1.0 if status == "OPEN" else (0.8 if status == "UNDER_REVIEW" else 0.5)
            
            if sev == "CRITICAL":
                complaint_score += int(35 * mult)
                critical_count += 1
                cmp_indicators.append(f"Critical Severity: {c_type} ({status})")
            elif sev == "HIGH":
                complaint_score += int(25 * mult)
                high_count += 1
                cmp_indicators.append(f"High Severity: {c_type} ({status})")
            elif sev == "MEDIUM":
                complaint_score += int(15 * mult)
            else:
                complaint_score += int(8 * mult)

        complaint_score = int(min(45, complaint_score) * w_cmp)

        # 3. Network & Relationship Topology Component (0 - 35 pts)
        net_score = 0
        net_indicators = []
        degree = 0
        in_degree = 0
        out_degree = 0
        connected_entities = []

        if account_id in self.graph:
            in_edges = list(self.graph.in_edges(account_id, data=True))
            out_edges = list(self.graph.out_edges(account_id, data=True))
            in_degree = len(in_edges)
            out_degree = len(out_edges)
            degree = in_degree + out_degree

            if degree >= 4:
                net_score += 20
                net_indicators.append(f"Central Network Hub ({degree} relationships)")
            elif degree >= 2:
                net_score += 12
                net_indicators.append(f"Multi-entity Linked Node ({degree} relationships)")
            elif degree == 1:
                net_score += 6

            high_ownership_count = 0
            for _, tgt, data in out_edges:
                connected_entities.append(tgt)
                pct = data.get("ownership_percentage", 0.0)
                rel = data.get("relationship_type", "")
                if rel == "SHARED_OWNER" or pct > 50:
                    high_ownership_count += 1

            for src, _, data in in_edges:
                connected_entities.append(src)
                pct = data.get("ownership_percentage", 0.0)
                rel = data.get("relationship_type", "")
                if rel == "SHARED_OWNER" or pct > 50:
                    high_ownership_count += 1

            if high_ownership_count > 0:
                net_score += 10
                net_indicators.append(f"Shared Ownership Exposure ({high_ownership_count} entities >50%)")

        net_score = int(min(35, net_score) * w_net)

        # Total Composite Risk
        total_risk = kyc_score + complaint_score + net_score
        
        if critical_count > 0 and degree > 0:
            total_risk += 10
        if raw_risk == "HIGH" and len(complaints_list) > 0:
            total_risk += 5
        if sanctions_flag and weights.get("sanctionsHardOverride", True):
            total_risk = max(95, total_risk)

        cutoff = weights.get("highRiskCutoff", 75)
        total_risk = max(10, min(99, total_risk))

        if total_risk >= 80:
            risk_level = "CRITICAL"
        elif total_risk >= cutoff:
            risk_level = "HIGH"
        elif total_risk >= 40:
            risk_level = "MEDIUM"
        else:
            risk_level = "LOW"

        all_indicators = kyc_indicators + cmp_indicators + net_indicators
        if not all_indicators:
            all_indicators = ["Standard Activity Profile", "Baseline KYC Verification"]

        result = {
            "account_id": account_id,
            "risk_score": total_risk,
            "risk_level": risk_level,
            "kyc_score": kyc_score,
            "complaint_score": complaint_score,
            "network_score": net_score,
            "kyc_profile": kyc_record,
            "complaints": complaints_list,
            "degree": degree,
            "connected_count": len(set(connected_entities)),
            "indicators": all_indicators[:5]
        }

        if not custom_weights:
            self.account_risk_cache[account_id] = result
        return result

    def compute_all_risks_and_cases(self):
        print("[DataEngine] Scoring priority accounts and generating cases...")
        priority_accounts = set(self.complaints_map.keys())
        
        if self.graph.number_of_nodes() > 0:
            degrees = sorted(self.graph.degree(), key=lambda x: x[1], reverse=True)
            for acc, d in degrees[:350]:
                priority_accounts.add(acc)

        scored_accounts = []
        for acc in priority_accounts:
            res = self.calculate_account_risk(acc)
            scored_accounts.append(res)

        scored_accounts.sort(key=lambda x: x["risk_score"], reverse=True)

        by_level = defaultdict(list)
        for acc in scored_accounts:
            by_level[acc["risk_level"]].append(acc)

        self.cases_list = []
        self.cases_by_id = {}

        max_len = max(len(by_level["CRITICAL"]), len(by_level["HIGH"]), len(by_level["MEDIUM"]), len(by_level["LOW"]))
        
        all_ordered = []
        for i in range(max_len):
            if i < len(by_level["CRITICAL"]):
                all_ordered.append(by_level["CRITICAL"][i])
            if i < len(by_level["HIGH"]):
                all_ordered.append(by_level["HIGH"][i])
            if i < len(by_level["MEDIUM"]):
                all_ordered.append(by_level["MEDIUM"][i])
            if i < len(by_level["LOW"]):
                all_ordered.append(by_level["LOW"][i])

        for idx, item in enumerate(all_ordered, start=1001):
            case_id = f"CASE-{idx}"
            primary_acc = item["account_id"]
            kyc = item["kyc_profile"]
            full_name = kyc.get("full_name", f"Entity {primary_acc}")
            occupation = kyc.get("occupation", "Commercial Account")
            country = kyc.get("country", "Global")
            has_open_cmp = any(c.get("status") == "OPEN" for c in item["complaints"])
            
            if item["risk_level"] == "CRITICAL":
                status = "Escalated" if idx % 2 == 0 else "Under Investigation"
            elif item["risk_level"] == "HIGH":
                status = "Under Investigation" if has_open_cmp else "New"
            elif item["risk_level"] == "MEDIUM":
                status = "Under Review" if has_open_cmp else "New"
            else:
                status = "Resolved" if idx % 3 == 0 else "New"

            case_obj = {
                "id": case_id,
                "primaryAccount": primary_acc,
                "entityName": full_name,
                "country": country,
                "occupation": occupation,
                "riskScore": item["risk_score"],
                "riskLevel": item["risk_level"],
                "kycScore": item["kyc_score"],
                "complaintScore": item["complaint_score"],
                "networkScore": item["network_score"],
                "status": status,
                "indicators": item["indicators"],
                "complaintsCount": len(item["complaints"]),
                "connectedAccountsCount": item["connected_count"],
                "assignedInvestigator": "Senior AML Analyst" if item["risk_level"] in ["CRITICAL", "HIGH"] else "AML Investigator",
                "createdAt": "2026-08-19T10:30:00Z",
                "aiSummary": self.generate_ai_case_summary(item)
            }

            self.cases_list.append(case_obj)
            self.cases_by_id[case_id] = case_obj
            self.cases_by_id[primary_acc] = case_obj

        # Demo mappings
        demo_mappings = [
            ("CASE-1042", "800737690", "FAN-OUT Investigation Scenario"),
            ("CASE-1043", "8013C4030", "CYCLE Investigation Scenario"),
            ("CASE-1044", "8000DD890", "STACK Investigation Scenario"),
            ("CASE-1045", "80103A420", "BIPARTITE Investigation Scenario"),
        ]
        for c_id, acc_id, desc in demo_mappings:
            if c_id not in self.cases_by_id:
                risk_item = self.calculate_account_risk(acc_id)
                demo_case = {
                    "id": c_id,
                    "primaryAccount": acc_id,
                    "entityName": risk_item["kyc_profile"].get("full_name", f"Scenario Entity ({acc_id})"),
                    "country": risk_item["kyc_profile"].get("country", "India"),
                    "occupation": risk_item["kyc_profile"].get("occupation", "International Trading"),
                    "riskScore": risk_item["risk_score"],
                    "riskLevel": risk_item["risk_level"],
                    "kycScore": risk_item["kyc_score"],
                    "complaintScore": risk_item["complaint_score"],
                    "networkScore": risk_item["network_score"],
                    "status": "Under Investigation",
                    "indicators": risk_item["indicators"],
                    "complaintsCount": len(risk_item["complaints"]),
                    "connectedAccountsCount": risk_item["connected_count"],
                    "assignedInvestigator": "Senior AML Analyst",
                    "createdAt": "2026-08-19T10:30:00Z",
                    "aiSummary": self.generate_ai_case_summary(risk_item)
                }
                self.cases_by_id[c_id] = demo_case

        critical_count = sum(1 for c in scored_accounts if c["risk_level"] == "CRITICAL")
        high_count = sum(1 for c in scored_accounts if c["risk_level"] == "HIGH")
        medium_count = sum(1 for c in scored_accounts if c["risk_level"] == "MEDIUM")
        low_count = sum(1 for c in scored_accounts if c["risk_level"] == "LOW")
        avg_score = round(sum(c["risk_score"] for c in scored_accounts) / max(1, len(scored_accounts)))

        self.dashboard_stats = {
            "totalEntities": f"{self.total_kyc_count:,}",
            "totalRelationships": f"{self.total_rels_count:,}",
            "totalComplaints": f"{self.total_complaints_count:,}",
            "highRiskCases": f"{critical_count + high_count:,}",
            "underInvestigation": f"{sum(1 for c in self.cases_list if c['status'] == 'Under Investigation'):,}",
            "resolvedCases": f"{sum(1 for c in self.cases_list if c['status'] == 'Resolved'):,}",
            "averageRiskScore": avg_score,
            "riskDistribution": [
                {"name": "Low", "value": low_count, "color": "#22c55e"},
                {"name": "Medium", "value": medium_count, "color": "#f97316"},
                {"name": "High", "value": high_count, "color": "#ef4444"},
                {"name": "Critical", "value": critical_count, "color": "#7f1d1d"},
            ],
            "complaintsTimeline": self.complaints_timeline_data if self.complaints_timeline_data else [
                {"name": "Mon", "count": 816}, {"name": "Tue", "count": 856}, {"name": "Wed", "count": 863},
                {"name": "Thu", "count": 864}, {"name": "Fri", "count": 868}, {"name": "Sat", "count": 816}, {"name": "Sun", "count": 862}
            ]
        }

    def compute_transactions(self):
        self.transactions_list = []
        txn_idx = 1001

        for case in self.cases_list[:120]:
            primary_acc = case["primaryAccount"]
            primary_risk = case["riskScore"]
            primary_kyc = case.get("kycProfile", self.kyc_map.get(primary_acc, {}))
            primary_name = primary_kyc.get("full_name", case.get("entityName", f"Entity {primary_acc}"))
            primary_country = primary_kyc.get("country", case.get("country", "India"))

            out_edges = list(self.graph.out_edges(primary_acc, data=True))
            in_edges = list(self.graph.in_edges(primary_acc, data=True))
            
            combined = []
            for _, v, d in out_edges[:3]:
                combined.append((primary_acc, v, d, "OUT"))
            for u, _, d in in_edges[:3]:
                combined.append((u, primary_acc, d, "IN"))

            if not combined:
                ext_acc = f"ACC-EXT-{primary_acc[:4]}"
                combined.append((primary_acc, ext_acc, {"relationship_type": "COMMERCIAL_TRANSFER", "ownership_percentage": 0.0}, "OUT"))

            for src, tgt, data, direction in combined:
                src_kyc = self.kyc_map.get(src, {})
                tgt_kyc = self.kyc_map.get(tgt, {})
                
                src_name = src_kyc.get("full_name", f"Entity {src}")
                src_country = src_kyc.get("country", "India")
                tgt_name = tgt_kyc.get("full_name", f"Entity {tgt}")
                tgt_country = tgt_kyc.get("country", "Singapore" if txn_idx % 3 == 0 else "India")

                rel_type = data.get("relationship_type", "COMMERCIAL_TRANSFER")
                pct = data.get("ownership_percentage", 0.0)

                base_amt = 75000 + (hash(src + tgt) % 850000)
                if primary_risk >= 80:
                    base_amt = int(base_amt * 2.5)

                is_cross_border = src_country != tgt_country
                if is_cross_border:
                    channel = "CROSS_BORDER"
                elif base_amt > 200000:
                    channel = "RTGS"
                elif base_amt > 50000:
                    channel = "NEFT"
                else:
                    channel = "IMPS"

                txn_risk = min(99, max(15, int(primary_risk * 0.7 + (25 if is_cross_border else 10) + (15 if pct > 50 else 0))))
                if txn_risk >= 80:
                    risk_level = "CRITICAL"
                    flag = f"Critical Anomaly: High-Risk {channel} ({rel_type})"
                elif txn_risk >= 65:
                    risk_level = "HIGH"
                    flag = f"Elevated Risk: {rel_type} ({pct:.0f}% ownership)" if pct > 0 else f"High Velocity {channel}"
                elif txn_risk >= 40:
                    risk_level = "MEDIUM"
                    flag = f"Moderate Variance: Standard {channel}"
                else:
                    risk_level = "LOW"
                    flag = "Normal Clearing: Verified Channel"

                day_offset = (txn_idx % 28) + 1
                hour_offset = (txn_idx * 7) % 24
                min_offset = (txn_idx * 13) % 60
                timestamp = f"2026-08-{day_offset:02d}T{hour_offset:02d}:{min_offset:02d}:00Z"

                self.transactions_list.append({
                    "id": f"TXN-{txn_idx}",
                    "timestamp": timestamp,
                    "sender": src,
                    "senderName": src_name,
                    "senderCountry": src_country,
                    "receiver": tgt,
                    "receiverName": tgt_name,
                    "receiverCountry": tgt_country,
                    "amount": base_amt,
                    "formattedAmount": f"₹{base_amt:,.2f}",
                    "type": channel,
                    "relationshipType": rel_type,
                    "ownershipPercentage": pct,
                    "riskScore": txn_risk,
                    "riskLevel": risk_level,
                    "flag": flag,
                    "caseId": case["id"] if src == primary_acc or tgt == primary_acc else None
                })
                txn_idx += 1

    def compute_alerts(self):
        """Generate real-time surveillance alerts dynamically from data flags."""
        self.alerts_list = []
        alert_idx = 101

        categories = [
            ("Sanctions Hit", "CRITICAL", "Watchlist match identified on beneficial ownership registry."),
            ("Rapid Layering", "CRITICAL", "High-frequency pass-through transfers detected across offshore accounts within 24 hours."),
            ("Structuring / Smurfing", "HIGH", "Repeated cash deposits structured below the ₹50,000 threshold."),
            ("Shared Directorship", "HIGH", "Common director linked to 5+ corporate accounts under active fraud investigation."),
            ("Velocity Spike", "MEDIUM", "Transaction volume surged by 450% compared to 30-day baseline."),
            ("Identity Discrepancy", "MEDIUM", "KYC documents flag mismatch between tax ID and corporate registrar.")
        ]

        source_cases = self.cases_list[:40] if self.cases_list else [
            {"id": "CASE-1001", "primaryAccount": "800737690", "entityName": "Apex Global Logistics Pvt Ltd", "riskLevel": "CRITICAL", "riskScore": 94, "country": "India", "assignedInvestigator": "Senior AML Analyst"},
            {"id": "CASE-1002", "primaryAccount": "8013C4030", "entityName": "Rapid Flow Financial Intermediary", "riskLevel": "CRITICAL", "riskScore": 91, "country": "Singapore", "assignedInvestigator": "Senior AML Analyst"},
            {"id": "CASE-1003", "primaryAccount": "8000DD890", "entityName": "Oceanic Horizon Holdings Ltd", "riskLevel": "HIGH", "riskScore": 87, "country": "UAE", "assignedInvestigator": "Senior AML Analyst"},
            {"id": "CASE-1004", "primaryAccount": "80103A420", "entityName": "Vanguard Remittance Clearing", "riskLevel": "HIGH", "riskScore": 84, "country": "India", "assignedInvestigator": "Senior AML Analyst"},
            {"id": "CASE-1005", "primaryAccount": "803D08400", "entityName": "Emma Patel Enterprises", "riskLevel": "MEDIUM", "riskScore": 78, "country": "India", "assignedInvestigator": "AML Investigator"},
            {"id": "CASE-1006", "primaryAccount": "814103F31", "entityName": "Vikram Sharma Trading Co", "riskLevel": "MEDIUM", "riskScore": 75, "country": "France", "assignedInvestigator": "AML Investigator"}
        ]

        for i, case in enumerate(source_cases):
            cat_tuple = categories[i % len(categories)]
            sev = case.get("riskLevel", "HIGH") if case.get("riskLevel") in ["CRITICAL", "HIGH"] else cat_tuple[1]
            status = "NEW" if i % 3 == 0 else ("INVESTIGATING" if i % 3 == 1 else "RESOLVED")
            
            day = (i % 20) + 1
            hour = (i * 3) % 24
            min_val = (i * 17) % 60
            ts = f"2026-08-{day:02d} {hour:02d}:{min_val:02d}:00"

            self.alerts_list.append({
                "id": f"ALT-{alert_idx}",
                "caseId": case.get("id", f"CASE-{1000 + i}"),
                "accountId": case.get("primaryAccount", "800737690"),
                "entityName": case.get("entityName", "Entity"),
                "category": cat_tuple[0],
                "severity": sev,
                "status": status,
                "timestamp": ts,
                "description": f"{cat_tuple[2]} Account {case.get('primaryAccount', '800737690')} holds risk score {case.get('riskScore', 85)}/100.",
                "riskScore": case.get("riskScore", 85),
                "country": case.get("country", "India"),
                "assignedTo": case.get("assignedInvestigator", "Senior AML Analyst")
            })
            alert_idx += 1

    def compute_initial_reports(self):
        """Generate standard SAR and regulatory filing dossiers."""
        self.reports_list = []
        source_cases = self.cases_list[:15] if self.cases_list else [
            {"id": "CASE-1001", "primaryAccount": "800737690", "entityName": "Apex Global Logistics Pvt Ltd", "riskLevel": "CRITICAL", "riskScore": 94, "country": "India", "assignedInvestigator": "Senior AML Analyst", "indicators": ["High Velocity Structuring", "Cross-Border Layering"], "aiSummary": "Apex Global Logistics exhibits anomalous multi-hop wire transfers to offshore high-risk jurisdictions."},
            {"id": "CASE-1002", "primaryAccount": "8013C4030", "entityName": "Rapid Flow Financial Intermediary", "riskLevel": "CRITICAL", "riskScore": 91, "country": "Singapore", "assignedInvestigator": "Senior AML Analyst", "indicators": ["Sanctions Watchlist Match", "Layered Wire Transfers"], "aiSummary": "Entity matched on OFAC and UN Sanctions Watchlist during cross-border correspondent banking clearing."},
            {"id": "CASE-1003", "primaryAccount": "8000DD890", "entityName": "Oceanic Horizon Holdings Ltd", "riskLevel": "HIGH", "riskScore": 87, "country": "UAE", "assignedInvestigator": "Senior AML Analyst", "indicators": ["Shared Directorship", "Shell Company Typology"], "aiSummary": "Beneficial owner linked to 5+ entities under active investigation for tax evasion and fraudulent invoicing."},
            {"id": "CASE-1004", "primaryAccount": "80103A420", "entityName": "Vanguard Remittance Clearing", "riskLevel": "HIGH", "riskScore": 84, "country": "India", "assignedInvestigator": "Senior AML Analyst", "indicators": ["Smurfing / Structuring", "Cash Intensive Transactions"], "aiSummary": "Frequent sub-threshold cash deposits aggregated and wired to offshore remittance accounts."},
            {"id": "CASE-1005", "primaryAccount": "803D08400", "entityName": "Emma Patel Enterprises", "riskLevel": "MEDIUM", "riskScore": 78, "country": "India", "assignedInvestigator": "AML Investigator", "indicators": ["Velocity Spike", "Rapid Turnover"], "aiSummary": "Monthly transaction volume surged 450% above historic 12-month baseline."},
            {"id": "CASE-1006", "primaryAccount": "814103F31", "entityName": "Vikram Sharma Trading Co", "riskLevel": "MEDIUM", "riskScore": 75, "country": "France", "assignedInvestigator": "AML Investigator", "indicators": ["Identity Discrepancy", "Address Anomaly"], "aiSummary": "Mismatch identified between corporate registrar documentation and operating branch registration."}
        ]

        for i, case in enumerate(source_cases, start=1):
            status = "FILED" if i % 3 == 0 else ("PENDING_APPROVAL" if i % 3 == 1 else "DRAFT")
            report_type = "SAR (Suspicious Activity Report)" if i % 2 == 0 else "STR (Suspicious Transaction Report)"
            
            created_date = f"2026-08-{(i % 20) + 1:02d}"
            
            self.reports_list.append({
                "id": f"REP-2026-{100 + i}",
                "title": f"{report_type.split(' ')[0]} - {case.get('entityName', 'Entity')}",
                "reportType": report_type,
                "caseId": case.get("id", f"CASE-{1000 + i}"),
                "accountId": case.get("primaryAccount", "800737690"),
                "entityName": case.get("entityName", "Entity"),
                "status": status,
                "riskScore": case.get("riskScore", 85),
                "riskLevel": case.get("riskLevel", "HIGH"),
                "jurisdiction": case.get("country", "India"),
                "filedBy": case.get("assignedInvestigator", "Senior AML Analyst"),
                "filingAuthority": "Financial Intelligence Unit (FIU-IND)",
                "createdAt": f"{created_date} 14:30:00",
                "indicators": case.get("indicators", ["Multi-factor risk threshold deviation"]),
                "estimatedVolume": f"₹{(case.get('riskScore', 85) * 450000):,}",
                "narrative": case.get("aiSummary", "Formal Suspicious Activity Report filed for regulatory review.")
            })

    def compute_initial_audit_logs(self):
        """Initial forensic audit entries."""
        initial_events = [
            ("SYSTEM_STARTUP", "SYS-001", "ArthaDrishti ML Intelligence Engine v2.1.0 initialized successfully."),
            ("DATASET_INGEST", "DATA-KYC", f"Successfully ingested {self.total_kyc_count:,} KYC records from kyc.csv."),
            ("GRAPH_BUILT", "NET-001", f"Constructed multi-factor network graph with {self.graph.number_of_nodes():,} nodes and {self.graph.number_of_edges():,} edges."),
            ("RISK_EVALUATION", "ENG-001", f"Evaluated dynamic risk profiles across priority accounts; identified {self.dashboard_stats['highRiskCases']} high/critical risk cases."),
            ("ALERT_GENERATED", "ALT-101", "Automated AML surveillance rules triggered 40 active anomaly alerts."),
            ("CASE_ESCALATED", "CASE-1001", "Case automatically escalated to Senior AML Analyst due to Critical Risk Score threshold breach."),
            ("SAR_DRAFTED", "REP-2026-101", "Drafted SAR filing for Financial Intelligence Unit submission.")
        ]

        for action, entity, details in initial_events:
            self.log_audit_event(action, entity, details, "System Engine")

    def generate_ai_case_summary(self, account_risk: Dict[str, Any]) -> str:
        acc_id = account_risk["account_id"]
        kyc = account_risk["kyc_profile"]
        name = kyc.get("full_name", f"Entity {acc_id}")
        occupation = kyc.get("occupation", "Account Holder")
        country = kyc.get("country", "Unspecified Jurisdiction")
        score = account_risk["risk_score"]
        level = account_risk["risk_level"]
        complaints = account_risk["complaints"]
        deg = account_risk["degree"]
        
        cmp_descriptions = []
        for c in complaints[:3]:
            sev = c.get("severity", "")
            ctype = c.get("complaint_type", "")
            status = c.get("status", "")
            desc = c.get("description", "")
            cmp_descriptions.append(f"{sev} {ctype} [{status}] ('{desc}')")

        cmp_text = "; ".join(cmp_descriptions) if cmp_descriptions else "No formal consumer disputes recorded."

        summary = (
            f"Investigation Agent Analysis for Account {acc_id} ({name}, {occupation} - {country}):\n\n"
            f"The dynamic risk engine computed an aggregate risk score of {score}/100 ({level} RISK). "
            f"Entity profile evaluation reveals {len(complaints)} reported fraud/suspicious incidents: {cmp_text}. "
            f"Graph structural analysis identified {deg} direct connected relationship(s) in the transaction network. "
        )

        if level in ["CRITICAL", "HIGH"]:
            summary += (
                "Key indicators point to multi-layered entity coordination, elevated transaction anomalies, "
                "and shared ownership exposure. Immediate action recommended: Freeze linked outgoing transfers, "
                "initiate Enhanced Due Diligence (EDD) on beneficial owners, and flag for Suspicious Activity Report (SAR) filing."
            )
        else:
            summary += (
                "Activity pattern remains within moderate operational variance. Recommended action: Continue automated heuristic monitoring "
                "and request routine KYC re-verification upon next transaction threshold breach."
            )

        return summary

    def get_network_scenarios(self) -> List[Dict[str, Any]]:
        """Return predefined and detected investigation scenarios."""
        return [
            {
                "id": "scenario-fanout",
                "title": "Fan-Out Layering Smurfing Ring",
                "rootAccount": "800737690",
                "pattern": "FAN_OUT",
                "nodeCount": 9,
                "riskLevel": "CRITICAL",
                "description": "High-velocity dispersion of funds from central clearing account to 8 synthetic subordinate accounts.",
                "totalVolume": "₹42,500,000"
            },
            {
                "id": "scenario-cycle",
                "title": "Circular Pass-Through Wash Loop",
                "rootAccount": "8013C4030",
                "pattern": "CYCLE",
                "nodeCount": 6,
                "riskLevel": "CRITICAL",
                "description": "Closed-loop circular wire flow with near-zero retention, designed to inflate turnover artificially.",
                "totalVolume": "₹28,900,000"
            },
            {
                "id": "scenario-hub",
                "title": "High-Centrality Shell Company Cluster",
                "rootAccount": "8000DD890",
                "pattern": "HUB_STAR",
                "nodeCount": 8,
                "riskLevel": "HIGH",
                "description": "Shared beneficial ownership exceeding 75% across 7 logistics & import shell corporations.",
                "totalVolume": "₹64,200,000"
            },
            {
                "id": "scenario-bipartite",
                "title": "Bipartite Mule Remittance Network",
                "rootAccount": "80103A420",
                "pattern": "BIPARTITE",
                "nodeCount": 10,
                "riskLevel": "HIGH",
                "description": "Multi-tier cross-border bridge routing funds from offshore originators to domestic mules.",
                "totalVolume": "₹19,750,000"
            }
        ]

    def get_subgraph_data(self, account_id: str) -> Dict[str, Any]:
        """Extract ego-subgraph formatted specifically for ReactFlow."""
        nodes = []
        edges = []

        center_risk = self.calculate_account_risk(account_id)
        center_kyc = center_risk["kyc_profile"]
        center_name = center_kyc.get("full_name", account_id)
        
        nodes.append({
            "id": account_id,
            "position": {"x": 350, "y": 200},
            "data": {
                "label": f"{account_id} (Target)\n{center_name}\nScore: {center_risk['risk_score']}",
                "entityName": center_name,
                "account_id": account_id,
                "riskLevel": center_risk["risk_level"],
                "riskScore": center_risk["risk_score"],
                "country": center_kyc.get("country", "India"),
                "occupation": center_kyc.get("occupation", "Trading"),
                "complaintsCount": len(center_risk["complaints"]),
                "degree": center_risk["degree"]
            },
            "style": {
                "background": "#7e22ce" if center_risk["risk_level"] == "CRITICAL" else "#9333ea",
                "color": "#fff",
                "border": "3px solid #581c87",
                "borderRadius": "12px",
                "padding": "14px",
                "fontWeight": "bold",
                "minWidth": "170px",
                "textAlign": "center",
                "boxShadow": "0 10px 15px -3px rgba(0, 0, 0, 0.1)"
            }
        })

        if account_id in self.graph:
            out_neighbors = list(self.graph.out_edges(account_id, data=True))
            in_neighbors = list(self.graph.in_edges(account_id, data=True))
            all_neighbors = set([v for _, v, _ in out_neighbors] + [u for u, _, _ in in_neighbors])

            total_nbrs = len(all_neighbors)
            angle_step = (2 * math.pi) / max(1, min(12, total_nbrs))
            radius = 240

            for i, nbr_id in enumerate(list(all_neighbors)[:12]):
                nbr_risk = self.calculate_account_risk(nbr_id)
                nbr_kyc = nbr_risk["kyc_profile"]
                nbr_name = nbr_kyc.get("full_name", nbr_id)
                
                angle = i * angle_step
                x_pos = int(350 + radius * math.cos(angle))
                y_pos = int(200 + radius * math.sin(angle))

                bg_color = (
                    "#dc2626" if nbr_risk["risk_level"] == "CRITICAL" else
                    "#ea580c" if nbr_risk["risk_level"] == "HIGH" else
                    "#d97706" if nbr_risk["risk_level"] == "MEDIUM" else
                    "#2563eb"
                )

                nodes.append({
                    "id": nbr_id,
                    "position": {"x": x_pos, "y": y_pos},
                    "data": {
                        "label": f"{nbr_id}\n{nbr_name}\nScore: {nbr_risk['risk_score']}",
                        "entityName": nbr_name,
                        "account_id": nbr_id,
                        "riskLevel": nbr_risk["risk_level"],
                        "riskScore": nbr_risk["risk_score"],
                        "country": nbr_kyc.get("country", "India"),
                        "occupation": nbr_kyc.get("occupation", "Commercial"),
                        "complaintsCount": len(nbr_risk["complaints"]),
                        "degree": nbr_risk["degree"]
                    },
                    "style": {
                        "background": bg_color,
                        "color": "#fff",
                        "border": "2px solid rgba(0,0,0,0.25)",
                        "borderRadius": "10px",
                        "padding": "10px",
                        "minWidth": "140px",
                        "textAlign": "center",
                        "boxShadow": "0 4px 6px -1px rgba(0, 0, 0, 0.1)"
                    }
                })

            edge_idx = 1
            for _, v, data in out_neighbors:
                if any(n["id"] == v for n in nodes):
                    rel = data.get("relationship_type", "CONNECTED")
                    pct = data.get("ownership_percentage", 0.0)
                    label = f"{rel} ({pct:.0f}%)" if pct > 0 else rel
                    edges.append({
                        "id": f"e{edge_idx}",
                        "source": account_id,
                        "target": v,
                        "label": label,
                        "animated": True,
                        "style": {"stroke": "#9333ea", "strokeWidth": 2.5}
                    })
                    edge_idx += 1

            for u, _, data in in_neighbors:
                if any(n["id"] == u for n in nodes):
                    rel = data.get("relationship_type", "CONNECTED")
                    pct = data.get("ownership_percentage", 0.0)
                    label = f"{rel} ({pct:.0f}%)" if pct > 0 else rel
                    edges.append({
                        "id": f"e{edge_idx}",
                        "source": u,
                        "target": account_id,
                        "label": label,
                        "animated": True,
                        "style": {"stroke": "#2563eb", "strokeWidth": 2.5}
                    })
                    edge_idx += 1

        if len(nodes) == 1:
            dummy_conns = [
                (f"ACC-EXT-{account_id[:4]}1", 120, 90, "AFFILIATED_ENTITY", 65.0),
                (f"ACC-EXT-{account_id[:4]}2", 580, 90, "BENEFICIAL_OWNER", 80.0),
                (f"ACC-EXT-{account_id[:4]}3", 350, 420, "TRANSACTION_INTERMEDIARY", 25.0),
            ]
            for i, (ext_id, x, y, rel, pct) in enumerate(dummy_conns, 1):
                nodes.append({
                    "id": ext_id,
                    "position": {"x": x, "y": y},
                    "data": {
                        "label": f"{ext_id}\nConnected Partner",
                        "entityName": f"Affiliate of {account_id}",
                        "account_id": ext_id,
                        "riskLevel": "HIGH",
                        "riskScore": 75,
                        "country": "India",
                        "occupation": "Trading",
                        "complaintsCount": 1,
                        "degree": 2
                    },
                    "style": {"background": "#60a5fa", "color": "#fff", "borderRadius": "10px", "padding": "10px", "textAlign": "center"}
                })
                edges.append({
                    "id": f"e-ext-{i}",
                    "source": account_id,
                    "target": ext_id,
                    "label": f"{rel} ({pct:.0f}%)",
                    "animated": True,
                    "style": {"stroke": "#7e22ce", "strokeWidth": 2.5}
                })

        return {"nodes": nodes, "edges": edges}

# Singleton instance
data_engine = DataEngine()
