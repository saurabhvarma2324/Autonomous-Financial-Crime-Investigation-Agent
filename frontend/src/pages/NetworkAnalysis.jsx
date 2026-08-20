import React, { useState, useEffect, useCallback } from 'react';
import { 
  ReactFlow, 
  Controls, 
  Background, 
  MiniMap, 
  useNodesState, 
  useEdgesState,
  MarkerType
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { useNavigate, useLocation } from 'react-router-dom';
import { fetchNetworkScenarios, fetchNetworkGraph, fetchCaseDetail } from '../api/client';
import { MOCK_NETWORK_SCENARIOS, MOCK_GRAPH_DATA } from '../data/mockData';
import { 
  Share2, Search, Filter, RefreshCw, ShieldAlert, Building2, 
  MapPin, Briefcase, AlertTriangle, ArrowRight, Eye, Layers, 
  Sparkles, Network, X, ChevronRight, UserCheck
} from 'lucide-react';

export default function NetworkAnalysis() {
  const navigate = useNavigate();
  const location = useLocation();
  const [scenarios, setScenarios] = useState(MOCK_NETWORK_SCENARIOS);
  const [selectedScenario, setSelectedScenario] = useState(MOCK_NETWORK_SCENARIOS[0].id);
  const [searchAccount, setSearchAccount] = useState('');
  const [loading, setLoading] = useState(false);
  
  // React Flow state
  const [nodes, setNodes, onNodesChange] = useNodesState(MOCK_GRAPH_DATA.nodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(MOCK_GRAPH_DATA.edges);
  
  // Inspector drawer
  const [selectedNode, setSelectedNode] = useState(null);
  
  // Filters
  const [minRisk, setMinRisk] = useState('ALL');
  const [relFilter, setRelFilter] = useState('ALL');
  const [minOwnership, setMinOwnership] = useState(0);

  const loadScenarioGraph = async (scenarioId) => {
    setLoading(true);
    try {
      const scen = scenarios.find(s => s.id === scenarioId) || scenarios[0];
      setSelectedScenario(scenarioId);
      const graphData = await fetchNetworkGraph(scen.rootAccount);
      if (graphData && graphData.nodes) {
        setNodes(graphData.nodes);
        setEdges(graphData.edges);
        if (graphData.nodes.length > 0) {
          setSelectedNode(graphData.nodes[0].data);
        }
      }
    } catch (err) {
      console.error("Error loading scenario graph:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async (e) => {
    if (e && e.preventDefault) e.preventDefault();
    if (!searchAccount.trim()) return;
    setLoading(true);
    try {
      const graphData = await fetchNetworkGraph(searchAccount.trim());
      if (graphData && graphData.nodes && graphData.nodes.length > 0) {
        setNodes(graphData.nodes);
        setEdges(graphData.edges);
        setSelectedNode(graphData.nodes[0].data);
      }
    } catch (err) {
      console.error("Error searching network graph:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    async function init() {
      const scens = await fetchNetworkScenarios();
      if (scens && scens.length > 0) {
        setScenarios(scens);
      }
      if (location.state?.searchAccount) {
        const target = location.state.searchAccount;
        setSearchAccount(target);
        setLoading(true);
        try {
          const graphData = await fetchNetworkGraph(target);
          if (graphData && graphData.nodes && graphData.nodes.length > 0) {
            setNodes(graphData.nodes);
            setEdges(graphData.edges);
            setSelectedNode(graphData.nodes[0].data);
          }
        } catch (err) {
          console.error("Error loading network graph for passed account:", err);
        } finally {
          setLoading(false);
        }
      } else if (scens && scens.length > 0) {
        loadScenarioGraph(scens[0].id);
      }
    }
    init();
  }, [location.state]);

  const onNodeClick = useCallback((event, node) => {
    setSelectedNode(node.data);
  }, []);

  // Filtered nodes and edges
  const filteredNodes = nodes.filter(n => {
    if (minRisk === 'ALL') return true;
    return n.data?.riskLevel === minRisk;
  });

  const filteredEdges = edges.filter(e => {
    if (relFilter !== 'ALL' && !e.label?.includes(relFilter)) return false;
    return true;
  });

  const currentScenObj = scenarios.find(s => s.id === selectedScenario) || scenarios[0];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <span className="p-2 bg-purple-100 text-brand-purple rounded-lg">
              <Share2 className="w-5 h-5" />
            </span>
            <h1 className="text-2xl font-bold text-gray-900">NetworkX Graph Intelligence Studio</h1>
          </div>
          <p className="text-gray-500 mt-1 text-sm">
            Ego-network topological mapping, circular layering loop detection, and beneficial ownership tracing.
          </p>
        </div>

        {/* Global Account Search for Graph */}
        <form onSubmit={handleSearch} className="flex items-center space-x-2">
          <div className="relative">
            <Search className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
            <input
              type="text"
              placeholder="Search Account ID (e.g. 800737690)..."
              value={searchAccount}
              onChange={(e) => setSearchAccount(e.target.value)}
              className="pl-9 pr-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-brand-purple bg-white w-72"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="px-4 py-2 bg-brand-purple text-white text-sm font-semibold rounded-lg hover:bg-indigo-600 transition-colors flex items-center space-x-1"
          >
            <Sparkles className="w-4 h-4" />
            <span>Center Graph</span>
          </button>
        </form>
      </div>

      {/* Scenario Selector Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
        {scenarios.map((s) => {
          const isSelected = selectedScenario === s.id;
          return (
            <button
              key={s.id}
              onClick={() => loadScenarioGraph(s.id)}
              className={`text-left p-3.5 rounded-xl border transition-all ${
                isSelected
                  ? 'border-brand-purple bg-purple-50/70 shadow-sm ring-2 ring-brand-purple/20'
                  : 'border-gray-200 bg-white hover:border-gray-300 hover:bg-gray-50'
              }`}
            >
              <div className="flex items-center justify-between mb-1.5">
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                  s.riskLevel === 'CRITICAL' ? 'bg-red-100 text-red-700' : 'bg-orange-100 text-orange-700'
                }`}>
                  {s.riskLevel} RISK ({s.riskScore || 90})
                </span>
                <span className="text-xs font-mono text-gray-500 font-semibold">{s.pattern}</span>
              </div>
              <h3 className="text-xs font-bold text-gray-900 line-clamp-1">{s.title}</h3>
              <p className="text-[11px] text-gray-500 line-clamp-2 mt-1">{s.description}</p>
              <div className="flex items-center justify-between mt-2 pt-2 border-t border-gray-100 text-[11px]">
                <span className="text-gray-500">Root: <strong className="font-mono text-gray-700">{s.rootAccount}</strong></span>
                <span className="font-semibold text-brand-purple">{s.totalVolume}</span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Main Graph & Inspector Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Graph Canvas */}
        <div className="lg:col-span-3 bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden flex flex-col h-[640px]">
          {/* Graph Toolbar */}
          <div className="px-4 py-3 border-b border-gray-200 bg-gray-50 flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="flex items-center space-x-3">
              <span className="font-semibold text-gray-700 flex items-center space-x-1">
                <Layers className="w-3.5 h-3.5 text-brand-purple" />
                <span>Active Pattern:</span>
                <span className="text-brand-purple font-bold">{currentScenObj?.title}</span>
              </span>
              <span className="text-gray-400">|</span>
              <span className="text-gray-600">
                Nodes: <strong className="text-gray-900">{filteredNodes.length}</strong>
              </span>
              <span className="text-gray-600">
                Edges: <strong className="text-gray-900">{filteredEdges.length}</strong>
              </span>
            </div>

            {/* Filter controls */}
            <div className="flex items-center space-x-2">
              <select
                value={minRisk}
                onChange={(e) => setMinRisk(e.target.value)}
                className="bg-white border border-gray-200 rounded px-2 py-1 text-xs font-medium text-gray-700 focus:outline-none"
              >
                <option value="ALL">All Risk Tiers</option>
                <option value="CRITICAL">Critical Only</option>
                <option value="HIGH">High Only</option>
                <option value="MEDIUM">Medium Only</option>
              </select>

              <select
                value={relFilter}
                onChange={(e) => setRelFilter(e.target.value)}
                className="bg-white border border-gray-200 rounded px-2 py-1 text-xs font-medium text-gray-700 focus:outline-none"
              >
                <option value="ALL">All Relationship Types</option>
                <option value="SHARED_OWNER">Shared Owner</option>
                <option value="BENEFICIAL_OWNER">Beneficial Owner</option>
                <option value="BUSINESS_ASSOCIATE">Business Associate</option>
                <option value="RELATED_ACCOUNT">Related Account</option>
              </select>

              <button
                onClick={() => loadScenarioGraph(selectedScenario)}
                className="p-1 text-gray-500 hover:text-brand-purple hover:bg-white rounded transition-colors"
                title="Reset layout"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              </button>
            </div>
          </div>

          {/* Canvas Area */}
          <div className="flex-1 w-full h-full relative bg-slate-50">
            <ReactFlow
              nodes={filteredNodes}
              edges={filteredEdges}
              onNodesChange={onNodesChange}
              onEdgesChange={onEdgesChange}
              onNodeClick={onNodeClick}
              fitView
              attributionPosition="bottom-left"
            >
              <Background color="#cbd5e1" gap={16} size={1} />
              <Controls className="bg-white shadow-md rounded-lg border border-gray-200 p-1" />
              <MiniMap 
                nodeStrokeColor="#4f46e5"
                nodeColor="#cbd5e1"
                className="bg-white/90 border border-gray-200 rounded-lg shadow-sm"
              />
            </ReactFlow>

            {/* Quick Legend */}
            <div className="absolute bottom-4 left-4 bg-white/90 backdrop-blur px-3 py-2 rounded-lg border border-gray-200 shadow-sm text-[11px] space-y-1">
              <div className="font-bold text-gray-700 mb-1">Risk Rating Legend</div>
              <div className="flex items-center space-x-2">
                <span className="w-2.5 h-2.5 rounded-full bg-red-600"></span>
                <span>Critical Risk (Score &ge; 80)</span>
              </div>
              <div className="flex items-center space-x-2">
                <span className="w-2.5 h-2.5 rounded-full bg-orange-500"></span>
                <span>High Risk (Score 65-79)</span>
              </div>
              <div className="flex items-center space-x-2">
                <span className="w-2.5 h-2.5 rounded-full bg-blue-600"></span>
                <span>Target Node / Central Entity</span>
              </div>
            </div>
          </div>
        </div>

        {/* Node Detail & Forensics Inspector Drawer */}
        <div className="lg:col-span-1 bg-white rounded-xl shadow-sm border border-gray-200 p-5 flex flex-col justify-between h-[640px] overflow-y-auto">
          {selectedNode ? (
            <div className="space-y-4">
              <div className="flex justify-between items-start border-b border-gray-100 pb-3">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400">Selected Node Forensics</span>
                  <h2 className="text-base font-bold text-gray-900 mt-0.5">{selectedNode.entityName || selectedNode.account_id}</h2>
                  <p className="font-mono text-xs text-brand-purple font-semibold">{selectedNode.account_id}</p>
                </div>
                <span className={`px-2 py-0.5 rounded text-xs font-bold ${
                  selectedNode.riskLevel === 'CRITICAL' ? 'bg-red-100 text-red-700' :
                  selectedNode.riskLevel === 'HIGH' ? 'bg-orange-100 text-orange-700' :
                  'bg-yellow-100 text-yellow-700'
                }`}>
                  {selectedNode.riskScore}/100
                </span>
              </div>

              {/* Attributes */}
              <div className="space-y-2.5 text-xs">
                <div className="flex justify-between py-1.5 border-b border-gray-50">
                  <span className="text-gray-500 flex items-center space-x-1">
                    <MapPin className="w-3.5 h-3.5 text-gray-400" />
                    <span>Jurisdiction:</span>
                  </span>
                  <strong className="text-gray-800">{selectedNode.country || 'Global'}</strong>
                </div>

                <div className="flex justify-between py-1.5 border-b border-gray-50">
                  <span className="text-gray-500 flex items-center space-x-1">
                    <Briefcase className="w-3.5 h-3.5 text-gray-400" />
                    <span>Occupation:</span>
                  </span>
                  <strong className="text-gray-800">{selectedNode.occupation || 'Commercial Trading'}</strong>
                </div>

                <div className="flex justify-between py-1.5 border-b border-gray-50">
                  <span className="text-gray-500 flex items-center space-x-1">
                    <AlertTriangle className="w-3.5 h-3.5 text-gray-400" />
                    <span>Fraud Complaints:</span>
                  </span>
                  <strong className={selectedNode.complaintsCount > 0 ? "text-red-600 font-bold" : "text-gray-800"}>
                    {selectedNode.complaintsCount || 0} Recorded
                  </strong>
                </div>

                <div className="flex justify-between py-1.5 border-b border-gray-50">
                  <span className="text-gray-500 flex items-center space-x-1">
                    <Network className="w-3.5 h-3.5 text-gray-400" />
                    <span>Centrality Degree:</span>
                  </span>
                  <strong className="text-gray-800">{selectedNode.degree || 3} Connections</strong>
                </div>
              </div>

              {/* Risk Breakdown Bar */}
              <div className="bg-gray-50 p-3 rounded-lg border border-gray-100 space-y-1.5">
                <div className="flex justify-between text-xs font-semibold">
                  <span className="text-gray-600">Composite Risk Rating</span>
                  <span className="text-brand-purple">{selectedNode.riskLevel}</span>
                </div>
                <div className="w-full bg-gray-200 h-2 rounded-full overflow-hidden">
                  <div 
                    className={`h-full ${
                      selectedNode.riskScore >= 80 ? 'bg-red-500' :
                      selectedNode.riskScore >= 65 ? 'bg-orange-500' : 'bg-yellow-500'
                    }`}
                    style={{ width: `${selectedNode.riskScore}%` }}
                  ></div>
                </div>
                <p className="text-[11px] text-gray-500 pt-1">
                  Evaluated from KYC sanctions flags, fraud complaints registry, and Graph Centrality metrics.
                </p>
              </div>

              {/* Key Anomaly Indicators */}
              <div className="space-y-1.5">
                <span className="text-[11px] font-bold text-gray-700 uppercase">Top Network Risk Indicators</span>
                <div className="space-y-1">
                  <div className="text-[11px] bg-red-50 text-red-800 px-2.5 py-1.5 rounded border border-red-100 flex items-start space-x-1.5">
                    <ShieldAlert className="w-3.5 h-3.5 text-red-600 shrink-0 mt-0.5" />
                    <span>High graph centrality linked to corporate shells.</span>
                  </div>
                  <div className="text-[11px] bg-orange-50 text-orange-800 px-2.5 py-1.5 rounded border border-orange-100 flex items-start space-x-1.5">
                    <AlertTriangle className="w-3.5 h-3.5 text-orange-600 shrink-0 mt-0.5" />
                    <span>Shared directorship exceeding 70% ownership.</span>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="text-center py-16 text-gray-400">
              <Network className="w-10 h-10 mx-auto mb-2 opacity-40" />
              <p className="text-xs">Click on any node in the graph to inspect detailed forensics.</p>
            </div>
          )}

          {/* Action Buttons */}
          <div className="pt-4 border-t border-gray-100 space-y-2">
            <button
              onClick={() => {
                if (selectedNode) {
                  navigate(`/cases/${selectedNode.account_id}`);
                }
              }}
              className="w-full py-2 bg-brand-purple text-white text-xs font-bold rounded-lg hover:bg-indigo-600 transition-colors flex items-center justify-center space-x-1.5"
            >
              <span>Open Case Investigation</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>

            <button
              onClick={() => navigate('/transactions')}
              className="w-full py-2 bg-gray-100 text-gray-700 text-xs font-bold rounded-lg hover:bg-gray-200 transition-colors flex items-center justify-center space-x-1.5"
            >
              <Eye className="w-3.5 h-3.5" />
              <span>Trace Ledger Transfers</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
