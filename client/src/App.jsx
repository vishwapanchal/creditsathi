import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { Provider } from "react-redux";
import store from "./store/store";
import AppLayout from "./components/AppLayout";
import ProtectedRoute from "./components/ProtectedRoute";
import LandingPage from "./pages/LandingPage";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import DashboardPage from "./pages/DashboardPage";
import MSMEOnboardingPage from "./pages/MSMEOnboardingPage";
import MSMEListPage from "./pages/MSMEListPage";
import DataUploadPage from "./pages/DataUploadPage";
import LoanPage from "./pages/LoanPage";
import DocumentsPage from "./pages/DocumentsPage";
import InvoiceParserPage from "./pages/InvoiceParserPage";
import SettingsPage from "./pages/SettingsPage";
import AdminPage from "./pages/AdminPage";

function App() {
  return (
    <Provider store={store}>
      <BrowserRouter
        future={{
          v7_startTransition: true,
          v7_relativeSplatPath: true,
        }}
      >
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />

          {/* Protected Routes — App Layout */}
          <Route
            path="/"
            element={
              <ProtectedRoute>
                <AppLayout />
              </ProtectedRoute>
            }
          >
            <Route path="dashboard" element={<DashboardPage />} />
            <Route path="msme/onboard" element={<MSMEOnboardingPage />} />
            <Route path="msmes" element={<MSMEListPage />} />
            <Route path="data-upload" element={<DataUploadPage />} />
            <Route path="loans" element={<LoanPage />} />
            <Route path="documents" element={<DocumentsPage />} />
            <Route path="invoice-parser" element={<InvoiceParserPage />} />
            <Route path="settings" element={<SettingsPage />} />
            <Route path="admin" element={<AdminPage />} />
          </Route>

          {/* Catch-all */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </Provider>
  );
}

export default App;
