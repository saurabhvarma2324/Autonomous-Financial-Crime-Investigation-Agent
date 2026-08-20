import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import MainLayout from './layouts/MainLayout';
import Dashboard from './pages/Dashboard';
import Cases from './pages/Cases';
import CaseInvestigation from './pages/CaseInvestigation';
import Transactions from './pages/Transactions';
import NetworkAnalysis from './pages/NetworkAnalysis';
import RiskAnalytics from './pages/RiskAnalytics';
import Reports from './pages/Reports';
import Alerts from './pages/Alerts';
import AuditLogs from './pages/AuditLogs';
import Settings from './pages/Settings';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<MainLayout />}>
          <Route index element={<Dashboard />} />
          <Route path="cases" element={<Cases />} />
          <Route path="cases/:caseId" element={<CaseInvestigation />} />
          <Route path="transactions" element={<Transactions />} />
          <Route path="network" element={<NetworkAnalysis />} />
          <Route path="risk" element={<RiskAnalytics />} />
          <Route path="reports" element={<Reports />} />
          <Route path="alerts" element={<Alerts />} />
          <Route path="audit" element={<AuditLogs />} />
          <Route path="settings" element={<Settings />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
