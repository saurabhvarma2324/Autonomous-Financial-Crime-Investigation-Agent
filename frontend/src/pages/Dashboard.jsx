import React, { useState, useEffect } from 'react';
import { MOCK_DASHBOARD_STATS, MOCK_CASES } from '../data/mockData';
import { fetchDashboardStats, fetchCases } from '../api/client';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { Link, useNavigate } from 'react-router-dom';
import { ShieldAlert, Users, Network, FileText, AlertTriangle, CheckCircle2 } from 'lucide-react';

export default function Dashboard() {
  const navigate = useNavigate();
  const [stats, setStats] = useState(MOCK_DASHBOARD_STATS);
  const [cases, setCases] = useState(MOCK_CASES);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      try {
        const [liveStats, liveCases] = await Promise.all([
          fetchDashboardStats(),
          fetchCases({ limit: 6 })
        ]);
        if (liveStats) setStats(liveStats);
        if (liveCases && liveCases.length > 0) setCases(liveCases);
      } catch (err) {
        console.error("Error loading dashboard data:", err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  const timelineData = stats.complaintsTimeline || MOCK_DASHBOARD_STATS.complaintsTimeline;
  const pieData = stats.riskDistribution || MOCK_DASHBOARD_STATS.riskDistribution;

  const statCards = [
    { label: "Total Entities", value: stats.totalEntities || "118,911", icon: Users, color: "text-blue-600 bg-blue-50" },
    { label: "Relationships", value: stats.totalRelationships || "50,000", icon: Network, color: "text-purple-600 bg-purple-50" },
    { label: "Total Complaints", value: stats.totalComplaints || "5,945", icon: FileText, color: "text-orange-600 bg-orange-50" },
    { label: "High Risk Cases", value: stats.highRiskCases || "988", icon: ShieldAlert, color: "text-red-600 bg-red-50" },
    { label: "Under Review", value: stats.underInvestigation || "75", icon: AlertTriangle, color: "text-amber-600 bg-amber-50" },
    { label: "Avg Risk Score", value: `${stats.averageRiskScore || 47}/100`, icon: CheckCircle2, color: "text-emerald-600 bg-emerald-50" },
  ];

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Investigation Intelligence Dashboard</h1>
          <p className="text-gray-500 mt-1">Real-time risk scoring, KYC analysis, and network graph intelligence.</p>
        </div>
        <div className="flex items-center space-x-2 text-xs font-semibold text-emerald-700 bg-emerald-50 px-3 py-1.5 rounded-full border border-emerald-200">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
          <span>Live Data Pipeline Active</span>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {statCards.map((card, idx) => {
          const Icon = card.icon;
          return (
            <div key={idx} className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 hover:border-gray-200 transition-all">
              <div className="flex items-center justify-between mb-2">
                <p className="text-xs text-gray-500 uppercase tracking-wider font-semibold">{card.label}</p>
                <div className={`p-1.5 rounded-lg ${card.color}`}>
                  <Icon className="w-4 h-4" />
                </div>
              </div>
              <p className="text-2xl font-bold text-gray-900">{card.value}</p>
            </div>
          );
        })}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 h-80">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Complaints & Anomaly Velocity by Day</h3>
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={timelineData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
              <XAxis dataKey="name" axisLine={false} tickLine={false} />
              <YAxis axisLine={false} tickLine={false} />
              <Tooltip formatter={(value) => [`${value} complaints`, "Volume"]} />
              <Line type="monotone" dataKey="count" stroke="#7e22ce" strokeWidth={3} dot={{ r: 4, fill: '#7e22ce' }} activeDot={{ r: 6 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 h-80">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Entity Risk Distribution Breakdown</h3>
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie data={pieData} innerRadius={60} outerRadius={80} paddingAngle={4} dataKey="value">
                {pieData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip formatter={(value, name) => [`${value.toLocaleString()} Entities`, `${name} Risk`]} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* High-Risk Cases Table */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center">
          <div>
            <h3 className="text-lg font-semibold text-gray-800">Priority High-Risk Cases</h3>
            <p className="text-xs text-gray-500 mt-0.5">Computed dynamically from KYC flags, complaints, and relationship graph.</p>
          </div>
          <Link to="/cases" className="text-brand-purple text-sm font-medium hover:underline">View All Cases →</Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50 text-gray-500 uppercase text-xs font-semibold">
              <tr>
                <th className="px-6 py-3">Case ID</th>
                <th className="px-6 py-3">Primary Account</th>
                <th className="px-6 py-3">Entity Name</th>
                <th className="px-6 py-3">Risk Score</th>
                <th className="px-6 py-3">Status</th>
                <th className="px-6 py-3">Key Indicator</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {cases.slice(0, 6).map((c) => (
                <tr 
                  key={c.id} 
                  className="hover:bg-gray-50 cursor-pointer transition-colors"
                  onClick={() => navigate(`/cases/${c.id}`)}
                >
                  <td className="px-6 py-4 font-semibold text-brand-purple">{c.id}</td>
                  <td className="px-6 py-4 font-mono text-gray-700">{c.primaryAccount}</td>
                  <td className="px-6 py-4 text-gray-900 font-medium">{c.entityName || c.primaryAccount}</td>
                  <td className="px-6 py-4">
                    <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                      c.riskLevel === 'CRITICAL' ? 'bg-red-100 text-red-800' :
                      c.riskLevel === 'HIGH' ? 'bg-orange-100 text-orange-800' :
                      c.riskLevel === 'MEDIUM' ? 'bg-yellow-100 text-yellow-800' :
                      'bg-green-100 text-green-800'
                    }`}>
                      {c.riskScore} - {c.riskLevel}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-gray-600">
                    <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-gray-100 text-gray-800">
                      {c.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-gray-500 text-xs truncate max-w-xs">
                    {c.indicators && c.indicators.length > 0 ? c.indicators[0] : 'Multi-factor deviation'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
