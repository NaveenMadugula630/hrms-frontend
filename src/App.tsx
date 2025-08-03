import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import Layout from './components/Layout/Layout';
import Login from './components/Auth/Login';
import Dashboard from './components/Dashboard/Dashboard';
import OnboardingList from './components/Onboarding/OnboardingList';
import OnboardingForm from './components/Onboarding/OnboardingForm';
import TimesheetList from './components/Timesheets/TimesheetList';
import TimesheetForm from './components/Timesheets/TimesheetForm';
import ContractList from './components/Contracts/ContractList';
import ContractForm from './components/Contracts/ContractForm';
import ImmigrationList from './components/Immigration/ImmigrationList';
import ImmigrationForm from './components/Immigration/ImmigrationForm';
import CEOApprovalsList from './components/CEOApprovals/CEOApprovalsList';
import CEOApprovalsForm from './components/CEOApprovals/CEOApprovalsForm';
import SPOCList from './components/SPOC/SPOCList';
import SPOCForm from './components/SPOC/SPOCForm';
import FinancialsList from './components/Financials/FinancialsList';
import FinancialsForm from './components/Financials/FinancialsForm';
import ComplianceList from './components/Compliance/ComplianceList';
import ComplianceForm from './components/Compliance/ComplianceForm';
import SalesList from './components/Sales/SalesList';
import ConsultantRecordForm from './components/ConsultantRecords/ConsultantRecordForm';
import SettingsList from './components/Settings/SettingsList';

const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-lg text-gray-600">Loading...</div>
      </div>
    );
  }

  return user ? <>{children}</> : <Navigate to="/login" />;
};

const AppRoutes: React.FC = () => {
  const { user } = useAuth();

  return (
    <Routes>
      <Route 
        path="/login" 
        element={user ? <Navigate to="/dashboard" /> : <Login />} 
      />
      <Route
        path="/"
        element={
          <ProtectedRoute>
            <Layout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="/dashboard" />} />
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="onboarding" element={<OnboardingList />} />
        <Route path="onboarding/new" element={<OnboardingForm />} />
        <Route path="onboarding/edit/:employeeId" element={<OnboardingForm />} />
        <Route path="immigration" element={<ImmigrationList />} />
        <Route path="immigration/new" element={<ImmigrationForm />} />
        <Route path="immigration/edit/:immigrationId" element={<ImmigrationForm />} />
        <Route path="immigration/view/:immigrationId" element={<ImmigrationForm />} />
        <Route path="timesheets" element={<TimesheetList />} />
        <Route path="timesheets/new" element={<TimesheetForm />} />
        <Route path="timesheets/edit/:timesheetId" element={<TimesheetForm />} />
        <Route path="contracts" element={<ContractList />} />
        <Route path="contracts/new" element={<ContractForm />} />
        <Route path="contracts/edit/:contractId" element={<ContractForm />} />
        <Route path="contracts/view/:contractId" element={<ContractForm />} />
        <Route path="ceo-approvals" element={<CEOApprovalsList />} />
        <Route path="ceo-approvals/review/:approvalId" element={<CEOApprovalsForm />} />
        <Route path="spoc" element={<SPOCList />} />
        <Route path="spoc/new" element={<SPOCForm />} />
        <Route path="spoc/edit/:spocId" element={<SPOCForm />} />
        <Route path="spoc/view/:spocId" element={<SPOCForm />} />
        <Route path="financials" element={<FinancialsList />} />
        <Route path="financials/new" element={<FinancialsForm />} />
        <Route path="financials/edit/:financialId" element={<FinancialsForm />} />
        <Route path="financials/view/:financialId" element={<FinancialsForm />} />
        <Route path="compliance" element={<ComplianceList />} />
        <Route path="compliance/new" element={<ComplianceForm />} />
        <Route path="compliance/edit/:complianceId" element={<ComplianceForm />} />
        <Route path="compliance/view/:complianceId" element={<ComplianceForm />} />
        <Route path="sales" element={<SalesList />} />
        <Route path="consultant-records/new" element={<ConsultantRecordForm />} />
        <Route path="consultant-records/edit/:recordId" element={<ConsultantRecordForm />} />
        <Route path="consultant-records/view/:recordId" element={<ConsultantRecordForm />} />
        <Route path="reports" element={<div className="p-6">Reports Module - Coming Soon</div>} />
        <Route path="settings" element={<SettingsList />} />
      </Route>
    </Routes>
  );
};

const App: React.FC = () => {
  return (
    <AuthProvider>
      <Router>
        <div className="App">
          <AppRoutes />
        </div>
      </Router>
    </AuthProvider>
  );
};

export default App;
