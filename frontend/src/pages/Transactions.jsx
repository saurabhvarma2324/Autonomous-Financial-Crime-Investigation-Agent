import React, { useState, useEffect } from 'react';
import { MOCK_TRANSACTIONS, MOCK_TRANSACTION_STATS } from '../data/mockData';
import { fetchTransactions, fetchTransactionStats } from '../api/client';
import { useNavigate } from 'react-router-dom';
import { 
  Activity, Search, Filter, RefreshCw, ArrowRight, ShieldAlert, 
  Globe, DollarSign, TrendingUp, AlertTriangle, ExternalLink, X
} from 'lucide-react';

export default function Transactions() {
  const navigate = useNavigate();
  const [transactions, setTransactions] = useState(MOCK_TRANSACTIONS);
  const [stats, setStats] = useState(MOCK_TRANSACTION_STATS);
  const [searchTerm, setSearchTerm] = useState('');
  const [riskFilter, setRiskFilter] = useState('ALL');
  const [channelFilter, setChannelFilter] = useState('ALL');
  const [loading, setLoading] = useState(true);
  const [selectedTxn, setSelectedTxn] = useState(null);

  const loadData = async () => {
    setLoading(true);
    try {
      const params = { limit: 200 };
      if (riskFilter !== 'ALL') params.risk_level = riskFilter;
      if (channelFilter !== 'ALL') params.txn_type = channelFilter;

      const [txnsData, statsData] = await Promise.all([
        fetchTransactions(params),
        fetchTransactionStats()
      ]);

      if (txnsData && txnsData.length > 0) {
        setTransactions(txnsData);
      }
      if (statsData) {
        setStats(statsData);
      }
    } catch (err) {
      console.error("Error loading transactions:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [riskFilter, channelFilter]);

  const filteredTxns = transactions.filter(t => {
    if (!searchTerm) return true;
    const s = searchTerm.toLowerCase();
    return (
      t.id.toLowerCase().includes(s) ||
      t.sender.toLowerCase().includes(s) ||
      t.receiver.toLowerCase().includes(s) ||
      (t.senderName && t.senderName.toLowerCase().includes(s)) ||
      (t.receiverName && t.receiverName.toLowerCase().includes(s)) ||
      (t.flag && t.flag.toLowerCase().includes(s))
    );
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Transaction Surveillance & Fund Flows</h1>
          <p className="text-gray-500 mt-1">Real-time ledger analysis, high-velocity layering detection, and cross-border telemetry.</p>
        </div>
        <div className="flex items-center space-x-3">
          <button 
            onClick={loadData}
            className="flex items-center space-x-1.5 px-3 py-2 border border-gray-300 rounded-lg text-sm font-medium hover:bg-gray-50 text-gray-700 transition-colors"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh Ledger</span>
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-100">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs uppercase font-semibold text-gray-500">Monitored Volume</span>
            <div className="p-2 bg-purple-50 text-brand-purple rounded-lg">
              <DollarSign className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-bold text-gray-900">{stats.totalVolumeFormatted || '₹48,920,400.00'}</p>
          <p className="text-xs text-gray-400 mt-1">{stats.totalTransactionsCount || 350} Transactions Processed</p>
        </div>

        <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-100">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs uppercase font-semibold text-gray-500">High Risk Transfers</span>
            <div className="p-2 bg-red-50 text-red-600 rounded-lg">
              <ShieldAlert className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-bold text-red-600">{stats.flaggedHighRiskCount || 84}</p>
          <p className="text-xs text-gray-400 mt-1">Requiring Analyst Review</p>
        </div>

        <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-100">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs uppercase font-semibold text-gray-500">Cross-Border Wires</span>
            <div className="p-2 bg-blue-50 text-blue-600 rounded-lg">
              <Globe className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-bold text-gray-900">{stats.crossBorderCount || 52}</p>
          <p className="text-xs text-gray-400 mt-1">Multi-Jurisdiction Routing</p>
        </div>

        <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-100">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs uppercase font-semibold text-gray-500">Average Transfer</span>
            <div className="p-2 bg-emerald-50 text-emerald-600 rounded-lg">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-bold text-gray-900">{stats.averageAmount || '₹139,772.50'}</p>
          <p className="text-xs text-gray-400 mt-1">Mean Clearing Size</p>
        </div>
      </div>

      {/* Filters & Search */}
      <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="relative w-full md:w-96">
          <Search className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
          <input 
            type="text"
            placeholder="Search Txn ID, Account, Entity, or Flag..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-purple/20 focus:border-brand-purple"
          />
        </div>

        <div className="flex items-center space-x-3 w-full md:w-auto">
          <div className="flex items-center space-x-2">
            <span className="text-xs font-semibold text-gray-500 uppercase">Risk:</span>
            <select 
              value={riskFilter} 
              onChange={(e) => setRiskFilter(e.target.value)}
              className="text-sm border border-gray-200 rounded-lg px-3 py-2 bg-white text-gray-700 focus:outline-none focus:border-brand-purple"
            >
              <option value="ALL">All Risk Tiers</option>
              <option value="CRITICAL">Critical</option>
              <option value="HIGH">High</option>
              <option value="MEDIUM">Medium</option>
              <option value="LOW">Low</option>
            </select>
          </div>

          <div className="flex items-center space-x-2">
            <span className="text-xs font-semibold text-gray-500 uppercase">Channel:</span>
            <select 
              value={channelFilter} 
              onChange={(e) => setChannelFilter(e.target.value)}
              className="text-sm border border-gray-200 rounded-lg px-3 py-2 bg-white text-gray-700 focus:outline-none focus:border-brand-purple"
            >
              <option value="ALL">All Channels</option>
              <option value="CROSS_BORDER">Cross-Border</option>
              <option value="RTGS">RTGS</option>
              <option value="NEFT">NEFT</option>
              <option value="IMPS">IMPS</option>
            </select>
          </div>
        </div>
      </div>

      {/* Transactions Table */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50 text-gray-500 uppercase text-xs font-semibold">
              <tr>
                <th className="px-6 py-4">Transaction ID</th>
                <th className="px-6 py-4">Timestamp</th>
                <th className="px-6 py-4">Origin Entity (Sender)</th>
                <th className="px-2 py-4 text-center">Flow</th>
                <th className="px-6 py-4">Beneficiary (Receiver)</th>
                <th className="px-6 py-4">Amount</th>
                <th className="px-6 py-4">Channel</th>
                <th className="px-6 py-4">Risk Rating</th>
                <th className="px-6 py-4">Anomaly Flag</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredTxns.length > 0 ? (
                filteredTxns.map((t) => (
                  <tr 
                    key={t.id} 
                    className="hover:bg-gray-50 cursor-pointer transition-colors"
                    onClick={() => setSelectedTxn(t)}
                  >
                    <td className="px-6 py-4 font-mono font-semibold text-brand-purple whitespace-nowrap">
                      {t.id}
                    </td>
                    <td className="px-6 py-4 text-gray-500 text-xs whitespace-nowrap">
                      {new Date(t.timestamp).toLocaleDateString()} {new Date(t.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </td>
                    <td className="px-6 py-4">
                      <div className="font-mono text-xs font-medium text-gray-900">{t.sender}</div>
                      <div className="text-xs text-gray-500">{t.senderName} ({t.senderCountry || 'India'})</div>
                    </td>
                    <td className="px-2 py-4 text-center text-gray-400">
                      <ArrowRight className="w-4 h-4 mx-auto text-brand-purple/70" />
                    </td>
                    <td className="px-6 py-4">
                      <div className="font-mono text-xs font-medium text-gray-900">{t.receiver}</div>
                      <div className="text-xs text-gray-500">{t.receiverName} ({t.receiverCountry || 'India'})</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap font-semibold text-gray-900">
                      {t.formattedAmount || `₹${Number(t.amount).toLocaleString('en-IN', { minimumFractionDigits: 2 })}`}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${
                        t.type === 'CROSS_BORDER' ? 'bg-indigo-50 text-indigo-700 border border-indigo-200' :
                        t.type === 'RTGS' ? 'bg-blue-50 text-blue-700 border border-blue-200' :
                        'bg-gray-100 text-gray-700'
                      }`}>
                        {t.type}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center space-x-1.5">
                        <span className={`px-2 py-0.5 rounded text-xs font-bold ${
                          t.riskLevel === 'CRITICAL' ? 'bg-red-100 text-red-800' :
                          t.riskLevel === 'HIGH' ? 'bg-orange-100 text-orange-800' :
                          t.riskLevel === 'MEDIUM' ? 'bg-yellow-100 text-yellow-800' :
                          'bg-green-100 text-green-800'
                        }`}>
                          {t.riskScore} - {t.riskLevel}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-xs text-gray-600 max-w-xs truncate">
                      {t.flag}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="9" className="text-center py-12 text-gray-400">
                    <Activity className="w-8 h-8 mx-auto mb-2 opacity-50" />
                    No transactions match the selected filter criteria.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Transaction Details Modal */}
      {selectedTxn && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-xl w-full p-6 space-y-6 shadow-2xl border border-gray-100 animate-in fade-in zoom-in-95">
            <div className="flex justify-between items-start border-b border-gray-100 pb-4">
              <div>
                <span className="text-xs font-mono font-bold text-brand-purple">{selectedTxn.id}</span>
                <h3 className="text-xl font-bold text-gray-900 mt-0.5">Transaction Telemetry Details</h3>
              </div>
              <button 
                onClick={() => setSelectedTxn(null)}
                className="p-1 text-gray-400 hover:text-gray-700 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-4 text-sm">
              <div className="p-3 bg-gray-50 rounded-xl">
                <span className="text-xs text-gray-500 font-medium">Sender Account</span>
                <p className="font-mono font-bold text-gray-900 mt-1">{selectedTxn.sender}</p>
                <p className="text-xs text-gray-600">{selectedTxn.senderName} ({selectedTxn.senderCountry})</p>
              </div>

              <div className="p-3 bg-gray-50 rounded-xl">
                <span className="text-xs text-gray-500 font-medium">Beneficiary Account</span>
                <p className="font-mono font-bold text-gray-900 mt-1">{selectedTxn.receiver}</p>
                <p className="text-xs text-gray-600">{selectedTxn.receiverName} ({selectedTxn.receiverCountry})</p>
              </div>
            </div>

            <div className="space-y-2 text-sm border-y border-gray-100 py-3">
              <div className="flex justify-between">
                <span className="text-gray-500">Transfer Amount:</span>
                <span className="font-bold text-gray-900">{selectedTxn.formattedAmount}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Payment Channel:</span>
                <span className="font-medium text-gray-800">{selectedTxn.type}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Relationship Link:</span>
                <span className="font-medium text-purple-700">
                  {selectedTxn.relationshipType} {selectedTxn.ownershipPercentage > 0 ? `(${selectedTxn.ownershipPercentage}% Ownership)` : ''}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Risk Assessment:</span>
                <span className="font-bold text-red-600">{selectedTxn.riskScore}/100 ({selectedTxn.riskLevel})</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Recorded Timestamp:</span>
                <span className="text-gray-700">{new Date(selectedTxn.timestamp).toLocaleString()}</span>
              </div>
            </div>

            <div className="p-3 bg-purple-50 rounded-xl border border-purple-200">
              <span className="text-xs font-semibold text-purple-900">System Anomaly Rationale</span>
              <p className="text-xs text-purple-800 mt-1 leading-relaxed">{selectedTxn.flag}</p>
            </div>

            <div className="flex justify-end space-x-3 pt-2">
              <button 
                onClick={() => setSelectedTxn(null)}
                className="px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium hover:bg-gray-50 text-gray-700"
              >
                Close
              </button>
              {selectedTxn.caseId && (
                <button 
                  onClick={() => {
                    setSelectedTxn(null);
                    navigate(`/cases/${selectedTxn.caseId}`);
                  }}
                  className="px-4 py-2 bg-brand-purple text-white rounded-lg text-sm font-medium hover:bg-brand-dark flex items-center space-x-1.5"
                >
                  <span>Open Investigation Case</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
