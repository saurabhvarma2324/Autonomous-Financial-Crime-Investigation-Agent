import React, { useState, useEffect } from 'react';
import { fetchAlerts, takeAlertAction, generateReport } from '../api/client';
import { MOCK_ALERTS } from '../data/mockData';
import { useNavigate } from 'react-router-dom';
import { 
  Bell, ShieldAlert, AlertTriangle, CheckCircle, 
  XCircle, ArrowRight, Share2, Activity, Filter, 
  Search, RefreshCw, Eye, CheckCircle2, Clock,
  FileText, Shield, User, Globe, AlertOctagon,
  ChevronDown, ChevronUp, Check, ArrowUpRight
} from 'lucide-react';

export default function Alerts() {
  const navigate = useNavigate();
  const [alerts, setAlerts] = useState(MOCK_ALERTS);
  const [stats, setStats] = useState({
    totalAlerts: MOCK_ALERTS.length,
    criticalCount: MOCK_ALERTS.filter(a => a.severity === 'CRITICAL').length,
    highCount: MOCK_ALERTS.filter(a => a.severity === 'HIGH').length,
    newCount: MOCK_ALERTS.filter(a => a.status === 'NEW').length,
    investigatingCount: MOCK_ALERTS.filter(a => a.status === 'INVESTIGATING').length
  });
  
  const [severityFilter, setSeverityFilter] = useState('ALL');
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(false);
  const [actionSuccessMsg, setActionSuccessMsg] = useState('');
  const [expandedAlertId, setExpandedAlertId] = useState(null);

  const recomputeStats = (currentAlerts) => {
    setStats({
      totalAlerts: currentAlerts.length,
      criticalCount: currentAlerts.filter(a => (a.severity || '').toUpperCase() === 'CRITICAL').length,
      highCount: currentAlerts.filter(a => (a.severity || '').toUpperCase() === 'HIGH').length,
      newCount: currentAlerts.filter(a => (a.status || '').toUpperCase() === 'NEW').length,
      investigatingCount: currentAlerts.filter(a => ['INVESTIGATING', 'ACKNOWLEDGE', 'ESCALATED', 'UNDER_INVESTIGATION'].includes((a.status || '').toUpperCase())).length
    });
  };

  const loadAlerts = async () => {
    setLoading(true);
    try {
      const res = await fetchAlerts({
        severity: severityFilter !== 'ALL' ? severityFilter : undefined,
        category: categoryFilter !== 'ALL' ? categoryFilter : undefined,
        status: statusFilter !== 'ALL' ? statusFilter : undefined
      });
      if (res && res.alerts && res.alerts.length > 0) {
        setAlerts(res.alerts);
        if (res.stats) {
          setStats(res.stats);
        } else {
          recomputeStats(res.alerts);
        }
      } else {
        setAlerts(MOCK_ALERTS);
        recomputeStats(MOCK_ALERTS);
      }
    } catch (err) {
      console.error("Error loading alerts:", err);
      setAlerts(MOCK_ALERTS);
      recomputeStats(MOCK_ALERTS);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAlerts();
  }, [severityFilter, categoryFilter, statusFilter]);

  const handleAction = async (alertId, action) => {
    try {
      const res = await takeAlertAction(alertId, action);
      if (res) {
        const updated = alerts.map(a => a.id === alertId ? { ...a, status: action } : a);
        setAlerts(updated);
        recomputeStats(updated);
        setActionSuccessMsg(`Alert ${alertId} transitioned to ${action}`);
        setTimeout(() => setActionSuccessMsg(''), 3500);
      }
    } catch (err) {
      console.error("Error updating alert action:", err);
    }
  };

  const handleQuickDraftSAR = async (alert) => {
    try {
      const payload = {
        caseId: alert.caseId || `CASE-${alert.accountId}`,
        accountId: alert.accountId,
        entityName: alert.entityName,
        riskScore: alert.riskScore || 85,
        reportType: 'SAR (Suspicious Activity Report)',
        filingAuthority: 'Financial Intelligence Unit (FIU-IND)',
        customNarrative: `Automated SAR drafted from Surveillance Alert ${alert.id} (${alert.category}). ${alert.description}`
      };
      await generateReport(payload);
      setActionSuccessMsg(`SAR Dossier generated for ${alert.entityName}. Redirecting to Reports...`);
      setTimeout(() => navigate('/reports'), 1200);
    } catch (err) {
      console.error("Error creating SAR from alert:", err);
    }
  };

  const filteredAlerts = alerts.filter(a => {
    const s = searchTerm.toLowerCase();
    const matchesSearch = !searchTerm ||
      (a.id || '').toLowerCase().includes(s) ||
      (a.entityName || '').toLowerCase().includes(s) ||
      (a.accountId || '').toLowerCase().includes(s) ||
      (a.category || '').toLowerCase().includes(s) ||
      (a.description || '').toLowerCase().includes(s) ||
      (a.country || '').toLowerCase().includes(s);

    const matchesSev = severityFilter === 'ALL' || (a.severity || '').toUpperCase() === severityFilter.toUpperCase();
    const matchesCat = categoryFilter === 'ALL' || (a.category || '').toLowerCase() === categoryFilter.toLowerCase();
    const matchesStatus = statusFilter === 'ALL' || (a.status || '').toUpperCase() === statusFilter.toUpperCase();

    return matchesSearch && matchesSev && matchesCat && matchesStatus;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <span className="p-2 bg-red-100 text-red-600 rounded-lg">
              <Bell className="w-5 h-5" />
            </span>
            <h1 className="text-2xl font-bold text-gray-900">Real-Time AML Surveillance Alerts</h1>
          </div>
          <p className="text-gray-500 mt-1 text-sm">
            Continuous heuristic & ML anomaly detection stream triggered from transaction telemetry and KYC watchlists.
          </p>
        </div>

        <div className="flex items-center space-x-3">
          <button
            onClick={loadAlerts}
            className="flex items-center space-x-1.5 px-3 py-2 border border-gray-300 rounded-lg text-sm font-medium hover:bg-gray-50 text-gray-700 transition-colors"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            <span>Poll Surveillance Stream</span>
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
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div 
          onClick={() => setStatusFilter('ALL')}
          className={`bg-white p-5 rounded-xl shadow-sm border cursor-pointer transition-all ${
            statusFilter === 'ALL' ? 'border-red-500 ring-2 ring-red-500/20' : 'border-gray-200 hover:border-gray-300'
          }`}
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs uppercase font-semibold text-gray-500">Active Alerts</span>
            <div className="p-2 bg-red-50 text-red-600 rounded-lg">
              <Bell className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-bold text-gray-900">{stats.totalAlerts}</p>
          <p className="text-xs text-red-600 font-semibold mt-1">{stats.newCount} Unassigned / New</p>
        </div>

        <div 
          onClick={() => setSeverityFilter(severityFilter === 'CRITICAL' ? 'ALL' : 'CRITICAL')}
          className={`bg-white p-5 rounded-xl shadow-sm border cursor-pointer transition-all ${
            severityFilter === 'CRITICAL' ? 'border-rose-500 ring-2 ring-rose-500/20' : 'border-gray-200 hover:border-gray-300'
          }`}
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs uppercase font-semibold text-gray-500">Critical Severity</span>
            <div className="p-2 bg-rose-50 text-rose-600 rounded-lg">
              <ShieldAlert className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-bold text-gray-900">{stats.criticalCount}</p>
          <p className="text-xs text-gray-400 mt-1">Requires immediate freeze</p>
        </div>

        <div 
          onClick={() => setStatusFilter(statusFilter === 'INVESTIGATING' ? 'ALL' : 'INVESTIGATING')}
          className={`bg-white p-5 rounded-xl shadow-sm border cursor-pointer transition-all ${
            statusFilter === 'INVESTIGATING' ? 'border-amber-500 ring-2 ring-amber-500/20' : 'border-gray-200 hover:border-gray-300'
          }`}
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs uppercase font-semibold text-gray-500">Under Investigation</span>
            <div className="p-2 bg-amber-50 text-amber-600 rounded-lg">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-bold text-gray-900">{stats.investigatingCount}</p>
          <p className="text-xs text-amber-600 font-semibold mt-1">Analyst Assigned</p>
        </div>

        <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-200">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs uppercase font-semibold text-gray-500">Mean Triage Time</span>
            <div className="p-2 bg-blue-50 text-blue-600 rounded-lg">
              <Activity className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-bold text-gray-900">14.2 min</p>
          <p className="text-xs text-emerald-600 font-semibold mt-1">-3.5m vs SLA target</p>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200 flex flex-col md:flex-row justify-between items-center gap-4">
        <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
          <div className="relative flex-1 md:w-72">
            <Search className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
            <input
              type="text"
              placeholder="Search alert by ID, account, rule..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-9 pr-4 py-2 border border-gray-200 rounded-lg text-sm w-full focus:outline-none focus:ring-2 focus:ring-brand-purple"
            />
          </div>

          <select
            value={severityFilter}
            onChange={(e) => setSeverityFilter(e.target.value)}
            className="border border-gray-200 rounded-lg px-3 py-2 text-xs font-medium text-gray-700 bg-white focus:outline-none"
          >
            <option value="ALL">All Severities</option>
            <option value="CRITICAL">Critical</option>
            <option value="HIGH">High</option>
            <option value="MEDIUM">Medium</option>
          </select>

          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="border border-gray-200 rounded-lg px-3 py-2 text-xs font-medium text-gray-700 bg-white focus:outline-none"
          >
            <option value="ALL">All Categories</option>
            <option value="Sanctions Hit">Sanctions Watchlist</option>
            <option value="Rapid Layering">Rapid Layering</option>
            <option value="Structuring / Smurfing">Structuring / Smurfing</option>
            <option value="Shared Directorship">Shared Directorship</option>
            <option value="Velocity Spike">Velocity Spike</option>
            <option value="Identity Discrepancy">Identity Discrepancy</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="border border-gray-200 rounded-lg px-3 py-2 text-xs font-medium text-gray-700 bg-white focus:outline-none"
          >
            <option value="ALL">All Statuses</option>
            <option value="NEW">New</option>
            <option value="INVESTIGATING">Investigating</option>
            <option value="ESCALATED">Escalated</option>
            <option value="RESOLVED">Resolved</option>
            <option value="FALSE_POSITIVE">False Positive</option>
          </select>
        </div>

        <div className="flex items-center space-x-1">
          {['ALL', 'NEW', 'INVESTIGATING', 'RESOLVED'].map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1 text-xs font-semibold rounded-md transition-all ${
                statusFilter === st 
                  ? 'bg-gray-900 text-white shadow-sm' 
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {/* Alert Feed Stream */}
      <div className="space-y-3">
        {filteredAlerts.map((alert) => {
          const isCritical = (alert.severity || '').toUpperCase() === 'CRITICAL';
          const isHigh = (alert.severity || '').toUpperCase() === 'HIGH';
          const isExpanded = expandedAlertId === alert.id;

          return (
            <div
              key={alert.id}
              className={`p-5 rounded-xl border transition-all ${
                isCritical 
                  ? 'border-red-200 bg-red-50/20 hover:border-red-300' 
                  : isHigh 
                  ? 'border-orange-200 bg-orange-50/10 hover:border-orange-300'
                  : 'border-gray-200 bg-white hover:border-gray-300'
              }`}
            >
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                {/* Alert Core Info */}
                <div className="space-y-1.5 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-bold text-gray-500">{alert.id}</span>
                    <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                      isCritical ? 'bg-red-100 text-red-800' :
                      isHigh ? 'bg-orange-100 text-orange-800' : 'bg-yellow-100 text-yellow-800'
                    }`}>
                      {alert.severity} &bull; {alert.category}
                    </span>
                    <span className={`px-2 py-0.5 rounded text-[11px] font-semibold ${
                      alert.status === 'NEW' ? 'bg-blue-100 text-blue-800' :
                      alert.status === 'INVESTIGATING' ? 'bg-amber-100 text-amber-800' :
                      alert.status === 'ESCALATED' ? 'bg-rose-100 text-rose-800' :
                      alert.status === 'RESOLVED' ? 'bg-green-100 text-green-800' :
                      'bg-gray-100 text-gray-800'
                    }`}>
                      STATUS: {alert.status}
                    </span>
                    <span className="text-xs text-gray-400">&bull; {alert.timestamp}</span>
                  </div>

                  <h3 className="text-base font-bold text-gray-900 flex items-center space-x-2">
                    <span>{alert.entityName}</span>
                    <span className="font-mono text-xs font-normal text-gray-500">({alert.accountId})</span>
                    {alert.country && (
                      <span className="text-xs font-medium text-gray-500 flex items-center space-x-1">
                        <Globe className="w-3 h-3 text-gray-400" />
                        <span>{alert.country}</span>
                      </span>
                    )}
                  </h3>
                  <p className="text-xs text-gray-600 leading-relaxed max-w-4xl">{alert.description}</p>
                </div>

                {/* Triage Action Buttons */}
                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    onClick={() => navigate(`/cases/${alert.caseId || alert.accountId}`)}
                    className="px-3 py-1.5 bg-brand-purple text-white text-xs font-bold rounded-lg hover:bg-indigo-600 transition-colors flex items-center space-x-1 shadow-sm"
                  >
                    <span>Investigate</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>

                  <button
                    onClick={() => navigate('/network', { state: { searchAccount: alert.accountId } })}
                    className="p-2 bg-gray-100 text-gray-700 hover:bg-brand-purple hover:text-white rounded-lg transition-colors"
                    title="Inspect in Network Topology Graph"
                  >
                    <Share2 className="w-4 h-4" />
                  </button>

                  <button
                    onClick={() => handleQuickDraftSAR(alert)}
                    className="p-2 bg-purple-50 text-brand-purple hover:bg-brand-purple hover:text-white rounded-lg transition-colors border border-purple-200"
                    title="Draft SAR for this entity"
                  >
                    <FileText className="w-4 h-4" />
                  </button>

                  {alert.status === 'NEW' && (
                    <button
                      onClick={() => handleAction(alert.id, 'INVESTIGATING')}
                      className="px-3 py-1.5 bg-amber-100 text-amber-800 text-xs font-semibold rounded-lg hover:bg-amber-200 transition-colors"
                    >
                      Acknowledge
                    </button>
                  )}

                  {alert.status !== 'ESCALATED' && alert.status !== 'RESOLVED' && (
                    <button
                      onClick={() => handleAction(alert.id, 'ESCALATED')}
                      className="px-2.5 py-1.5 bg-rose-50 text-rose-700 hover:bg-rose-100 text-xs font-semibold rounded-lg transition-colors border border-rose-200"
                    >
                      Escalate
                    </button>
                  )}

                  {alert.status !== 'RESOLVED' && (
                    <button
                      onClick={() => handleAction(alert.id, 'RESOLVED')}
                      className="px-3 py-1.5 bg-emerald-100 text-emerald-800 text-xs font-semibold rounded-lg hover:bg-emerald-200 transition-colors"
                    >
                      Resolve
                    </button>
                  )}

                  {alert.status !== 'FALSE_POSITIVE' && (
                    <button
                      onClick={() => handleAction(alert.id, 'FALSE_POSITIVE')}
                      className="px-2.5 py-1.5 text-gray-400 hover:text-gray-600 text-xs font-semibold hover:bg-gray-100 rounded-lg transition-colors"
                    >
                      False Alarm
                    </button>
                  )}

                  <button
                    onClick={() => setExpandedAlertId(isExpanded ? null : alert.id)}
                    className="p-1.5 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100 transition-colors"
                  >
                    {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* Collapsible Forensic Metadata Box */}
              {isExpanded && (
                <div className="mt-4 pt-4 border-t border-gray-200/80 grid grid-cols-2 md:grid-cols-4 gap-4 text-xs bg-white/70 p-3 rounded-lg">
                  <div>
                    <span className="text-gray-400 block font-semibold">Account Identifier:</span>
                    <strong className="font-mono text-gray-800">{alert.accountId}</strong>
                  </div>
                  <div>
                    <span className="text-gray-400 block font-semibold">Risk Rating:</span>
                    <strong className="text-red-600 font-bold">{alert.riskScore || 85}/100</strong>
                  </div>
                  <div>
                    <span className="text-gray-400 block font-semibold">Assigned AML Analyst:</span>
                    <strong className="text-gray-800">{alert.assignedTo || 'Senior AML Analyst'}</strong>
                  </div>
                  <div>
                    <span className="text-gray-400 block font-semibold">Case Reference:</span>
                    <strong className="font-mono text-brand-purple">{alert.caseId || 'CASE-1001'}</strong>
                  </div>
                </div>
              )}
            </div>
          );
        })}

        {filteredAlerts.length === 0 && (
          <div className="p-8 text-center bg-white rounded-xl border border-gray-200 text-gray-500 text-sm">
            No active surveillance alerts found matching your criteria.
          </div>
        )}
      </div>
    </div>
  );
}
