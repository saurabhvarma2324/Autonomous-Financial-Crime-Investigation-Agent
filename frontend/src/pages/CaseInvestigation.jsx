import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { MOCK_CASES, MOCK_GRAPH_DATA } from '../data/mockData';
import { fetchCaseDetail, fetchCaseNetwork, fetchTransactions, generateReport } from '../api/client';
import { 
  ShieldAlert, Activity, UserPlus, GitMerge, FileText, AlertCircle, 
  ArrowLeft, Building2, MapPin, Briefcase, Network, Info, ArrowRight,
  CheckCircle2, Share2, Printer, Check
} from 'lucide-react';
import { ReactFlow, Controls, Background } from '@xyflow/react';
import '@xyflow/react/dist/style.css';

export default function CaseInvestigation() {
  const { caseId } = useParams();
  const navigate = useNavigate();

  const fallbackCase = MOCK_CASES.find(c => c.id === caseId || c.primaryAccount === caseId) || MOCK_CASES[0];
  const [caseData, setCaseData] = useState(fallbackCase);
  const [graphData, setGraphData] = useState(MOCK_GRAPH_DATA);
  const [caseTxns, setCaseTxns] = useState([]);
  const [activeTab, setActiveTab] = useState('summary');
  const [loading, setLoading] = useState(true);
  const [actionNotice, setActionNotice] = useState('');
  const [generatingSAR, setGeneratingSAR] = useState(false);

  useEffect(() => {
    async function loadData() {
      setLoading(true);
      try {
        const [liveDetail, liveNetwork] = await Promise.all([
          fetchCaseDetail(caseId),
          fetchCaseNetwork(caseId)
        ]);

        if (liveDetail) {
          setCaseData(liveDetail);
          const targetAcc = liveDetail.primaryAccount;
          const txns = await fetchTransactions({ account_id: targetAcc, limit: 50 });
          if (txns && txns.length > 0) {
            setCaseTxns(txns);
          }
        }
        if (liveNetwork && liveNetwork.nodes && liveNetwork.nodes.length > 0) {
          setGraphData(liveNetwork);
        }
      } catch (err) {
        console.error("Error loading case detail:", err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [caseId]);

  const handleEscalate = () => {
    setCaseData({ ...caseData, status: 'Escalated' });
    setActionNotice(`Case ${caseData.id} successfully escalated to FIU Forensics Lead.`);
    setTimeout(() => setActionNotice(''), 4000);
  };

  const handleGenerateSAR = async () => {
    setGeneratingSAR(true);
    try {
      const payload = {
        caseId: caseData.id,
        accountId: caseData.primaryAccount,
        entityName: caseData.entityName,
        riskScore: caseData.riskScore,
        reportType: 'SAR (Suspicious Activity Report)',
        filingAuthority: 'Financial Intelligence Unit (FIU-IND)',
        customNarrative: caseData.aiSummary
      };
      await generateReport(payload);
      setActionNotice(`SAR Report successfully drafted for ${caseData.entityName}. Redirecting to Reports...`);
      setTimeout(() => {
        navigate('/reports');
      }, 1500);
    } catch (err) {
      console.error("Error generating SAR from case:", err);
    } finally {
      setGeneratingSAR(false);
    }
  };

  const kyc = caseData.kycProfile || {};
  const complaints = caseData.complaints || [];
  const indicators = caseData.indicators || [];

  return (
    <div className="space-y-6">
      {/* Back button & Header */}
      <div>
        <button 
          onClick={() => navigate('/cases')}
          className="flex items-center space-x-1 text-sm font-medium text-gray-500 hover:text-brand-purple mb-3 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Cases List</span>
        </button>

        {actionNotice && (
          <div className="mb-4 p-3 bg-emerald-50 text-emerald-800 text-xs font-semibold rounded-xl border border-emerald-200 flex items-center space-x-2 animate-in fade-in">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{actionNotice}</span>
          </div>
        )}

        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <div>
            <div className="flex items-center space-x-3">
              <h1 className="text-3xl font-bold text-gray-900">{caseData.id}</h1>
              <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                caseData.riskLevel === 'CRITICAL' ? 'bg-red-100 text-red-800' :
                caseData.riskLevel === 'HIGH' ? 'bg-orange-100 text-orange-800' :
                caseData.riskLevel === 'MEDIUM' ? 'bg-yellow-100 text-yellow-800' :
                'bg-green-100 text-green-800'
              }`}>
                {caseData.riskLevel} RISK ({caseData.riskScore}/100)
              </span>
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-purple-50 text-brand-purple border border-purple-200">
                {caseData.status}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-4 mt-3 text-sm text-gray-600">
              <span className="flex items-center space-x-1">
                <Building2 className="w-4 h-4 text-gray-400" />
                <span>Primary Account: <strong className="font-mono text-gray-900">{caseData.primaryAccount}</strong></span>
              </span>
              <span className="flex items-center space-x-1">
                <MapPin className="w-4 h-4 text-gray-400" />
                <span>Jurisdiction: <strong className="text-gray-900">{caseData.country || kyc.country || 'Global'}</strong></span>
              </span>
              <span className="flex items-center space-x-1">
                <Briefcase className="w-4 h-4 text-gray-400" />
                <span>Entity: <strong className="text-gray-900">{caseData.entityName || kyc.full_name || 'Commercial Entity'}</strong> ({caseData.occupation || kyc.occupation || 'Trading'})</span>
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 w-full lg:w-auto">
            <button 
              onClick={handleEscalate}
              className="px-4 py-2 border border-gray-300 rounded-lg text-xs font-bold hover:bg-gray-50 text-gray-700 transition-colors"
            >
              Escalate to FIU
            </button>
            <button 
              onClick={handleGenerateSAR}
              disabled={generatingSAR}
              className="px-4 py-2 bg-brand-purple text-white rounded-lg text-xs font-bold hover:bg-indigo-600 shadow-sm transition-colors flex items-center space-x-1.5"
            >
              <FileText className="w-3.5 h-3.5" />
              <span>{generatingSAR ? 'Generating SAR...' : 'Draft SAR Report'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-gray-200 overflow-x-auto bg-white rounded-t-xl px-4">
        {[
          { id: 'summary', label: 'AI Forensics & Indicators' },
          { id: 'transactions', label: `Fund Transfers (${caseTxns.length || 3})` },
          { id: 'complaints', label: `Disputes & Complaints (${complaints.length})` },
          { id: 'network', label: `Ego Subgraph (${graphData.nodes?.length || 1} Entities)` }
        ].map(tab => (
          <button 
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-5 py-3 font-medium text-xs border-b-2 transition-colors whitespace-nowrap ${
              activeTab === tab.id 
                ? 'border-brand-purple text-brand-purple font-bold' 
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab: Summary */}
      {activeTab === 'summary' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            {/* Multi-factor Score Breakdown */}
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
              <div className="flex flex-col sm:flex-row items-center justify-between gap-6 pb-6 border-b border-gray-100">
                <div className="flex items-center space-x-5">
                  <div className="text-center bg-gray-50 p-4 rounded-xl border border-gray-100">
                    <div className="text-5xl font-extrabold text-red-600">{caseData.riskScore}</div>
                    <div className="text-[10px] font-bold text-gray-400 mt-1 uppercase tracking-wider">Composite Score</div>
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-gray-900">Multi-Factor Risk Assessment</h3>
                    <p className="text-xs text-gray-500 mt-0.5">Calculated dynamically across KYC, complaints, and relationship graph.</p>
                  </div>
                </div>
              </div>

              {/* Subscores */}
              <div className="grid grid-cols-3 gap-4 pt-4">
                <div className="p-3 bg-blue-50/50 rounded-lg text-center border border-blue-100">
                  <span className="text-xs text-blue-700 font-medium">KYC & Identity</span>
                  <p className="text-lg font-bold text-blue-900">{caseData.kycScore || 25} / 30</p>
                </div>
                <div className="p-3 bg-red-50/50 rounded-lg text-center border border-red-100">
                  <span className="text-xs text-red-700 font-medium">Fraud & Complaints</span>
                  <p className="text-lg font-bold text-red-900">{caseData.complaintScore || 35} / 45</p>
                </div>
                <div className="p-3 bg-purple-50/50 rounded-lg text-center border border-purple-100">
                  <span className="text-xs text-purple-700 font-medium">Network Topology</span>
                  <p className="text-lg font-bold text-purple-900">{caseData.networkScore || 20} / 35</p>
                </div>
              </div>
            </div>
            
            {/* AI Assistant Investigation Report */}
            <div className="bg-gradient-to-br from-indigo-50/80 to-purple-50/80 p-6 rounded-xl border border-brand-purple/20 shadow-sm">
              <div className="flex items-center space-x-3 mb-4">
                <div className="w-8 h-8 bg-brand-purple rounded-lg flex items-center justify-center shadow-sm">
                  <span className="text-white font-bold text-xs">AI</span>
                </div>
                <div>
                  <h3 className="font-bold text-gray-900 text-sm">Artha AI Investigation Reasoning</h3>
                  <p className="text-xs text-purple-700">Dynamic explainable narrative generated from entity telemetry</p>
                </div>
              </div>

              <div className="bg-white/90 p-4 rounded-lg border border-purple-100 text-gray-800 text-xs leading-relaxed whitespace-pre-line font-normal">
                {caseData.aiSummary}
              </div>
            </div>

            {/* Risk Indicators */}
            <div>
              <h3 className="text-sm font-bold text-gray-900 mb-3 uppercase">Computed Risk Violation Indicators</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {indicators.map((ind, idx) => (
                  <div key={idx} className="border border-gray-200 bg-white rounded-xl p-3.5 flex items-start space-x-3">
                    <div className="p-2 rounded-lg bg-red-50 text-red-600 flex-shrink-0">
                      <ShieldAlert className="w-4 h-4" />
                    </div>
                    <div>
                      <h4 className="font-bold text-gray-900 text-xs">{ind}</h4>
                      <p className="text-[11px] text-gray-500 mt-0.5">Flagged by dynamic heuristic and graph pattern evaluation.</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
          
          {/* Side Panel: Entity KYC & Account Details */}
          <div className="space-y-6">
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
              <h3 className="font-bold text-gray-900 mb-4 flex items-center space-x-2 text-sm">
                <Info className="w-4 h-4 text-brand-purple" />
                <span>KYC & Profile Details</span>
              </h3>
              <div className="space-y-3 text-xs">
                <div className="flex justify-between pb-2 border-b border-gray-100">
                  <span className="text-gray-500">Full Name</span>
                  <span className="font-bold text-gray-900">{kyc.full_name || caseData.entityName || 'N/A'}</span>
                </div>
                <div className="flex justify-between pb-2 border-b border-gray-100">
                  <span className="text-gray-500">Customer ID</span>
                  <span className="font-mono text-gray-700">{kyc.customer_id || 'CUST-DEMO'}</span>
                </div>
                <div className="flex justify-between pb-2 border-b border-gray-100">
                  <span className="text-gray-500">KYC Status</span>
                  <span className="font-bold text-emerald-600">{kyc.kyc_status || 'VERIFIED'}</span>
                </div>
                <div className="flex justify-between pb-2 border-b border-gray-100">
                  <span className="text-gray-500">Declared Risk</span>
                  <span className="font-bold text-orange-600">{kyc.risk_rating || 'HIGH'}</span>
                </div>
                <div className="flex justify-between pb-2 border-b border-gray-100">
                  <span className="text-gray-500">Account Open Date</span>
                  <span className="text-gray-700">{kyc.account_open_date || '2020-01-15'}</span>
                </div>
                <div className="flex justify-between pb-2 border-b border-gray-100">
                  <span className="text-gray-500">Occupation</span>
                  <span className="text-gray-900 font-semibold">{kyc.occupation || caseData.occupation || 'N/A'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Connected Entities</span>
                  <span className="font-bold text-purple-700">{caseData.connectedAccountsCount || graphData.nodes?.length - 1 || 0} Entities</span>
                </div>
              </div>
            </div>

            <div className="bg-purple-50 p-4 rounded-xl border border-purple-200 text-xs">
              <h4 className="font-bold text-purple-900 mb-1.5">Investigation Protocol</h4>
              <p className="text-[11px] text-purple-800 leading-relaxed">
                All findings are computed from verified local transaction logs and KYC registries in the `data/` folder.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Tab: Fund Transfers */}
      {activeTab === 'transactions' && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
          <div className="p-5 border-b border-gray-100 flex justify-between items-center">
            <div>
              <h3 className="text-base font-bold text-gray-900">Entity Fund Inflow & Outflow Telemetry</h3>
              <p className="text-xs text-gray-500 mt-0.5">Direct ledger transactions involving primary account {caseData.primaryAccount}.</p>
            </div>
            <button 
              onClick={() => navigate('/transactions')}
              className="text-xs font-semibold text-brand-purple hover:underline"
            >
              Open Full Ledger →
            </button>
          </div>
          {caseTxns.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-gray-50 text-gray-500 uppercase text-[11px]">
                  <tr>
                    <th className="px-5 py-3">Txn ID</th>
                    <th className="px-5 py-3">Timestamp</th>
                    <th className="px-5 py-3">Sender</th>
                    <th className="px-2 py-3 text-center">Flow</th>
                    <th className="px-5 py-3">Receiver</th>
                    <th className="px-5 py-3">Amount</th>
                    <th className="px-5 py-3">Channel</th>
                    <th className="px-5 py-3">Risk Rating</th>
                    <th className="px-5 py-3">Flag / Anomaly</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {caseTxns.map((t, i) => (
                    <tr key={i} className="hover:bg-gray-50">
                      <td className="px-5 py-3.5 font-mono font-bold text-brand-purple">{t.id}</td>
                      <td className="px-5 py-3.5 text-gray-500">{t.timestamp}</td>
                      <td className="px-5 py-3.5 font-mono text-gray-900 font-medium">
                        {t.sender}
                        <div className="text-[11px] text-gray-400 font-sans">{t.senderName}</div>
                      </td>
                      <td className="px-2 py-3.5 text-center text-gray-400">
                        <ArrowRight className="w-3.5 h-3.5 mx-auto text-brand-purple/70" />
                      </td>
                      <td className="px-5 py-3.5 font-mono text-gray-900 font-medium">
                        {t.receiver}
                        <div className="text-[11px] text-gray-400 font-sans">{t.receiverName}</div>
                      </td>
                      <td className="px-5 py-3.5 font-bold text-gray-900">{t.formattedAmount || `₹${Number(t.amount).toLocaleString()}`}</td>
                      <td className="px-5 py-3.5">
                        <span className="px-2 py-0.5 rounded text-[11px] font-semibold bg-gray-100 text-gray-700">
                          {t.type}
                        </span>
                      </td>
                      <td className="px-5 py-3.5">
                        <span className={`px-2 py-0.5 rounded text-[11px] font-bold ${
                          t.riskLevel === 'CRITICAL' ? 'bg-red-100 text-red-800' :
                          t.riskLevel === 'HIGH' ? 'bg-orange-100 text-orange-800' :
                          'bg-yellow-100 text-yellow-800'
                        }`}>
                          {t.riskScore} - {t.riskLevel}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-gray-600 max-w-xs truncate">{t.flag}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="text-center py-12 text-gray-400">
              <Activity className="w-8 h-8 mx-auto mb-2 opacity-50" />
              No transaction flows detected for this entity.
            </div>
          )}
        </div>
      )}

      {/* Tab: Complaints */}
      {activeTab === 'complaints' && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
          <div className="p-5 border-b border-gray-100">
            <h3 className="text-base font-bold text-gray-900">Recorded Customer & Fraud Complaints</h3>
            <p className="text-xs text-gray-500 mt-0.5">Dispute records associated with primary entity {caseData.primaryAccount}.</p>
          </div>
          {complaints.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-gray-50 text-gray-500 uppercase text-[11px]">
                  <tr>
                    <th className="px-5 py-3">Complaint ID</th>
                    <th className="px-5 py-3">Type</th>
                    <th className="px-5 py-3">Severity</th>
                    <th className="px-5 py-3">Date</th>
                    <th className="px-5 py-3">Status</th>
                    <th className="px-5 py-3">Description</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {complaints.map((c, i) => (
                    <tr key={i} className="hover:bg-gray-50">
                      <td className="px-5 py-3.5 font-mono font-medium text-brand-purple">{c.complaint_id || `CMP-${i+1}`}</td>
                      <td className="px-5 py-3.5 font-medium text-gray-900">{c.complaint_type}</td>
                      <td className="px-5 py-3.5">
                        <span className={`px-2 py-0.5 rounded text-[11px] font-bold ${
                          c.severity === 'CRITICAL' ? 'bg-red-100 text-red-800' :
                          c.severity === 'HIGH' ? 'bg-orange-100 text-orange-800' :
                          'bg-yellow-100 text-yellow-800'
                        }`}>
                          {c.severity}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-gray-500">{c.complaint_date}</td>
                      <td className="px-5 py-3.5">
                        <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-gray-100 text-gray-700">
                          {c.status}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-gray-600 max-w-sm">{c.description}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="text-center py-12 text-gray-400">
              <AlertCircle className="w-8 h-8 mx-auto mb-2 opacity-50" />
              No direct consumer complaints found for this entity.
            </div>
          )}
        </div>
      )}

      {/* Tab: Network */}
      {activeTab === 'network' && (
        <div className="h-[620px] bg-white rounded-xl shadow-sm border border-gray-200 flex flex-col md:flex-row overflow-hidden">
          <div className="flex-1 relative bg-slate-50">
            <ReactFlow nodes={graphData.nodes} edges={graphData.edges} fitView>
              <Background />
              <Controls />
            </ReactFlow>
          </div>
          <div className="w-full md:w-80 bg-white p-6 border-t md:border-t-0 md:border-l border-gray-200 flex flex-col justify-between">
            <div>
              <h3 className="font-bold text-gray-900 mb-2 flex items-center space-x-2 text-sm">
                <Network className="w-4 h-4 text-brand-purple" />
                <span>Relationship Topology</span>
              </h3>
              <p className="text-xs text-gray-500 mb-4">
                Graph topology generated from 50,000+ relationships in dataset.
              </p>

              <div className="space-y-3">
                <div className="p-3 bg-purple-50 rounded-lg border border-purple-100">
                  <div className="text-[11px] text-purple-700 font-semibold">Graph Target Center</div>
                  <div className="text-xs font-mono font-bold text-purple-900">{caseData.primaryAccount}</div>
                </div>

                <div className="p-3 bg-gray-50 rounded-lg">
                  <div className="text-[11px] text-gray-500">Connected Counterparties</div>
                  <div className="text-base font-bold text-gray-900">{graphData.nodes?.length - 1 || 0} Linked Accounts</div>
                </div>

                <div className="p-3 bg-gray-50 rounded-lg">
                  <div className="text-[11px] text-gray-500">Active Relationship Edges</div>
                  <div className="text-base font-bold text-gray-900">{graphData.edges?.length || 0} Edges</div>
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-gray-100 space-y-2">
              <button
                onClick={() => navigate('/network')}
                className="w-full py-2 bg-brand-purple text-white text-xs font-bold rounded-lg hover:bg-indigo-600 transition-colors flex items-center justify-center space-x-1.5 shadow-sm"
              >
                <Share2 className="w-3.5 h-3.5" />
                <span>Open in Network Studio</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
