import React, { useState, useEffect, useRef } from 'react';
import { Search, Bell, User, ShieldAlert, ArrowRight, X, ExternalLink } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { MOCK_CASES, MOCK_ALERTS, MOCK_TRANSACTIONS } from '../data/mockData';

export default function Topbar() {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [showSearchDropdown, setShowSearchDropdown] = useState(false);
  const [showAlertsDropdown, setShowAlertsDropdown] = useState(false);
  const searchRef = useRef(null);
  const alertRef = useRef(null);

  useEffect(() => {
    if (!searchQuery.trim()) {
      setSearchResults([]);
      return;
    }
    const q = searchQuery.toLowerCase();
    
    // Find matching cases
    const matchingCases = MOCK_CASES.filter(c => 
      c.id.toLowerCase().includes(q) ||
      c.primaryAccount.toLowerCase().includes(q) ||
      c.entityName.toLowerCase().includes(q)
    ).slice(0, 3).map(c => ({
      type: 'CASE',
      title: `${c.id} - ${c.entityName}`,
      subtitle: `Account: ${c.primaryAccount} &bull; Score: ${c.riskScore}`,
      link: `/cases/${c.id}`
    }));

    // Find matching transactions
    const matchingTxns = MOCK_TRANSACTIONS.filter(t =>
      t.id.toLowerCase().includes(q) ||
      t.sender.toLowerCase().includes(q) ||
      t.receiver.toLowerCase().includes(q)
    ).slice(0, 2).map(t => ({
      type: 'TRANSACTION',
      title: `${t.id}: ${t.formattedAmount} (${t.type})`,
      subtitle: `${t.sender} &rarr; ${t.receiver}`,
      link: `/transactions`
    }));

    setSearchResults([...matchingCases, ...matchingTxns]);
  }, [searchQuery]);

  // Click outside listener
  useEffect(() => {
    function handleClickOutside(event) {
      if (searchRef.current && !searchRef.current.contains(event.target)) {
        setShowSearchDropdown(false);
      }
      if (alertRef.current && !alertRef.current.contains(event.target)) {
        setShowAlertsDropdown(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-8 ml-64 sticky top-0 z-30 shadow-xs">
      {/* Global Dynamic Autocomplete Search */}
      <div className="relative w-96" ref={searchRef}>
        <div className="flex items-center bg-gray-100/80 rounded-xl px-3.5 py-2 border border-gray-200/60 focus-within:ring-2 focus-within:ring-brand-purple focus-within:bg-white transition-all">
          <Search className="w-4 h-4 text-gray-400 shrink-0" />
          <input
            type="text"
            placeholder="Search cases, accounts, entities, wires..."
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setShowSearchDropdown(true);
            }}
            onFocus={() => setShowSearchDropdown(true)}
            className="bg-transparent border-none outline-none ml-2.5 w-full text-xs font-medium text-gray-800 placeholder-gray-400"
          />
          {searchQuery && (
            <button onClick={() => setSearchQuery('')} className="text-gray-400 hover:text-gray-600">
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Autocomplete Dropdown */}
        {showSearchDropdown && searchResults.length > 0 && (
          <div className="absolute top-12 left-0 w-full bg-white rounded-xl shadow-xl border border-gray-200 py-2 z-50 animate-in fade-in slide-in-from-top-1">
            <div className="px-3 py-1 text-[10px] uppercase font-bold text-gray-400 tracking-wider">
              Quick Navigation Matches
            </div>
            {searchResults.map((res, i) => (
              <button
                key={i}
                onClick={() => {
                  navigate(res.link);
                  setShowSearchDropdown(false);
                  setSearchQuery('');
                }}
                className="w-full text-left px-3 py-2 hover:bg-purple-50 flex items-center justify-between group transition-colors"
              >
                <div>
                  <div className="flex items-center space-x-1.5">
                    <span className={`text-[9px] font-bold px-1.5 py-0.2 rounded ${
                      res.type === 'CASE' ? 'bg-purple-100 text-brand-purple' : 'bg-blue-100 text-blue-800'
                    }`}>
                      {res.type}
                    </span>
                    <span className="text-xs font-bold text-gray-900 group-hover:text-brand-purple">{res.title}</span>
                  </div>
                  <p className="text-[11px] text-gray-500 mt-0.5" dangerouslySetInnerHTML={{ __html: res.subtitle }}></p>
                </div>
                <ArrowRight className="w-3.5 h-3.5 text-gray-400 group-hover:text-brand-purple group-hover:translate-x-0.5 transition-all" />
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Right controls */}
      <div className="flex items-center space-x-4">
        {/* Alerts Notification Button */}
        <div className="relative" ref={alertRef}>
          <button 
            onClick={() => setShowAlertsDropdown(!showAlertsDropdown)}
            className="p-2 text-gray-500 hover:text-brand-purple hover:bg-gray-100 rounded-xl transition-colors relative"
            title="Real-time AML Alerts"
          >
            <Bell className="w-5 h-5" />
            <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-red-500 rounded-full ring-2 ring-white animate-pulse"></span>
          </button>

          {/* Notifications Dropdown */}
          {showAlertsDropdown && (
            <div className="absolute right-0 top-12 w-80 bg-white rounded-xl shadow-xl border border-gray-200 py-2 z-50">
              <div className="px-4 py-2 border-b border-gray-100 flex justify-between items-center">
                <span className="text-xs font-bold text-gray-900">Active Surveillance Alerts</span>
                <button 
                  onClick={() => {
                    navigate('/alerts');
                    setShowAlertsDropdown(false);
                  }} 
                  className="text-[11px] text-brand-purple font-semibold hover:underline"
                >
                  View All &rarr;
                </button>
              </div>
              <div className="divide-y divide-gray-50 max-h-64 overflow-y-auto">
                {MOCK_ALERTS.slice(0, 3).map((a) => (
                  <div 
                    key={a.id}
                    onClick={() => {
                      navigate(`/cases/${a.accountId}`);
                      setShowAlertsDropdown(false);
                    }}
                    className="p-3 hover:bg-gray-50 cursor-pointer text-xs space-y-1 transition-colors"
                  >
                    <div className="flex justify-between items-center">
                      <span className="font-bold text-gray-900 line-clamp-1">{a.category}</span>
                      <span className="text-[10px] font-bold text-red-600 bg-red-50 px-1.5 py-0.5 rounded">{a.severity}</span>
                    </div>
                    <p className="text-gray-500 text-[11px] line-clamp-2">{a.description}</p>
                    <p className="text-[10px] text-gray-400">{a.timestamp}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* User Badge */}
        <div className="flex items-center space-x-3 pl-2 border-l border-gray-200">
          <div className="w-8 h-8 bg-brand-purple rounded-xl flex items-center justify-center text-white font-bold text-xs shadow-xs">
            SA
          </div>
          <div className="text-xs">
            <p className="font-bold text-gray-800">Senior AML Analyst</p>
            <p className="text-[10px] text-gray-400">FIU Forensics Unit</p>
          </div>
        </div>
      </div>
    </div>
  );
}
