import React from 'react';
import { NavLink } from 'react-router-dom';
import { 
  LayoutDashboard, Briefcase, Activity, Share2, 
  ShieldAlert, FileText, Bell, History, Settings, ShieldCheck
} from 'lucide-react';
import { MOCK_ALERTS } from '../data/mockData';

const navItems = [
  { name: 'Dashboard', path: '/', icon: LayoutDashboard },
  { name: 'Cases', path: '/cases', icon: Briefcase },
  { name: 'Transactions', path: '/transactions', icon: Activity },
  { name: 'Network Analysis', path: '/network', icon: Share2 },
  { name: 'Risk Analytics', path: '/risk', icon: ShieldAlert },
  { name: 'Reports', path: '/reports', icon: FileText },
  { name: 'Alerts', path: '/alerts', icon: Bell, badge: MOCK_ALERTS.length },
  { name: 'Audit Logs', path: '/audit', icon: History },
  { name: 'Settings', path: '/settings', icon: Settings },
];

export default function Sidebar() {
  return (
    <div className="w-64 bg-brand-dark text-white flex flex-col h-screen fixed top-0 left-0 z-40 border-r border-indigo-950/50">
      <div className="p-6">
        <div className="flex items-center space-x-2.5">
          <div className="p-1.5 bg-brand-purple rounded-xl text-white shadow-md">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl font-extrabold text-white tracking-wide">ArthaDrishti</h1>
            <p className="text-[10px] text-indigo-300 font-medium tracking-wider uppercase opacity-80">AI AML Surveillance</p>
          </div>
        </div>
      </div>

      <nav className="flex-1 px-4 space-y-1.5 overflow-y-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.name}
              to={item.path}
              className={({ isActive }) =>
                `flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                  isActive 
                    ? 'bg-brand-purple text-white shadow-md shadow-indigo-600/30' 
                    : 'text-indigo-200/80 hover:bg-white/10 hover:text-white'
                }`
              }
            >
              <div className="flex items-center space-x-3">
                <Icon className="w-4 h-4" />
                <span>{item.name}</span>
              </div>
              {item.badge && (
                <span className="bg-rose-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full shadow-xs">
                  {item.badge}
                </span>
              )}
            </NavLink>
          );
        })}
      </nav>

      <div className="p-4 border-t border-white/10 mx-4 mb-2">
        <div className="flex items-center justify-between text-[11px] text-indigo-200/70">
          <span className="flex items-center space-x-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
            <span>Dataset Pipeline</span>
          </span>
          <span className="font-mono text-[10px] font-bold text-white bg-white/10 px-2 py-0.5 rounded">
            118k KYC
          </span>
        </div>
      </div>
    </div>
  );
}
