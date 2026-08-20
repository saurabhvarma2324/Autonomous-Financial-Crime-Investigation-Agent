import React, { useState, useEffect } from 'react';
import { MOCK_CASES } from '../data/mockData';
import { fetchCases } from '../api/client';
import { useNavigate } from 'react-router-dom';
import { 
  Search, RotateCw, Download, Plus, User, 
  ChevronDown, AlertOctagon, X, CheckCircle 
} from 'lucide-react';

export default function Cases() {
  const navigate = useNavigate();
  const [cases, setCases] = useState(MOCK_CASES);
  const [searchTerm, setSearchTerm] = useState('');
  const [riskFilter, setRiskFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newCase, setNewCase] = useState({
    entityName: '',
    primaryAccount: '',
    riskScore: 85,
    riskLevel: 'HIGH',
    status: 'New',
    assignedInvestigator: 'Demo Investigator',
    transactionsCount: 25
  });

  const loadCases = async () => {
    setLoading(true);
    try {
      const params = { limit: 150 };
      if (riskFilter !== 'ALL') params.risk_level = riskFilter;
      if (statusFilter !== 'ALL') params.status = statusFilter;
      
      const data = await fetchCases(params);
      if (data && data.length > 0) {
        setCases(data);
      }
    } catch (err) {
      console.error("Error fetching cases:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCases();
  }, [riskFilter, statusFilter]);

  const filteredCases = cases.filter(c => {
    const s = searchTerm.toLowerCase();
    const matchesSearch = 
      searchTerm === '' ||
      c.id.toLowerCase().includes(s) ||
      (c.primaryAccount && c.primaryAccount.toLowerCase().includes(s)) ||
      (c.entityName && c.entityName.toLowerCase().includes(s)) ||
      (c.assignedInvestigator && c.assignedInvestigator.toLowerCase().includes(s));

    const matchesRisk = riskFilter === 'ALL' || c.riskLevel === riskFilter;
    const matchesStatus = statusFilter === 'ALL' || c.status === statusFilter;

    return matchesSearch && matchesRisk && matchesStatus;
  });

  const exportDossiers = () => {
    const headers = ["Case ID", "Entity Name", "Account ID", "Risk Score", "Risk Level", "Transactions", "Investigator", "Status"];
    const rows = filteredCases.map(c => [
      c.id,
      `"${c.entityName || ''}"`,
      c.primaryAccount,
      `${c.riskScore}/100`,
      c.riskLevel,
      `${c.transactionsCount || 20} txs`,
      `"${c.assignedInvestigator || 'Demo Investigator'}"`,
      c.status
    ]);
    const csvContent = "data:text/csv;charset=utf-8," + [headers.join(","), ...rows.map(e => e.join(","))].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `Investigation_Cases_Export_${new Date().toISOString().slice(0,10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleCreateCase = (e) => {
    e.preventDefault();
    const created = {
      id: `CASE-${1040 + cases.length + 1}`,
      entityName: newCase.entityName || 'Commercial Partner Entity',
      primaryAccount: newCase.primaryAccount || `ACC-${Math.floor(10000 + Math.random() * 90000)}`,
      riskScore: Number(newCase.riskScore),
      riskLevel: newCase.riskLevel,
      status: newCase.status,
      assignedInvestigator: newCase.assignedInvestigator,
      transactionsCount: Number(newCase.transactionsCount) || 20,
      country: 'India',
      occupation: 'Commercial Account',
      kycScore: 25,
      complaintScore: 30,
      networkScore: 25,
      indicators: ["User Created Investigation Dossier"],
      complaintsCount: 1,
      connectedAccountsCount: 3,
      createdAt: new Date().toISOString(),
      aiSummary: `Manual investigation case initialized for ${newCase.entityName}.`
    };

    setCases([created, ...cases]);
    setShowCreateModal(false);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Investigation Cases</h1>
          <p className="text-gray-500 text-sm mt-0.5">
            Manage active dossiers, filter by severity indices, and assign human review workflows.
          </p>
        </div>
        <div className="flex items-center space-x-3 w-full md:w-auto">
          <button 
            onClick={exportDossiers}
            className="flex items-center space-x-1.5 px-3.5 py-2 border border-gray-200 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 bg-white transition-colors shadow-sm"
          >
            <Download className="w-4 h-4 text-gray-500" />
            <span>Export Dossiers</span>
          </button>
          <button 
            onClick={() => setShowCreateModal(true)}
            className="flex items-center space-x-1.5 px-4 py-2 bg-[#4f46e5] text-white rounded-lg text-sm font-medium hover:bg-[#4338ca] transition-colors shadow-sm"
          >
            <Plus className="w-4 h-4" />
            <span>Create Case</span>
          </button>
        </div>
      </div>

      {/* Search & Filters Bar */}
      <div className="bg-white p-3.5 rounded-xl shadow-sm border border-gray-100 flex flex-col md:flex-row gap-3 items-center justify-between">
        <div className="relative w-full md:w-96">
          <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-3" />
          <input 
            type="text"
            placeholder="Search by Case ID, Entity Name, Account..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#4f46e5]/20 focus:border-[#4f46e5] bg-gray-50/50"
          />
        </div>

        <div className="flex items-center space-x-3 w-full md:w-auto">
          <div className="relative">
            <select 
              value={statusFilter} 
              onChange={(e) => setStatusFilter(e.target.value)}
              className="text-sm border border-gray-200 rounded-lg px-3 py-2 pr-8 bg-white text-gray-700 focus:outline-none focus:border-[#4f46e5] appearance-none cursor-pointer"
            >
              <option value="ALL">All Statuses</option>
              <option value="Under Investigation">Under Investigation</option>
              <option value="New">New</option>
              <option value="Escalated">Escalated</option>
              <option value="Resolved">Resolved</option>
            </select>
            <ChevronDown className="w-3.5 h-3.5 text-gray-400 absolute right-2.5 top-3 pointer-events-none" />
          </div>

          <div className="relative">
            <select 
              value={riskFilter} 
              onChange={(e) => setRiskFilter(e.target.value)}
              className="text-sm border border-gray-200 rounded-lg px-3 py-2 pr-8 bg-white text-gray-700 focus:outline-none focus:border-[#4f46e5] appearance-none cursor-pointer"
            >
              <option value="ALL">All Risk Levels</option>
              <option value="CRITICAL">Critical Risk</option>
              <option value="HIGH">High Risk</option>
              <option value="MEDIUM">Medium Risk</option>
              <option value="LOW">Low Risk</option>
            </select>
            <ChevronDown className="w-3.5 h-3.5 text-gray-400 absolute right-2.5 top-3 pointer-events-none" />
          </div>

          <button 
            onClick={loadCases}
            title="Refresh Cases"
            className="p-2 border border-gray-200 rounded-lg text-gray-500 hover:bg-gray-50 transition-colors bg-white"
          >
            <RotateCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* Cases Table */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50 text-gray-500 text-xs font-semibold border-b border-gray-100">
              <tr>
                <th className="px-6 py-4 font-semibold">Case ID</th>
                <th className="px-6 py-4 font-semibold">Primary Account / Entity</th>
                <th className="px-6 py-4 font-semibold">Risk Score</th>
                <th className="px-6 py-4 font-semibold">Risk Level</th>
                <th className="px-6 py-4 font-semibold">Transactions</th>
                <th className="px-6 py-4 font-semibold">Investigator</th>
                <th className="px-6 py-4 font-semibold">Status</th>
                <th className="px-6 py-4 font-semibold text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredCases.length > 0 ? (
                filteredCases.map((c) => (
                  <tr 
                    key={c.id} 
                    className="hover:bg-gray-50/80 transition-colors"
                  >
                    {/* Case ID */}
                    <td className="px-6 py-4 font-mono font-semibold text-[#4f46e5] whitespace-nowrap">
                      {c.id}
                    </td>

                    {/* Primary Account / Entity */}
                    <td className="px-6 py-4">
                      <div className="font-semibold text-gray-900 leading-tight">
                        {c.entityName || 'Commercial Entity'}
                      </div>
                      <div className="font-mono text-xs text-gray-400 mt-0.5">
                        {c.primaryAccount}
                      </div>
                    </td>

                    {/* Risk Score */}
                    <td className="px-6 py-4 whitespace-nowrap font-bold text-gray-900">
                      {c.riskScore}/100
                    </td>

                    {/* Risk Level Badge with Dot */}
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold border ${
                        c.riskLevel === 'CRITICAL' 
                          ? 'bg-rose-50 text-rose-700 border-rose-200' 
                          : c.riskLevel === 'HIGH' 
                          ? 'bg-red-50 text-red-600 border-red-200' 
                          : c.riskLevel === 'MEDIUM' 
                          ? 'bg-amber-50 text-amber-700 border-amber-200' 
                          : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                      }`}>
                        <span className={`w-1.5 h-1.5 rounded-full mr-1.5 ${
                          c.riskLevel === 'CRITICAL' ? 'bg-rose-500' :
                          c.riskLevel === 'HIGH' ? 'bg-red-500' :
                          c.riskLevel === 'MEDIUM' ? 'bg-amber-500' :
                          'bg-emerald-500'
                        }`} />
                        {c.riskLevel} RISK
                      </span>
                    </td>

                    {/* Transactions Count */}
                    <td className="px-6 py-4 text-gray-500 whitespace-nowrap text-sm">
                      {c.transactionsCount || 24} txs
                    </td>

                    {/* Assigned Investigator */}
                    <td className="px-6 py-4 text-gray-700 whitespace-nowrap text-sm">
                      <div className="flex items-center space-x-1.5">
                        <User className="w-3.5 h-3.5 text-gray-400" />
                        <span>{c.assignedInvestigator || 'Demo Investigator'}</span>
                      </div>
                    </td>

                    {/* Status */}
                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                      <span className={`font-medium ${
                        c.status === 'Escalated' ? 'text-red-600' :
                        c.status === 'Under Investigation' ? 'text-[#4f46e5]' :
                        c.status === 'Resolved' ? 'text-emerald-600' :
                        'text-blue-600'
                      }`}>
                        {c.status}
                      </span>
                    </td>

                    {/* Action */}
                    <td className="px-6 py-4 text-right whitespace-nowrap">
                      <button
                        onClick={() => navigate(`/cases/${c.id}`)}
                        className="text-[#4f46e5] font-semibold text-sm hover:underline hover:text-[#4338ca] transition-colors"
                      >
                        Investigate
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="8" className="text-center py-12 text-gray-400">
                    <AlertOctagon className="w-8 h-8 mx-auto mb-2 opacity-50" />
                    No cases match the selected filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create Case Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl border border-gray-100 animate-in fade-in zoom-in-95">
            <div className="flex justify-between items-center border-b border-gray-100 pb-3">
              <h3 className="text-lg font-bold text-gray-900">Create Investigation Case</h3>
              <button 
                onClick={() => setShowCreateModal(false)}
                className="p-1 text-gray-400 hover:text-gray-700 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateCase} className="space-y-4 text-sm">
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Entity Name</label>
                <input 
                  type="text" 
                  required
                  placeholder="e.g. Apex Global Logistics Pvt Ltd"
                  value={newCase.entityName}
                  onChange={(e) => setNewCase({ ...newCase, entityName: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:border-[#4f46e5]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Account ID</label>
                <input 
                  type="text" 
                  placeholder="e.g. ACC-10082"
                  value={newCase.primaryAccount}
                  onChange={(e) => setNewCase({ ...newCase, primaryAccount: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:border-[#4f46e5]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Risk Score</label>
                  <input 
                    type="number" 
                    min="1" 
                    max="100"
                    value={newCase.riskScore}
                    onChange={(e) => setNewCase({ ...newCase, riskScore: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:border-[#4f46e5]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Risk Level</label>
                  <select 
                    value={newCase.riskLevel}
                    onChange={(e) => setNewCase({ ...newCase, riskLevel: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:border-[#4f46e5] bg-white"
                  >
                    <option value="CRITICAL">CRITICAL</option>
                    <option value="HIGH">HIGH</option>
                    <option value="MEDIUM">MEDIUM</option>
                    <option value="LOW">LOW</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Status</label>
                  <select 
                    value={newCase.status}
                    onChange={(e) => setNewCase({ ...newCase, status: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:border-[#4f46e5] bg-white"
                  >
                    <option value="New">New</option>
                    <option value="Under Investigation">Under Investigation</option>
                    <option value="Escalated">Escalated</option>
                    <option value="Resolved">Resolved</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Investigator</label>
                  <input 
                    type="text" 
                    value={newCase.assignedInvestigator}
                    onChange={(e) => setNewCase({ ...newCase, assignedInvestigator: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:border-[#4f46e5]"
                  />
                </div>
              </div>

              <div className="flex justify-end space-x-2 pt-2 border-t border-gray-100">
                <button 
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-4 py-2 border border-gray-200 rounded-lg text-gray-600 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  className="px-4 py-2 bg-[#4f46e5] text-white rounded-lg font-medium hover:bg-[#4338ca]"
                >
                  Save Dossier
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
