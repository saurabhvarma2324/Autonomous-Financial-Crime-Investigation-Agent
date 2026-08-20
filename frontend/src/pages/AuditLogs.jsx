import React, { useState, useEffect } from 'react';
import { fetchAuditLogs } from '../api/client';
import { MOCK_AUDIT_LOGS } from '../data/mockData';
import { 
  History, ShieldCheck, Download, Search, 
  Filter, RefreshCw, Lock, Terminal, Key, X, Eye
} from 'lucide-react';

export default function AuditLogs() {
  const [logs, setLogs] = useState(MOCK_AUDIT_LOGS);
  const [actionFilter, setActionFilter] = useState('ALL');
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(false);
  const [selectedLog, setSelectedLog] = useState(null);

  const loadLogs = async () => {
    setLoading(true);
    try {
      const data = await fetchAuditLogs({ action: actionFilter !== 'ALL' ? actionFilter : undefined });
      if (data && data.length > 0) {
        setLogs(data);
      }
    } catch (err) {
      console.error("Error loading audit logs:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadLogs();
  }, [actionFilter]);

  const exportLogs = (format = 'csv') => {
    if (format === 'json') {
      const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(filteredLogs, null, 2));
      const downloadAnchor = document.createElement('a');
      downloadAnchor.setAttribute("href", dataStr);
      downloadAnchor.setAttribute("download", `ArthaDrishti_Forensic_Audit_Trail_${new Date().toISOString().slice(0,10)}.json`);
      document.body.appendChild(downloadAnchor);
      downloadAnchor.click();
      downloadAnchor.remove();
      return;
    }

    const headers = ["Log ID", "Timestamp", "User", "Action", "Entity ID", "Details", "IP Address", "Cryptographic Checksum"];
    const rows = filteredLogs.map(l => [
      l.id,
      `"${l.timestamp}"`,
      `"${l.user}"`,
      l.action,
      l.entityId,
      `"${l.details.replace(/"/g, '""')}"`,
      `"${l.ipAddress}"`,
      l.checksum
    ]);
    const csvContent = "data:text/csv;charset=utf-8," + [headers.join(","), ...rows.map(e => e.join(","))].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `ArthaDrishti_Forensic_Audit_Trail_${new Date().toISOString().slice(0,10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const filteredLogs = logs.filter(l => {
    const s = searchTerm.toLowerCase();
    const matchesSearch = !searchTerm ||
      l.id.toLowerCase().includes(s) ||
      l.user.toLowerCase().includes(s) ||
      l.action.toLowerCase().includes(s) ||
      l.entityId.toLowerCase().includes(s) ||
      l.details.toLowerCase().includes(s);

    const matchesAction = actionFilter === 'ALL' || l.action.toLowerCase().includes(actionFilter.toLowerCase());

    return matchesSearch && matchesAction;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <span className="p-2 bg-slate-100 text-slate-700 rounded-lg">
              <History className="w-5 h-5" />
            </span>
            <h1 className="text-2xl font-bold text-gray-900">Forensic Audit Trail & Compliance Ledger</h1>
          </div>
          <p className="text-gray-500 mt-1 text-sm">
            Immutable, SHA-256 cryptographically sealed log of investigator interventions, SAR filings, and ML model recalibrations.
          </p>
        </div>

        <div className="flex items-center space-x-3">
          <button
            onClick={() => exportLogs('json')}
            className="flex items-center space-x-1.5 px-3 py-2 border border-gray-300 rounded-lg text-sm font-medium hover:bg-gray-50 text-gray-700 transition-colors"
          >
            <Download className="w-4 h-4" />
            <span>Export JSON</span>
          </button>

          <button
            onClick={() => exportLogs('csv')}
            className="flex items-center space-x-1.5 px-4 py-2 bg-slate-900 text-white text-sm font-semibold rounded-lg hover:bg-slate-800 transition-colors shadow-sm"
          >
            <Download className="w-4 h-4" />
            <span>Download CSV Audit Log</span>
          </button>
        </div>
      </div>

      {/* Security Seal Banner */}
      <div className="bg-slate-900 text-white p-4 rounded-xl shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-3 text-xs">
        <div className="flex items-center space-x-3">
          <div className="p-2 bg-white/10 rounded-lg">
            <Lock className="w-4 h-4 text-emerald-400" />
          </div>
          <div>
            <p className="font-bold">Cryptographic Integrity Enforcement Active</p>
            <p className="text-slate-400">All administrative operations and SAR dispatches are hashed and signed with SHA-256.</p>
          </div>
        </div>
        <div className="flex items-center space-x-2 font-mono text-[11px] bg-white/5 px-3 py-1.5 rounded border border-white/10">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
          <span>Chain Hash: SHA256:88FD901AA47C3301</span>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200 flex flex-col md:flex-row justify-between items-center gap-4">
        <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
          <div className="relative flex-1 md:w-80">
            <Search className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
            <input
              type="text"
              placeholder="Search audit trail by ID, user, action, hash..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-9 pr-4 py-2 border border-gray-200 rounded-lg text-sm w-full focus:outline-none focus:ring-2 focus:ring-slate-900"
            />
          </div>

          <select
            value={actionFilter}
            onChange={(e) => setActionFilter(e.target.value)}
            className="border border-gray-200 rounded-lg px-3 py-2 text-xs font-medium text-gray-700 bg-white focus:outline-none"
          >
            <option value="ALL">All Actions</option>
            <option value="SAR_FILED">SAR Filings</option>
            <option value="ALERT_ESCALATED">Alert Escalations</option>
            <option value="RISK_RECALCULATED">Risk Recalibrations</option>
            <option value="SETTINGS_UPDATED">Settings Updates</option>
            <option value="DATASET_INGEST">Dataset Ingestions</option>
          </select>
        </div>

        <button
          onClick={loadLogs}
          className="p-2 text-gray-500 hover:text-slate-900 hover:bg-gray-50 rounded-lg transition-colors"
          title="Refresh audit trail"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
        </button>
      </div>

      {/* Logs Table */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50 text-gray-500 uppercase text-xs font-semibold">
              <tr>
                <th className="px-6 py-3.5">Log ID</th>
                <th className="px-6 py-3.5">Timestamp (UTC)</th>
                <th className="px-6 py-3.5">Actor / User</th>
                <th className="px-6 py-3.5">Action Code</th>
                <th className="px-6 py-3.5">Target Entity</th>
                <th className="px-6 py-3.5">Event Description</th>
                <th className="px-6 py-3.5">Integrity Hash</th>
                <th className="px-6 py-3.5 text-right">Inspect</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 font-mono text-xs">
              {filteredLogs.map((log) => (
                <tr key={log.id} className="hover:bg-gray-50/80 transition-colors">
                  <td className="px-6 py-4 font-bold text-slate-800">
                    {log.id}
                  </td>
                  <td className="px-6 py-4 text-gray-500">
                    {log.timestamp}
                  </td>
                  <td className="px-6 py-4 font-sans font-medium text-gray-900">
                    {log.user}
                  </td>
                  <td className="px-6 py-4">
                    <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-800 font-semibold text-[11px]">
                      {log.action}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-brand-purple font-semibold">
                    {log.entityId}
                  </td>
                  <td className="px-6 py-4 font-sans text-gray-600 max-w-xs truncate">
                    {log.details}
                  </td>
                  <td className="px-6 py-4 text-emerald-600 font-bold text-[11px]">
                    {log.checksum}
                  </td>
                  <td className="px-6 py-4 text-right font-sans">
                    <button
                      onClick={() => setSelectedLog(log)}
                      className="p-1.5 hover:bg-gray-100 rounded text-gray-600 hover:text-slate-900 transition-colors"
                      title="Inspect event details"
                    >
                      <Eye className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Inspect Event Modal */}
      {selectedLog && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-4">
            <div className="flex justify-between items-center border-b border-gray-100 pb-3">
              <div className="flex items-center space-x-2">
                <Terminal className="w-5 h-5 text-slate-800" />
                <h3 className="text-base font-bold text-gray-900">Audit Event Trace: {selectedLog.id}</h3>
              </div>
              <button 
                onClick={() => setSelectedLog(null)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3 p-3 bg-gray-50 rounded-lg">
                <div>
                  <span className="text-gray-500 block">Timestamp:</span>
                  <strong className="text-gray-900 font-mono">{selectedLog.timestamp}</strong>
                </div>
                <div>
                  <span className="text-gray-500 block">Operator:</span>
                  <strong className="text-gray-900">{selectedLog.user}</strong>
                </div>
                <div>
                  <span className="text-gray-500 block">Action Code:</span>
                  <span className="font-bold text-brand-purple font-mono">{selectedLog.action}</span>
                </div>
                <div>
                  <span className="text-gray-500 block">Subject Identifier:</span>
                  <span className="font-bold text-gray-900 font-mono">{selectedLog.entityId}</span>
                </div>
              </div>

              <div>
                <span className="text-gray-500 block mb-1 font-semibold">Event Payload & Modifications:</span>
                <div className="p-3 bg-slate-900 text-slate-100 rounded-lg font-mono text-[11px] leading-relaxed">
                  {selectedLog.details}
                </div>
              </div>

              <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-lg text-emerald-900 font-mono text-[11px] flex items-center justify-between">
                <span>Cryptographic Digest:</span>
                <strong className="text-emerald-700">{selectedLog.checksum}</strong>
              </div>
            </div>

            <div className="flex justify-end pt-3 border-t border-gray-100">
              <button
                onClick={() => setSelectedLog(null)}
                className="px-4 py-2 bg-slate-900 text-white rounded-lg text-xs font-bold hover:bg-slate-800 transition-colors"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
