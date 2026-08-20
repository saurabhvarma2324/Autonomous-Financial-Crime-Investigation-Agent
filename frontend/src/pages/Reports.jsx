import React, { useState, useEffect } from 'react';
import { fetchReports, generateReport, fetchCases, takeReportAction } from '../api/client';
import { MOCK_REPORTS, MOCK_CASES } from '../data/mockData';
import { 
  FileText, Plus, Download, Printer, CheckCircle2, 
  Clock, AlertCircle, Search, Filter, RefreshCw, 
  ExternalLink, X, ShieldAlert, Building2, User,
  Send, Check, FileCheck, ArrowRight, Sparkles
} from 'lucide-react';

export default function Reports() {
  const [reports, setReports] = useState(MOCK_REPORTS);
  const [cases, setCases] = useState(MOCK_CASES);
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(false);
  const [actionSuccessMsg, setActionSuccessMsg] = useState('');
  
  // Modals
  const [showGenerateModal, setShowGenerateModal] = useState(false);
  const [viewingReport, setViewingReport] = useState(null);
  
  // Form State
  const [formCaseId, setFormCaseId] = useState('');
  const [formReportType, setFormReportType] = useState("SAR (Suspicious Activity Report)");
  const [formAuthority, setFormAuthority] = useState("Financial Intelligence Unit (FIU-IND)");
  const [formNarrative, setFormNarrative] = useState("");
  const [generating, setGenerating] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);

  const loadData = async () => {
    setLoading(true);
    try {
      const [res, caseRes] = await Promise.all([
        fetchReports({ status: statusFilter !== 'ALL' ? statusFilter : undefined }),
        fetchCases({ limit: 100 })
      ]);
      if (res && res.reports && res.reports.length > 0) {
        setReports(res.reports);
      } else {
        setReports(MOCK_REPORTS);
      }
      if (caseRes && caseRes.length > 0) {
        setCases(caseRes);
        if (!formCaseId) {
          setFormCaseId(caseRes[0].id);
        }
      } else {
        setCases(MOCK_CASES);
        if (!formCaseId && MOCK_CASES.length > 0) {
          setFormCaseId(MOCK_CASES[0].id);
        }
      }
    } catch (err) {
      console.error("Error loading reports:", err);
      setReports(MOCK_REPORTS);
      setCases(MOCK_CASES);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [statusFilter]);

  // When form case changes, auto-suggest narrative if empty
  const handleCaseChange = (e) => {
    const cid = e.target.value;
    setFormCaseId(cid);
    const selected = cases.find(c => c.id === cid);
    if (selected && (!formNarrative || formNarrative === "")) {
      setFormNarrative(selected.aiSummary || `Subject ${selected.entityName} (Account ${selected.primaryAccount}) flagged with risk score ${selected.riskScore}/100.`);
    }
  };

  const handleGenerate = async (e) => {
    e.preventDefault();
    setGenerating(true);
    try {
      const selectedCase = cases.find(c => c.id === formCaseId) || cases[0] || {
        id: "CASE-1001",
        primaryAccount: "800737690",
        entityName: "Apex Global Logistics Pvt Ltd",
        riskScore: 94
      };

      const payload = {
        caseId: selectedCase.id,
        accountId: selectedCase.primaryAccount,
        entityName: selectedCase.entityName,
        riskScore: selectedCase.riskScore,
        reportType: formReportType,
        filingAuthority: formAuthority,
        customNarrative: formNarrative || selectedCase.aiSummary || "Formal Suspicious Activity Report filed for regulatory review."
      };

      const created = await generateReport(payload);
      if (created) {
        setReports([created, ...reports]);
        setShowGenerateModal(false);
        setViewingReport(created);
        setFormNarrative("");
        setActionSuccessMsg(`Successfully drafted and queued ${created.reportType} (${created.id})`);
        setTimeout(() => setActionSuccessMsg(''), 4000);
      }
    } catch (err) {
      console.error("Error generating report:", err);
    } finally {
      setGenerating(false);
    }
  };

  const handleStatusAction = async (reportId, newStatus) => {
    setActionLoading(true);
    try {
      const res = await takeReportAction(reportId, newStatus);
      if (res && res.report) {
        const updatedList = reports.map(r => r.id === reportId ? { ...r, ...res.report, status: newStatus } : r);
        setReports(updatedList);
        if (viewingReport && viewingReport.id === reportId) {
          setViewingReport({ ...viewingReport, ...res.report, status: newStatus });
        }
        setActionSuccessMsg(`Report ${reportId} successfully updated to ${newStatus}`);
        setTimeout(() => setActionSuccessMsg(''), 3500);
      }
    } catch (err) {
      console.error("Error updating report status:", err);
    } finally {
      setActionLoading(false);
    }
  };

  const exportCSV = () => {
    const headers = ["Report ID", "Title", "Type", "Case ID", "Account ID", "Entity Name", "Status", "Jurisdiction", "Risk Score", "Filed Date"];
    const rows = filteredReports.map(r => [
      r.id || "",
      `"${(r.title || "").replace(/"/g, '""')}"`,
      `"${(r.reportType || "").replace(/"/g, '""')}"`,
      r.caseId || "",
      r.accountId || "",
      `"${(r.entityName || "").replace(/"/g, '""')}"`,
      r.status || "",
      `"${(r.jurisdiction || "").replace(/"/g, '""')}"`,
      r.riskScore || "",
      `"${r.createdAt || ""}"`
    ]);
    const csvContent = "data:text/csv;charset=utf-8," + [headers.join(","), ...rows.map(e => e.join(","))].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `Regulatory_Reports_Archive_${new Date().toISOString().slice(0,10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const exportJSONDossier = (report) => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(report, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `${report.id}_Dossier.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const filteredReports = reports.filter(r => {
    const s = searchTerm.toLowerCase();
    const matchesSearch = !searchTerm || 
      (r.id || '').toLowerCase().includes(s) ||
      (r.title || '').toLowerCase().includes(s) ||
      (r.entityName || '').toLowerCase().includes(s) ||
      (r.accountId || '').toLowerCase().includes(s) ||
      (r.jurisdiction || '').toLowerCase().includes(s);

    const matchesStatus = statusFilter === 'ALL' || r.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const totalFiled = reports.filter(r => r.status === 'FILED').length;
  const pendingApproval = reports.filter(r => r.status === 'PENDING_APPROVAL').length;
  const drafts = reports.filter(r => r.status === 'DRAFT').length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <span className="p-2 bg-purple-100 text-brand-purple rounded-lg">
              <FileText className="w-5 h-5" />
            </span>
            <h1 className="text-2xl font-bold text-gray-900">Regulatory Reporting & SAR Filing Studio</h1>
          </div>
          <p className="text-gray-500 mt-1 text-sm">
            Automated generation and submission of Suspicious Activity Reports (SAR/STR) to FIU-IND & regulatory authorities.
          </p>
        </div>

        <div className="flex items-center space-x-3">
          <button
            onClick={exportCSV}
            className="flex items-center space-x-1.5 px-3 py-2 border border-gray-300 rounded-lg text-sm font-medium hover:bg-gray-50 text-gray-700 transition-colors"
          >
            <Download className="w-4 h-4" />
            <span>Export Archive</span>
          </button>

          <button
            onClick={() => {
              if (cases.length > 0 && !formCaseId) {
                setFormCaseId(cases[0].id);
              }
              setShowGenerateModal(true);
            }}
            className="flex items-center space-x-1.5 px-4 py-2 bg-brand-purple text-white text-sm font-semibold rounded-lg hover:bg-indigo-600 transition-colors shadow-sm"
          >
            <Plus className="w-4 h-4" />
            <span>Draft New SAR / STR</span>
          </button>
        </div>
      </div>

      {actionSuccessMsg && (
        <div className="p-3 bg-emerald-50 text-emerald-800 text-xs font-semibold rounded-lg border border-emerald-200 flex items-center space-x-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          <span>{actionSuccessMsg}</span>
        </div>
      )}

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div 
          onClick={() => setStatusFilter('ALL')}
          className={`bg-white p-5 rounded-xl shadow-sm border cursor-pointer transition-all ${
            statusFilter === 'ALL' ? 'border-brand-purple ring-2 ring-brand-purple/20' : 'border-gray-200 hover:border-gray-300'
          }`}
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs uppercase font-semibold text-gray-500">Total Filings</span>
            <div className="p-2 bg-blue-50 text-blue-600 rounded-lg">
              <FileText className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-bold text-gray-900">{reports.length}</p>
          <p className="text-xs text-gray-400 mt-1">Generated Dossiers</p>
        </div>

        <div 
          onClick={() => setStatusFilter('FILED')}
          className={`bg-white p-5 rounded-xl shadow-sm border cursor-pointer transition-all ${
            statusFilter === 'FILED' ? 'border-green-500 ring-2 ring-green-500/20' : 'border-gray-200 hover:border-gray-300'
          }`}
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs uppercase font-semibold text-gray-500">Filed to FIU-IND</span>
            <div className="p-2 bg-green-50 text-green-600 rounded-lg">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-bold text-gray-900">{totalFiled}</p>
          <p className="text-xs text-emerald-600 font-semibold mt-1">100% Submission Adherence</p>
        </div>

        <div 
          onClick={() => setStatusFilter('PENDING_APPROVAL')}
          className={`bg-white p-5 rounded-xl shadow-sm border cursor-pointer transition-all ${
            statusFilter === 'PENDING_APPROVAL' ? 'border-amber-500 ring-2 ring-amber-500/20' : 'border-gray-200 hover:border-gray-300'
          }`}
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs uppercase font-semibold text-gray-500">Pending Review</span>
            <div className="p-2 bg-amber-50 text-amber-600 rounded-lg">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-bold text-gray-900">{pendingApproval}</p>
          <p className="text-xs text-amber-600 font-semibold mt-1">Awaiting MLRO Sign-off</p>
        </div>

        <div 
          onClick={() => setStatusFilter('DRAFT')}
          className={`bg-white p-5 rounded-xl shadow-sm border cursor-pointer transition-all ${
            statusFilter === 'DRAFT' ? 'border-purple-500 ring-2 ring-purple-500/20' : 'border-gray-200 hover:border-gray-300'
          }`}
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs uppercase font-semibold text-gray-500">Active Drafts</span>
            <div className="p-2 bg-purple-50 text-brand-purple rounded-lg">
              <AlertCircle className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-bold text-gray-900">{drafts}</p>
          <p className="text-xs text-gray-400 mt-1">Under Forensics Compilation</p>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200 flex flex-col md:flex-row justify-between items-center gap-4">
        <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
          <div className="relative flex-1 md:w-80">
            <Search className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
            <input
              type="text"
              placeholder="Search reports by ID, Entity, Account, Country..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-9 pr-4 py-2 border border-gray-200 rounded-lg text-sm w-full focus:outline-none focus:ring-2 focus:ring-brand-purple"
            />
          </div>

          <div className="flex items-center space-x-1 bg-gray-100 p-1 rounded-lg">
            {['ALL', 'FILED', 'PENDING_APPROVAL', 'DRAFT'].map((st) => (
              <button
                key={st}
                onClick={() => setStatusFilter(st)}
                className={`px-3 py-1 text-xs font-semibold rounded-md transition-all ${
                  statusFilter === st 
                    ? 'bg-white text-gray-900 shadow-sm' 
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                {st === 'ALL' ? 'All Filings' : st.replace('_', ' ')}
              </button>
            ))}
          </div>
        </div>

        <button
          onClick={loadData}
          className="p-2 text-gray-500 hover:text-brand-purple hover:bg-gray-50 rounded-lg transition-colors"
          title="Refresh reports"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
        </button>
      </div>

      {/* Reports Table */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50 text-gray-500 uppercase text-xs font-semibold">
              <tr>
                <th className="px-6 py-3.5">Report ID</th>
                <th className="px-6 py-3.5">Title & Subject</th>
                <th className="px-6 py-3.5">Account ID</th>
                <th className="px-6 py-3.5">Type</th>
                <th className="px-6 py-3.5">Status</th>
                <th className="px-6 py-3.5">Risk Rating</th>
                <th className="px-6 py-3.5">Created Date</th>
                <th className="px-6 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredReports.map((report) => (
                <tr 
                  key={report.id}
                  className="hover:bg-gray-50/80 transition-colors"
                >
                  <td className="px-6 py-4 font-mono font-bold text-brand-purple">
                    {report.id}
                  </td>
                  <td className="px-6 py-4">
                    <p className="font-semibold text-gray-900">{report.title}</p>
                    <p className="text-xs text-gray-500">{report.filingAuthority}</p>
                  </td>
                  <td className="px-6 py-4 font-mono text-gray-700 text-xs">
                    {report.accountId}
                  </td>
                  <td className="px-6 py-4">
                    <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-purple-50 text-brand-purple border border-purple-200">
                      {report.reportType?.split(' ')[0] || 'SAR'}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold ${
                      report.status === 'FILED' ? 'bg-green-100 text-green-800' :
                      report.status === 'PENDING_APPROVAL' ? 'bg-amber-100 text-amber-800' :
                      'bg-gray-100 text-gray-800'
                    }`}>
                      {report.status}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`px-2 py-0.5 rounded text-xs font-bold ${
                      (report.riskScore || 0) >= 80 ? 'bg-red-100 text-red-700' : 'bg-orange-100 text-orange-700'
                    }`}>
                      {report.riskScore || 50}/100
                    </span>
                  </td>
                  <td className="px-6 py-4 text-xs text-gray-500">
                    {report.createdAt}
                  </td>
                  <td className="px-6 py-4 text-right space-x-2">
                    <button
                      onClick={() => setViewingReport(report)}
                      className="px-3 py-1.5 bg-gray-100 hover:bg-brand-purple hover:text-white rounded-lg text-xs font-semibold transition-colors"
                    >
                      View Dossier
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filteredReports.length === 0 && (
            <div className="p-8 text-center text-gray-500 text-sm">
              No regulatory reports matching your filter criteria.
            </div>
          )}
        </div>
      </div>

      {/* Draft SAR Modal */}
      {showGenerateModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-xl w-full p-6 shadow-2xl space-y-4">
            <div className="flex justify-between items-center border-b border-gray-100 pb-3">
              <div className="flex items-center space-x-2">
                <FileText className="w-5 h-5 text-brand-purple" />
                <h3 className="text-lg font-bold text-gray-900">Draft Formal Regulatory Report</h3>
              </div>
              <button 
                onClick={() => setShowGenerateModal(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleGenerate} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
                  Target Case / Subject Entity
                </label>
                <select
                  value={formCaseId}
                  onChange={handleCaseChange}
                  className="w-full border border-gray-200 rounded-lg p-2.5 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-brand-purple"
                >
                  {cases.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.id} - {c.entityName} (Account: {c.primaryAccount}) - Risk: {c.riskScore}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Filing Category</label>
                  <select
                    value={formReportType}
                    onChange={(e) => setFormReportType(e.target.value)}
                    className="w-full border border-gray-200 rounded-lg p-2 text-xs font-medium"
                  >
                    <option value="SAR (Suspicious Activity Report)">SAR (Suspicious Activity Report)</option>
                    <option value="STR (Suspicious Transaction Report)">STR (Suspicious Transaction Report)</option>
                    <option value="EDD Dossier (Enhanced Due Diligence)">EDD Dossier</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Filing Authority</label>
                  <select
                    value={formAuthority}
                    onChange={(e) => setFormAuthority(e.target.value)}
                    className="w-full border border-gray-200 rounded-lg p-2 text-xs font-medium"
                  >
                    <option value="Financial Intelligence Unit (FIU-IND)">FIU-IND (India)</option>
                    <option value="Financial Crimes Enforcement Network (FinCEN)">FinCEN (USA)</option>
                    <option value="Monetary Authority of Singapore (MAS)">MAS (Singapore)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
                  Investigator Forensic Narrative & Summary
                </label>
                <textarea
                  rows={4}
                  value={formNarrative}
                  onChange={(e) => setFormNarrative(e.target.value)}
                  placeholder="Enter custom natural language forensic analysis or leave blank to auto-generate from ML data engine..."
                  className="w-full border border-gray-200 rounded-lg p-3 text-xs focus:outline-none focus:ring-2 focus:ring-brand-purple"
                ></textarea>
              </div>

              <div className="flex justify-end space-x-3 pt-3 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setShowGenerateModal(false)}
                  className="px-4 py-2 border border-gray-200 rounded-lg text-xs font-semibold text-gray-600 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={generating}
                  className="px-5 py-2 bg-brand-purple text-white rounded-lg text-xs font-bold hover:bg-indigo-600 transition-colors flex items-center space-x-1.5 shadow-sm disabled:opacity-50"
                >
                  <FileText className="w-3.5 h-3.5" />
                  <span>{generating ? 'Compiling Dossier...' : 'Generate & Queue Filing'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* View Full Dossier Modal */}
      {viewingReport && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-3xl w-full p-8 shadow-2xl max-h-[90vh] overflow-y-auto space-y-6">
            {/* Dossier Header */}
            <div className="flex justify-between items-start border-b-2 border-brand-purple pb-4">
              <div>
                <div className="flex items-center space-x-2">
                  <span className="px-2.5 py-0.5 bg-brand-purple text-white text-[11px] font-bold rounded">
                    FORMAL REGULATORY FILING
                  </span>
                  <span className="font-mono text-xs text-gray-500 font-bold">{viewingReport.id}</span>
                </div>
                <h2 className="text-xl font-bold text-gray-900 mt-1">{viewingReport.title}</h2>
                <p className="text-xs text-gray-500">Submitted To: {viewingReport.filingAuthority}</p>
              </div>
              <button 
                onClick={() => setViewingReport(null)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            {/* Subject Summary Box */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 p-4 bg-gray-50 rounded-xl border border-gray-200 text-xs">
              <div>
                <span className="text-gray-500 block font-semibold">Subject Entity:</span>
                <strong className="text-gray-900">{viewingReport.entityName}</strong>
              </div>
              <div>
                <span className="text-gray-500 block font-semibold">Primary Account:</span>
                <strong className="font-mono text-gray-900">{viewingReport.accountId}</strong>
              </div>
              <div>
                <span className="text-gray-500 block font-semibold">Risk Rating:</span>
                <span className="font-bold text-red-600">{viewingReport.riskScore}/100 ({viewingReport.riskLevel || 'HIGH'})</span>
              </div>
              <div>
                <span className="text-gray-500 block font-semibold">Estimated Volume:</span>
                <strong className="text-brand-purple font-bold">{viewingReport.estimatedVolume || '₹38,500,000'}</strong>
              </div>
            </div>

            {/* Regulatory Status Control Panel */}
            <div className="p-4 bg-purple-50/60 border border-purple-200 rounded-xl flex flex-col md:flex-row justify-between items-start md:items-center gap-3">
              <div>
                <span className="text-xs font-bold text-gray-700 uppercase block">Current Dossier Status</span>
                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold mt-1 ${
                  viewingReport.status === 'FILED' ? 'bg-green-100 text-green-800' :
                  viewingReport.status === 'PENDING_APPROVAL' ? 'bg-amber-100 text-amber-800' :
                  'bg-gray-100 text-gray-800'
                }`}>
                  {viewingReport.status}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {viewingReport.status !== 'FILED' && (
                  <button
                    disabled={actionLoading}
                    onClick={() => handleStatusAction(viewingReport.id, 'FILED')}
                    className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold flex items-center space-x-1 transition-colors shadow-sm disabled:opacity-50"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>Approve & Transmit to FIU</span>
                  </button>
                )}

                {viewingReport.status === 'DRAFT' && (
                  <button
                    disabled={actionLoading}
                    onClick={() => handleStatusAction(viewingReport.id, 'PENDING_APPROVAL')}
                    className="px-3 py-1.5 bg-amber-500 hover:bg-amber-600 text-white rounded-lg text-xs font-bold flex items-center space-x-1 transition-colors shadow-sm disabled:opacity-50"
                  >
                    <Clock className="w-3.5 h-3.5" />
                    <span>Submit for MLRO Review</span>
                  </button>
                )}

                <button
                  onClick={() => exportJSONDossier(viewingReport)}
                  className="px-3 py-1.5 border border-gray-300 bg-white hover:bg-gray-50 text-gray-700 rounded-lg text-xs font-semibold flex items-center space-x-1 transition-colors"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download JSON</span>
                </button>
              </div>
            </div>

            {/* Indicators */}
            <div>
              <h4 className="text-xs font-bold text-gray-700 uppercase mb-2">Detected AML Violation Flags</h4>
              <div className="flex flex-wrap gap-2">
                {(viewingReport.indicators && viewingReport.indicators.length > 0) ? (
                  viewingReport.indicators.map((ind, i) => (
                    <span key={i} className="px-2.5 py-1 bg-red-50 text-red-700 border border-red-200 rounded-md text-xs font-semibold">
                      {ind}
                    </span>
                  ))
                ) : (
                  <span className="px-2.5 py-1 bg-gray-50 text-gray-600 border border-gray-200 rounded-md text-xs">
                    Multi-factor threshold deviation flagged
                  </span>
                )}
              </div>
            </div>

            {/* Forensic Narrative */}
            <div>
              <h4 className="text-xs font-bold text-gray-700 uppercase mb-2">Detailed Forensic Analysis</h4>
              <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl text-xs text-gray-800 whitespace-pre-line leading-relaxed font-sans">
                {viewingReport.narrative || "Formal Suspicious Activity Report filed for regulatory review."}
              </div>
            </div>

            {/* Sign-off Actions */}
            <div className="flex justify-between items-center pt-4 border-t border-gray-200">
              <div className="text-xs text-gray-500">
                Filed by: <strong>{viewingReport.filedBy || 'Senior AML Analyst'}</strong> on {viewingReport.createdAt}
              </div>
              <div className="flex space-x-3">
                <button
                  onClick={() => window.print()}
                  className="px-4 py-2 border border-gray-300 rounded-lg text-xs font-semibold text-gray-700 hover:bg-gray-50 flex items-center space-x-1.5"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>Print Dossier</span>
                </button>
                <button
                  onClick={() => setViewingReport(null)}
                  className="px-5 py-2 bg-brand-purple text-white rounded-lg text-xs font-bold hover:bg-indigo-600 transition-colors"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
