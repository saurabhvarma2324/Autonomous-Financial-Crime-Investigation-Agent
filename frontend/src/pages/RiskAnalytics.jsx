import React, { useState, useEffect, useMemo } from 'react';
import { 
  fetchRiskAnalytics, 
  simulateRisk, 
  fetchCases 
} from '../api/client';
import { MOCK_RISK_ANALYTICS, MOCK_CASES } from '../data/mockData';
import { useNavigate } from 'react-router-dom';
import { 
  ShieldAlert, Sliders, Activity, BarChart3, Globe, 
  PieChart as PieChartIcon, CheckCircle, ArrowRight, 
  AlertTriangle, RefreshCw, Sparkles, UserCheck, Download,
  Layers, ChevronRight, TrendingUp, ShieldCheck, Info,
  Search, Check, Zap, HelpCircle, FileText, Briefcase
} from 'lucide-react';
import { 
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, 
  Tooltip, CartesianGrid, Legend, Cell 
} from 'recharts';

export default function RiskAnalytics() {
  const navigate = useNavigate();
  const [analytics, setAnalytics] = useState(MOCK_RISK_ANALYTICS);
  const [cases, setCases] = useState(MOCK_CASES);
  const [loading, setLoading] = useState(false);

  // Simulation controls
  const [kycWeight, setKycWeight] = useState(30);
  const [complaintWeight, setComplaintWeight] = useState(40);
  const [networkWeight, setNetworkWeight] = useState(30);
  const [pepMultiplier, setPepMultiplier] = useState(1.5);
  const [sanctionsOverride, setSanctionsOverride] = useState(true);
  const [selectedEntityId, setSelectedEntityId] = useState(MOCK_CASES[0]?.primaryAccount || "800737690");
  const [simulating, setSimulating] = useState(false);
  const [customExplanation, setCustomExplanation] = useState("");
  const [activePreset, setActivePreset] = useState("balanced");
  
  // Table search & filter
  const [tableSearch, setTableSearch] = useState("");
  const [tableRiskFilter, setTableRiskFilter] = useState("ALL");

  useEffect(() => {
    async function loadData() {
      setLoading(true);
      try {
        const [liveAnalytics, liveCases] = await Promise.all([
          fetchRiskAnalytics(),
          fetchCases({ limit: 60 })
        ]);
        if (liveAnalytics) setAnalytics(liveAnalytics);
        if (liveCases && liveCases.length > 0) {
          setCases(liveCases);
          setSelectedEntityId(liveCases[0].primaryAccount);
        }
      } catch (err) {
        console.error("Error loading risk analytics:", err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  const selectedCaseObj = useMemo(() => {
    return cases.find(c => c.primaryAccount === selectedEntityId || c.id === selectedEntityId) || cases[0] || MOCK_CASES[0];
  }, [cases, selectedEntityId]);

  // Policy Presets
  const applyPreset = (presetKey) => {
    setActivePreset(presetKey);
    if (presetKey === 'balanced') {
      setKycWeight(30);
      setComplaintWeight(40);
      setNetworkWeight(30);
      setPepMultiplier(1.5);
      setSanctionsOverride(true);
    } else if (presetKey === 'sanctions') {
      setKycWeight(45);
      setComplaintWeight(25);
      setNetworkWeight(30);
      setPepMultiplier(2.0);
      setSanctionsOverride(true);
    } else if (presetKey === 'network') {
      setKycWeight(20);
      setComplaintWeight(30);
      setNetworkWeight(50);
      setPepMultiplier(1.5);
      setSanctionsOverride(true);
    } else if (presetKey === 'fraud') {
      setKycWeight(20);
      setComplaintWeight(60);
      setNetworkWeight(20);
      setPepMultiplier(1.0);
      setSanctionsOverride(false);
    }
  };

  // Real-time dynamic recalculation based on current weights
  const calculatedRisk = useMemo(() => {
    const baseKyc = selectedCaseObj.kycScore || 25;
    const baseCmp = selectedCaseObj.complaintScore || 35;
    const baseNet = selectedCaseObj.networkScore || 22;

    const scaledKyc = Math.min(30, Math.round(baseKyc * (Number(kycWeight) / 30.0) * (Number(pepMultiplier) > 1 ? 1.12 : 1.0)));
    const scaledCmp = Math.min(45, Math.round(baseCmp * (Number(complaintWeight) / 40.0)));
    const scaledNet = Math.min(35, Math.round(baseNet * (Number(networkWeight) / 30.0)));

    let total = scaledKyc + scaledCmp + scaledNet;
    if (sanctionsOverride && (selectedCaseObj.riskLevel === 'CRITICAL' || selectedCaseObj.riskScore >= 85)) {
      total = Math.max(95, total);
    }
    total = Math.max(10, Math.min(99, total));

    const level = total >= 80 ? 'CRITICAL' : (total >= 70 ? 'HIGH' : (total >= 40 ? 'MEDIUM' : 'LOW'));
    const delta = total - (selectedCaseObj.riskScore || total);

    return {
      score: total,
      level: level,
      kyc: scaledKyc,
      cmp: scaledCmp,
      net: scaledNet,
      delta: delta
    };
  }, [selectedCaseObj, kycWeight, complaintWeight, networkWeight, pepMultiplier, sanctionsOverride]);

  const handleRunSimulation = async () => {
    setSimulating(true);
    try {
      const payload = {
        kycWeight: Number(kycWeight),
        complaintWeight: Number(complaintWeight),
        networkWeight: Number(networkWeight),
        pepMultiplier: Number(pepMultiplier),
        sanctionsHardOverride: sanctionsOverride,
        highRiskCutoff: 75,
        entitySample: { account_id: selectedEntityId }
      };
      const res = await simulateRisk(payload);
      if (res && res.explanation) {
        setCustomExplanation(res.explanation);
      }
    } catch (err) {
      console.error("Error running simulation:", err);
    } finally {
      setTimeout(() => setSimulating(false), 300);
    }
  };

  const jurData = analytics.jurisdictionBreakdown || MOCK_RISK_ANALYTICS.jurisdictionBreakdown || [];
  const occData = analytics.occupationBreakdown || MOCK_RISK_ANALYTICS.occupationBreakdown || [];

  const breakdownBars = [
    { name: "KYC Factor", score: calculatedRisk.kyc, max: 30, color: "#3b82f6" },
    { name: "Fraud History", score: calculatedRisk.cmp, max: 45, color: "#ef4444" },
    { name: "Graph Topology", score: calculatedRisk.net, max: 35, color: "#9333ea" },
  ];

  const filteredCases = cases.filter(c => {
    const s = tableSearch.toLowerCase();
    const matchesSearch = !tableSearch ||
      c.id.toLowerCase().includes(s) ||
      c.primaryAccount.toLowerCase().includes(s) ||
      c.entityName.toLowerCase().includes(s) ||
      (c.occupation && c.occupation.toLowerCase().includes(s)) ||
      (c.country && c.country.toLowerCase().includes(s));

    const matchesRisk = tableRiskFilter === 'ALL' || c.riskLevel === tableRiskFilter;
    return matchesSearch && matchesRisk;
  });

  const exportSimulationReport = () => {
    const reportData = {
      subjectEntity: selectedCaseObj.entityName,
      accountId: selectedCaseObj.primaryAccount,
      jurisdiction: selectedCaseObj.country,
      originalRiskScore: selectedCaseObj.riskScore,
      recalculatedCompositeScore: calculatedRisk.score,
      riskLevel: calculatedRisk.level,
      scoreDelta: calculatedRisk.delta,
      weightParameters: {
        kycWeight: `${kycWeight}%`,
        complaintWeight: `${complaintWeight}%`,
        networkTopologyWeight: `${networkWeight}%`,
        pepMultiplier: `${pepMultiplier}x`,
        sanctionsHardOverride: sanctionsOverride
      },
      componentScores: {
        kycScore: `${calculatedRisk.kyc} / 30`,
        complaintScore: `${calculatedRisk.cmp} / 45`,
        networkScore: `${calculatedRisk.net} / 35`
      },
      indicators: selectedCaseObj.indicators || [],
      simulationTimestamp: new Date().toISOString()
    };

    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(reportData, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `Risk_Simulation_${selectedCaseObj.primaryAccount}_${new Date().toISOString().slice(0,10)}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <span className="p-2 bg-red-100 text-red-600 rounded-xl shadow-xs">
              <ShieldAlert className="w-5 h-5" />
            </span>
            <h1 className="text-2xl font-bold text-gray-900">Multi-Factor Risk Scoring Engine</h1>
          </div>
          <p className="text-gray-500 mt-1 text-xs">
            Explainable AI composite risk scoring, dynamic policy calibration sandbox, and cross-border exposure telemetry.
          </p>
        </div>

        <div className="flex items-center space-x-3">
          <button
            onClick={exportSimulationReport}
            className="flex items-center space-x-1.5 px-3.5 py-2 border border-gray-300 rounded-lg text-xs font-semibold hover:bg-gray-50 text-gray-700 transition-colors shadow-xs"
          >
            <Download className="w-4 h-4" />
            <span>Export Simulation JSON</span>
          </button>

          <button
            onClick={handleRunSimulation}
            disabled={simulating}
            className="px-4 py-2 bg-brand-purple text-white text-xs font-bold rounded-lg hover:bg-indigo-600 transition-colors flex items-center space-x-2 shadow-sm"
          >
            <Sparkles className={`w-4 h-4 ${simulating ? 'animate-spin' : ''}`} />
            <span>{simulating ? 'Calibrating...' : 'Recalculate Dynamic Model'}</span>
          </button>
        </div>
      </div>

      {/* KPI Overview Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200">
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-[11px] uppercase font-bold text-gray-400">Total Scored Entities</span>
            <div className="p-1.5 bg-blue-50 text-blue-600 rounded-lg">
              <Activity className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-bold text-gray-900">118,911</p>
          <p className="text-[11px] text-gray-500 mt-0.5">Continuous Monitoring Active</p>
        </div>

        <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200">
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-[11px] uppercase font-bold text-gray-400">Critical & High Risk</span>
            <div className="p-1.5 bg-red-50 text-red-600 rounded-lg">
              <ShieldAlert className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-bold text-red-600">988</p>
          <p className="text-[11px] text-red-600 font-semibold mt-0.5">Priority Surveillance Queue</p>
        </div>

        <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200">
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-[11px] uppercase font-bold text-gray-400">Average Composite Score</span>
            <div className="p-1.5 bg-purple-50 text-brand-purple rounded-lg">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-bold text-gray-900">47 / 100</p>
          <p className="text-[11px] text-emerald-600 font-semibold mt-0.5">Normalized Gaussian Baseline</p>
        </div>

        <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200">
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-[11px] uppercase font-bold text-gray-400">Active Policy Model</span>
            <div className="p-1.5 bg-emerald-50 text-emerald-600 rounded-lg">
              <ShieldCheck className="w-4 h-4" />
            </div>
          </div>
          <p className="text-sm font-bold text-gray-900 uppercase mt-1">{activePreset} Calibration</p>
          <p className="text-[11px] text-brand-purple font-semibold mt-0.5">Weight: {kycWeight}% / {complaintWeight}% / {networkWeight}%</p>
        </div>
      </div>

      {/* Policy Presets Bar */}
      <div className="bg-white p-3 rounded-xl shadow-sm border border-gray-200 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center space-x-2 text-xs text-gray-600 font-semibold">
          <Zap className="w-4 h-4 text-amber-500" />
          <span>Quick Calibration Presets:</span>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {[
            { id: 'balanced', label: 'Balanced Default (30/40/30)' },
            { id: 'sanctions', label: 'Sanctions & Watchlists Focus' },
            { id: 'network', label: 'Graph Centrality & Shell Linkage' },
            { id: 'fraud', label: 'Disputes & Velocity Focus' },
          ].map((preset) => (
            <button
              key={preset.id}
              onClick={() => applyPreset(preset.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                activePreset === preset.id
                  ? 'bg-brand-purple text-white shadow-xs'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      {/* Simulator Sandbox + Real-Time Scorecard */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Weight Sliders Tuner (7 cols) */}
        <div className="lg:col-span-7 bg-white rounded-xl shadow-sm border border-gray-200 p-6 space-y-5">
          <div className="flex items-center justify-between border-b border-gray-100 pb-3">
            <div className="flex items-center space-x-2">
              <Sliders className="w-4 h-4 text-brand-purple" />
              <h2 className="text-sm font-bold text-gray-900 uppercase tracking-wide">Multi-Factor Weight Calibration Sandbox</h2>
            </div>
            <span className="text-[11px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
              Live Real-Time Tuning
            </span>
          </div>

          {/* Target Account Selector */}
          <div>
            <label className="block text-xs font-bold text-gray-700 uppercase mb-1.5">
              Select Subject Entity for Simulation
            </label>
            <select
              value={selectedEntityId}
              onChange={(e) => {
                setSelectedEntityId(e.target.value);
                setCustomExplanation("");
              }}
              className="w-full bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 text-xs font-medium text-gray-800 focus:outline-none focus:ring-2 focus:ring-brand-purple"
            >
              {cases.map((c) => (
                <option key={c.id} value={c.primaryAccount}>
                  {c.id} &bull; {c.entityName} (Account: {c.primaryAccount}) &bull; Baseline Score: {c.riskScore}
                </option>
              ))}
            </select>
          </div>

          {/* Slider 1: KYC */}
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs font-semibold">
              <span className="text-gray-700">KYC Attributes Weight</span>
              <span className="text-blue-600 font-mono font-bold">{kycWeight}%</span>
            </div>
            <input
              type="range"
              min="10"
              max="50"
              value={kycWeight}
              onChange={(e) => {
                setKycWeight(Number(e.target.value));
                setActivePreset('custom');
              }}
              className="w-full h-2 bg-blue-100 rounded-lg appearance-none cursor-pointer accent-blue-600"
            />
            <p className="text-[11px] text-gray-400">Controls sensitivity to risk ratings, PEP flags, and occupation profiles.</p>
          </div>

          {/* Slider 2: Complaints */}
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs font-semibold">
              <span className="text-gray-700">Fraud & Complaints Weight</span>
              <span className="text-red-600 font-mono font-bold">{complaintWeight}%</span>
            </div>
            <input
              type="range"
              min="10"
              max="60"
              value={complaintWeight}
              onChange={(e) => {
                setComplaintWeight(Number(e.target.value));
                setActivePreset('custom');
              }}
              className="w-full h-2 bg-red-100 rounded-lg appearance-none cursor-pointer accent-red-600"
            />
            <p className="text-[11px] text-gray-400">Scales impact of open consumer disputes, unauthorized transfer flags, and severity.</p>
          </div>

          {/* Slider 3: Network */}
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs font-semibold">
              <span className="text-gray-700">Network Topology & Graph Centrality Weight</span>
              <span className="text-purple-600 font-mono font-bold">{networkWeight}%</span>
            </div>
            <input
              type="range"
              min="10"
              max="50"
              value={networkWeight}
              onChange={(e) => {
                setNetworkWeight(Number(e.target.value));
                setActivePreset('custom');
              }}
              className="w-full h-2 bg-purple-100 rounded-lg appearance-none cursor-pointer accent-brand-purple"
            />
            <p className="text-[11px] text-gray-400">Penalizes high degree centrality, shell company clusters, and shared directorships.</p>
          </div>

          {/* Multipliers */}
          <div className="grid grid-cols-2 gap-4 pt-2 border-t border-gray-100">
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">PEP Risk Multiplier</label>
              <select
                value={pepMultiplier}
                onChange={(e) => {
                  setPepMultiplier(Number(e.target.value));
                  setActivePreset('custom');
                }}
                className="w-full bg-gray-50 border border-gray-200 rounded-lg px-2.5 py-1.5 text-xs font-medium focus:outline-none"
              >
                <option value={1.0}>1.0x (Standard Policy)</option>
                <option value={1.5}>1.5x (Recommended)</option>
                <option value={2.0}>2.0x (Enhanced Due Diligence)</option>
                <option value={2.5}>2.5x (Critical Watchlist)</option>
              </select>
            </div>

            <div className="flex items-center space-x-2 pt-5">
              <input
                type="checkbox"
                id="sanctionsCheck"
                checked={sanctionsOverride}
                onChange={(e) => {
                  setSanctionsOverride(e.target.checked);
                  setActivePreset('custom');
                }}
                className="w-4 h-4 text-brand-purple rounded border-gray-300 focus:ring-brand-purple cursor-pointer"
              />
              <label htmlFor="sanctionsCheck" className="text-xs font-semibold text-gray-700 cursor-pointer">
                Hard Sanctions Watchlist Override (&ge; 95)
              </label>
            </div>
          </div>
        </div>

        {/* Live Scorecard & Factor Breakdown (5 cols) */}
        <div className="lg:col-span-5 bg-white rounded-xl shadow-sm border border-gray-200 p-6 flex flex-col justify-between space-y-4">
          <div>
            <div className="flex items-center justify-between border-b border-gray-100 pb-3 mb-4">
              <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wide">Recalculated Scorecard</h3>
              <div className="flex items-center space-x-2">
                {calculatedRisk.delta !== 0 && (
                  <span className={`text-[11px] font-bold px-2 py-0.5 rounded ${
                    calculatedRisk.delta > 0 ? 'bg-red-50 text-red-700' : 'bg-emerald-50 text-emerald-700'
                  }`}>
                    {calculatedRisk.delta > 0 ? `+${calculatedRisk.delta}` : calculatedRisk.delta} pts vs base
                  </span>
                )}
                <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                  calculatedRisk.level === 'CRITICAL' ? 'bg-red-100 text-red-700' :
                  calculatedRisk.level === 'HIGH' ? 'bg-orange-100 text-orange-700' :
                  calculatedRisk.level === 'MEDIUM' ? 'bg-yellow-100 text-yellow-700' :
                  'bg-green-100 text-green-700'
                }`}>
                  {calculatedRisk.level} RISK
                </span>
              </div>
            </div>

            {/* Score Ring / Gauge */}
            <div className="flex items-center space-x-5 mb-5">
              <div className={`w-24 h-24 rounded-2xl flex flex-col items-center justify-center font-bold text-white shadow-md transition-all duration-300 ${
                calculatedRisk.score >= 80 ? 'bg-gradient-to-br from-red-500 to-red-700' :
                calculatedRisk.score >= 65 ? 'bg-gradient-to-br from-orange-500 to-orange-700' :
                'bg-gradient-to-br from-yellow-500 to-yellow-600'
              }`}>
                <span className="text-3xl font-extrabold">{calculatedRisk.score}</span>
                <span className="text-[10px] opacity-80 uppercase tracking-widest">Score/100</span>
              </div>
              <div className="space-y-1">
                <h4 className="text-sm font-bold text-gray-900">{selectedCaseObj?.entityName || 'Entity ' + selectedEntityId}</h4>
                <p className="font-mono text-xs text-gray-500">{selectedCaseObj?.primaryAccount || selectedEntityId}</p>
                <p className="text-xs text-gray-600">
                  {selectedCaseObj?.country || 'India'} &bull; {selectedCaseObj?.occupation || 'Trading'}
                </p>
              </div>
            </div>

            {/* Factor Breakdown Bars */}
            <div className="space-y-3">
              <span className="text-xs font-bold text-gray-700 uppercase">Risk Contribution Vectors</span>
              {breakdownBars.map((bar, i) => (
                <div key={i} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="text-gray-600 font-medium">{bar.name}</span>
                    <span className="font-bold text-gray-900">{bar.score} / {bar.max} pts</span>
                  </div>
                  <div className="w-full bg-gray-100 h-2 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{
                        width: `${Math.min(100, (bar.score / bar.max) * 100)}%`,
                        backgroundColor: bar.color
                      }}
                    ></div>
                  </div>
                </div>
              ))}
            </div>

            {/* AI Explanation Box */}
            <div className="mt-4 p-3.5 bg-gradient-to-br from-purple-50 to-indigo-50/50 rounded-xl border border-purple-100 text-xs text-purple-950 leading-relaxed">
              <div className="font-bold flex items-center space-x-1.5 mb-1 text-brand-purple">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Explainable AI Risk Reasoning</span>
              </div>
              {customExplanation || (
                selectedCaseObj?.aiSummary ? selectedCaseObj.aiSummary.slice(0, 200) + '...' :
                `Calculated score of ${calculatedRisk.score}/100 based on active weight calibration (KYC ${kycWeight}%, Complaints ${complaintWeight}%, Network ${networkWeight}%).`
              )}
            </div>
          </div>

          <button
            onClick={() => navigate(`/cases/${selectedCaseObj?.primaryAccount || selectedEntityId}`)}
            className="w-full py-2.5 bg-brand-purple text-white text-xs font-bold rounded-lg hover:bg-indigo-600 transition-colors flex items-center justify-center space-x-1.5 shadow-sm"
          >
            <span>Open Case Investigation</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Exposure Matrices & Breakdown Visualizations */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Jurisdiction Breakdown Chart */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 flex flex-col justify-between min-w-0">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-gray-900 uppercase flex items-center space-x-2">
                <Globe className="w-4 h-4 text-blue-600" />
                <span>Jurisdictional Risk Exposure</span>
              </h3>
              <p className="text-xs text-gray-500 mt-0.5">Average risk scores across global trading jurisdictions</p>
            </div>
          </div>
          <div className="w-full h-64 min-h-[250px]">
            <ResponsiveContainer width="100%" height={250} minWidth={0}>
              <BarChart data={jurData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
                <XAxis dataKey="jurisdiction" axisLine={false} tickLine={false} tick={{ fontSize: 11 }} />
                <YAxis domain={[0, 100]} axisLine={false} tickLine={false} tick={{ fontSize: 11 }} />
                <Tooltip formatter={(value) => [`${value}/100`, "Avg Risk Score"]} />
                <Bar dataKey="avgRiskScore" fill="#4f46e5" radius={[4, 4, 0, 0]}>
                  {jurData.map((entry, index) => (
                    <Cell 
                      key={`jur-${index}`} 
                      fill={entry.avgRiskScore >= 60 ? '#ef4444' : (entry.avgRiskScore >= 45 ? '#f97316' : '#4f46e5')} 
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Sector Vulnerability Chart */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 flex flex-col justify-between min-w-0">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-gray-900 uppercase flex items-center space-x-2">
                <Briefcase className="w-4 h-4 text-purple-600" />
                <span>Sector & Occupation Vulnerability</span>
              </h3>
              <p className="text-xs text-gray-500 mt-0.5">Average risk scoring by commercial sector</p>
            </div>
          </div>
          <div className="w-full h-64 min-h-[250px]">
            <ResponsiveContainer width="100%" height={250} minWidth={0}>
              <BarChart data={occData} layout="vertical" margin={{ top: 10, right: 20, left: 10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f3f4f6" />
                <XAxis type="number" domain={[0, 100]} axisLine={false} tickLine={false} tick={{ fontSize: 11 }} />
                <YAxis dataKey="occupation" type="category" width={110} axisLine={false} tickLine={false} tick={{ fontSize: 10 }} />
                <Tooltip formatter={(value) => [`${value}/100`, "Avg Risk Score"]} />
                <Bar dataKey="avgRiskScore" fill="#9333ea" radius={[0, 4, 4, 0]}>
                  {occData.map((entry, index) => (
                    <Cell 
                      key={`occ-${index}`} 
                      fill={entry.avgRiskScore >= 65 ? '#dc2626' : (entry.avgRiskScore >= 50 ? '#ea580c' : '#7c3aed')} 
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* High-Risk Entity Priority Radar Matrix Table */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="p-5 border-b border-gray-100 flex flex-col md:flex-row justify-between items-start md:items-center gap-3">
          <div>
            <h3 className="text-sm font-bold text-gray-900 uppercase">Priority Risk Scoring Radar Matrix</h3>
            <p className="text-xs text-gray-500 mt-0.5">Entities ranked by composite risk ratings computed across datasets.</p>
          </div>

          <div className="flex items-center space-x-2 w-full md:w-auto">
            <div className="relative flex-1 md:w-60">
              <Search className="w-3.5 h-3.5 text-gray-400 absolute left-2.5 top-2.5" />
              <input
                type="text"
                placeholder="Filter entities..."
                value={tableSearch}
                onChange={(e) => setTableSearch(e.target.value)}
                className="pl-8 pr-3 py-1.5 border border-gray-200 rounded-lg text-xs w-full focus:outline-none focus:ring-1 focus:ring-brand-purple"
              />
            </div>
            <select
              value={tableRiskFilter}
              onChange={(e) => setTableRiskFilter(e.target.value)}
              className="border border-gray-200 rounded-lg px-2.5 py-1.5 text-xs font-medium bg-white text-gray-700 focus:outline-none"
            >
              <option value="ALL">All Tiers</option>
              <option value="CRITICAL">Critical</option>
              <option value="HIGH">High</option>
              <option value="MEDIUM">Medium</option>
              <option value="LOW">Low</option>
            </select>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-gray-50 text-gray-500 uppercase text-[11px]">
              <tr>
                <th className="px-5 py-3">Case ID</th>
                <th className="px-5 py-3">Account ID</th>
                <th className="px-5 py-3">Entity Name</th>
                <th className="px-5 py-3">Sector</th>
                <th className="px-5 py-3">Jurisdiction</th>
                <th className="px-5 py-3">Risk Rating</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredCases.slice(0, 8).map((c) => (
                <tr key={c.id} className="hover:bg-gray-50/80 transition-colors">
                  <td className="px-5 py-3.5 font-mono font-bold text-brand-purple">{c.id}</td>
                  <td className="px-5 py-3.5 font-mono text-gray-700">{c.primaryAccount}</td>
                  <td className="px-5 py-3.5 font-bold text-gray-900">{c.entityName}</td>
                  <td className="px-5 py-3.5 text-gray-600">{c.occupation || 'Commercial'}</td>
                  <td className="px-5 py-3.5 text-gray-600">{c.country || 'India'}</td>
                  <td className="px-5 py-3.5">
                    <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${
                      c.riskLevel === 'CRITICAL' ? 'bg-red-100 text-red-800' :
                      c.riskLevel === 'HIGH' ? 'bg-orange-100 text-orange-800' :
                      c.riskLevel === 'MEDIUM' ? 'bg-yellow-100 text-yellow-800' :
                      'bg-green-100 text-green-800'
                    }`}>
                      {c.riskScore} - {c.riskLevel}
                    </span>
                  </td>
                  <td className="px-5 py-3.5">
                    <span className="px-2 py-0.5 rounded text-[11px] font-semibold bg-gray-100 text-gray-700">
                      {c.status}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <button
                      onClick={() => {
                        setSelectedEntityId(c.primaryAccount);
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      className="px-2.5 py-1 bg-purple-50 hover:bg-brand-purple hover:text-white text-brand-purple rounded text-[11px] font-bold transition-colors"
                    >
                      Calibrate in Sandbox
                    </button>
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
