import React, { useState, useEffect } from 'react';
import { fetchSettings, updateSettings, reloadDatasets } from '../api/client';
import { MOCK_SETTINGS } from '../data/mockData';
import { 
  Settings as SettingsIcon, Sliders, Database, 
  ShieldCheck, CheckCircle2, RefreshCw, Server, 
  User, Bell, Save, AlertTriangle, HardDrive
} from 'lucide-react';

export default function Settings() {
  const [settings, setSettings] = useState(MOCK_SETTINGS);
  const [metrics, setMetrics] = useState({
    totalKyc: 118911,
    totalRelationships: 50000,
    totalComplaints: 5945,
    totalCasesScored: 120,
    totalTransactionsTracked: 384,
    engineStatus: "SYNCHRONIZED (DATASET PIPELINE)"
  });
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [reloading, setReloading] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState('');

  useEffect(() => {
    async function load() {
      setLoading(true);
      try {
        const res = await fetchSettings();
        if (res && res.settings) setSettings(res.settings);
        if (res && res.datasetMetrics) setMetrics(res.datasetMetrics);
      } catch (err) {
        console.error("Error loading settings:", err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const handleSaveSettings = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await updateSettings(settings);
      if (res) {
        setSaveSuccess("AML Risk Model Configuration saved & live persisted across engine.");
        setTimeout(() => setSaveSuccess(''), 4000);
      }
    } catch (err) {
      console.error("Error saving settings:", err);
    } finally {
      setSaving(false);
    }
  };

  const handleReloadDatasets = async () => {
    setReloading(true);
    try {
      const res = await reloadDatasets();
      if (res) {
        setSaveSuccess("Datasets reloaded from data/ directory and graph re-scored.");
        setTimeout(() => setSaveSuccess(''), 4000);
      }
    } catch (err) {
      console.error("Error reloading datasets:", err);
    } finally {
      setReloading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <span className="p-2 bg-purple-100 text-brand-purple rounded-lg">
              <SettingsIcon className="w-5 h-5" />
            </span>
            <h1 className="text-2xl font-bold text-gray-900">System Configuration & AML Policy Engine</h1>
          </div>
          <p className="text-gray-500 mt-1 text-sm">
            Tune scoring weight matrices, threshold limits, dataset synchronization, and investigator credentials.
          </p>
        </div>

        <button
          onClick={handleSaveSettings}
          disabled={saving}
          className="px-5 py-2.5 bg-brand-purple text-white text-sm font-semibold rounded-lg hover:bg-indigo-600 transition-colors flex items-center space-x-2 shadow-sm"
        >
          <Save className="w-4 h-4" />
          <span>{saving ? 'Persisting Configuration...' : 'Save Configuration'}</span>
        </button>
      </div>

      {saveSuccess && (
        <div className="p-3 bg-emerald-50 text-emerald-800 text-xs font-semibold rounded-lg border border-emerald-200 flex items-center space-x-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          <span>{saveSuccess}</span>
        </div>
      )}

      {/* Dataset & Engine Status Banner */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 space-y-4">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-gray-100 pb-4">
          <div className="flex items-center space-x-3">
            <div className="p-2.5 bg-emerald-50 text-emerald-600 rounded-xl">
              <Database className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-base font-bold text-gray-900">Local Data Pipeline & CSV Repository</h2>
              <p className="text-xs text-gray-500">Source: c:\SIH PROTYPE\ArthDhrishti\data</p>
            </div>
          </div>

          <div className="flex items-center space-x-3">
            <span className="flex items-center space-x-1.5 px-3 py-1 bg-emerald-50 text-emerald-700 rounded-full text-xs font-bold border border-emerald-200">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              <span>{metrics.engineStatus || "DATASET SYNCHRONIZED"}</span>
            </span>

            <button
              onClick={handleReloadDatasets}
              disabled={reloading}
              className="flex items-center space-x-1.5 px-3.5 py-1.5 bg-gray-100 hover:bg-brand-purple hover:text-white rounded-lg text-xs font-semibold transition-colors text-gray-700"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${reloading ? 'animate-spin' : ''}`} />
              <span>{reloading ? 'Re-scoring...' : 'Re-ingest & Re-score Dataset'}</span>
            </button>
          </div>
        </div>

        {/* Dataset Stats Counters */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4 pt-1">
          <div className="p-3 bg-gray-50 rounded-lg border border-gray-100">
            <span className="text-[11px] text-gray-500 uppercase font-semibold">kyc.csv</span>
            <p className="text-lg font-bold text-gray-900 mt-0.5">{metrics.totalKyc?.toLocaleString()} Entities</p>
          </div>

          <div className="p-3 bg-gray-50 rounded-lg border border-gray-100">
            <span className="text-[11px] text-gray-500 uppercase font-semibold">account_relationships.csv</span>
            <p className="text-lg font-bold text-gray-900 mt-0.5">{metrics.totalRelationships?.toLocaleString()} Edges</p>
          </div>

          <div className="p-3 bg-gray-50 rounded-lg border border-gray-100">
            <span className="text-[11px] text-gray-500 uppercase font-semibold">complaints.csv</span>
            <p className="text-lg font-bold text-gray-900 mt-0.5">{metrics.totalComplaints?.toLocaleString()} Disputes</p>
          </div>

          <div className="p-3 bg-gray-50 rounded-lg border border-gray-100">
            <span className="text-[11px] text-gray-500 uppercase font-semibold">Scored Cases</span>
            <p className="text-lg font-bold text-brand-purple mt-0.5">{metrics.totalCasesScored} Priority Cases</p>
          </div>

          <div className="p-3 bg-gray-50 rounded-lg border border-gray-100">
            <span className="text-[11px] text-gray-500 uppercase font-semibold">Transactions Ledger</span>
            <p className="text-lg font-bold text-emerald-600 mt-0.5">{metrics.totalTransactionsTracked} Wires</p>
          </div>
        </div>
      </div>

      {/* Main Settings Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* AML Scoring Weights */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 space-y-4">
          <div className="flex items-center space-x-2 border-b border-gray-100 pb-3">
            <Sliders className="w-4 h-4 text-brand-purple" />
            <h3 className="text-base font-bold text-gray-900">Risk Engine Scoring Weights</h3>
          </div>

          <div className="space-y-4">
            <div>
              <div className="flex justify-between text-xs font-semibold mb-1">
                <span className="text-gray-700">KYC Attributes Weight</span>
                <span className="text-brand-purple font-mono font-bold">{settings.kycWeight}%</span>
              </div>
              <input
                type="range"
                min="10"
                max="50"
                value={settings.kycWeight}
                onChange={(e) => setSettings({ ...settings, kycWeight: Number(e.target.value) })}
                className="w-full h-2 bg-purple-100 rounded-lg appearance-none cursor-pointer accent-brand-purple"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs font-semibold mb-1">
                <span className="text-gray-700">Fraud & Complaints Weight</span>
                <span className="text-red-600 font-mono font-bold">{settings.complaintWeight}%</span>
              </div>
              <input
                type="range"
                min="10"
                max="60"
                value={settings.complaintWeight}
                onChange={(e) => setSettings({ ...settings, complaintWeight: Number(e.target.value) })}
                className="w-full h-2 bg-red-100 rounded-lg appearance-none cursor-pointer accent-red-600"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs font-semibold mb-1">
                <span className="text-gray-700">Network Topology Weight</span>
                <span className="text-blue-600 font-mono font-bold">{settings.networkWeight}%</span>
              </div>
              <input
                type="range"
                min="10"
                max="50"
                value={settings.networkWeight}
                onChange={(e) => setSettings({ ...settings, networkWeight: Number(e.target.value) })}
                className="w-full h-2 bg-blue-100 rounded-lg appearance-none cursor-pointer accent-blue-600"
              />
            </div>

            <div className="pt-2 border-t border-gray-100 grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">PEP Risk Multiplier</label>
                <select
                  value={settings.pepMultiplier}
                  onChange={(e) => setSettings({ ...settings, pepMultiplier: Number(e.target.value) })}
                  className="w-full border border-gray-200 rounded-lg p-2 text-xs font-medium bg-gray-50"
                >
                  <option value="1.0">1.0x (Standard)</option>
                  <option value="1.5">1.5x (Recommended)</option>
                  <option value="2.0">2.0x (EDD)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">High Risk Cutoff</label>
                <input
                  type="number"
                  value={settings.highRiskCutoff}
                  onChange={(e) => setSettings({ ...settings, highRiskCutoff: Number(e.target.value) })}
                  className="w-full border border-gray-200 rounded-lg p-2 text-xs font-medium bg-gray-50 font-mono"
                />
              </div>
            </div>

            <div className="flex items-center space-x-2 pt-2">
              <input
                type="checkbox"
                id="sanctionsSet"
                checked={settings.sanctionsHardOverride}
                onChange={(e) => setSettings({ ...settings, sanctionsHardOverride: e.target.checked })}
                className="w-4 h-4 text-brand-purple rounded border-gray-300 focus:ring-brand-purple"
              />
              <label htmlFor="sanctionsSet" className="text-xs font-semibold text-gray-700 cursor-pointer">
                Hard Sanctions Watchlist Override (Score &ge; 95)
              </label>
            </div>
          </div>
        </div>

        {/* Surveillance Rules & Thresholds */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 space-y-4">
          <div className="flex items-center space-x-2 border-b border-gray-100 pb-3">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            <h3 className="text-base font-bold text-gray-900">Surveillance Thresholds & Rules</h3>
          </div>

          <div className="space-y-3">
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                Structuring Alert Threshold (Cash Deposits / Transfers)
              </label>
              <div className="relative">
                <input
                  type="number"
                  value={settings.structuringThreshold}
                  onChange={(e) => setSettings({ ...settings, structuringThreshold: Number(e.target.value) })}
                  className="w-full border border-gray-200 rounded-lg p-2 text-xs font-mono bg-gray-50"
                />
                <span className="absolute right-3 top-2 text-xs text-gray-400 font-semibold">INR</span>
              </div>
              <p className="text-[11px] text-gray-400 mt-1">Transfers structured just below ₹50,000 trigger automated alerts.</p>
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                Cross-Border Transfer Risk Boost (+Pts)
              </label>
              <input
                type="number"
                value={settings.crossBorderRiskBoost}
                onChange={(e) => setSettings({ ...settings, crossBorderRiskBoost: Number(e.target.value) })}
                className="w-full border border-gray-200 rounded-lg p-2 text-xs font-mono bg-gray-50"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                Assigned Investigator Default Identity
              </label>
              <input
                type="text"
                value={settings.investigatorName}
                onChange={(e) => setSettings({ ...settings, investigatorName: e.target.value })}
                className="w-full border border-gray-200 rounded-lg p-2 text-xs bg-gray-50"
              />
            </div>

            <div className="flex items-center space-x-2 pt-2">
              <input
                type="checkbox"
                id="autoEsc"
                checked={settings.autoEscalateCritical}
                onChange={(e) => setSettings({ ...settings, autoEscalateCritical: e.target.checked })}
                className="w-4 h-4 text-brand-purple rounded border-gray-300 focus:ring-brand-purple"
              />
              <label htmlFor="autoEsc" className="text-xs font-semibold text-gray-700 cursor-pointer">
                Auto-Escalate Cases when Risk Score &ge; 90
              </label>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
