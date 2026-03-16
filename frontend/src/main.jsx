import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import "./index.css";

import { QueryProvider } from "./providers/QueryProvider.jsx";
import { AuthProvider } from "./providers/AuthProvider.jsx";
import { TenantProvider } from "./providers/TenantProvider.jsx";
import { RealtimeProvider } from "./providers/RealtimeProvider.jsx";
import { ToastContainer } from "./components/ui/index.js";
import { ProtectedRoute } from "./components/shared/ProtectedRoute.jsx";

import { LandingPage } from "./pages/LandingPage.jsx";
import { LoginPage } from "./pages/LoginPage.jsx";
import { RegisterPage } from "./pages/RegisterPage.jsx";
import { AcceptInvitePage } from "./pages/AcceptInvitePage.jsx";
import { DashboardPage } from "./pages/DashboardPage.jsx";
import { VendorsPage } from "./pages/VendorsPage.jsx";
import { VendorNewPage } from "./pages/VendorNewPage.jsx";
import { VendorDetailPage } from "./pages/VendorDetailPage.jsx";
import { OrdersPage } from "./pages/OrdersPage.jsx";
import { OrderNewPage } from "./pages/OrderNewPage.jsx";
import { OrderDetailPage } from "./pages/OrderDetailPage.jsx";
import { OrderPayPage } from "./pages/OrderPayPage.jsx";
import { PaymentsPage } from "./pages/PaymentsPage.jsx";
import { TeamSettingsPage } from "./pages/TeamSettingsPage.jsx";
import { WebhookSettingsPage } from "./pages/WebhookSettingsPage.jsx";
import { ApiKeysPage } from "./pages/ApiKeysPage.jsx";
import { TenantSettingsPage } from "./pages/TenantSettingsPage.jsx";
import { AuditPage } from "./pages/AuditPage.jsx";

// Add global keyframe animations
const style = document.createElement("style");
style.textContent = `
  @keyframes spin { to { transform: rotate(360deg); } }
  @keyframes slideIn { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: translateY(0); } }
`;
document.head.appendChild(style);

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <QueryProvider>
      <AuthProvider>
        <BrowserRouter>
          <TenantProvider>
            <RealtimeProvider>
              <Routes>
                {/* Public routes */}
                <Route path="/" element={<LandingPage />} />
                <Route path="/login" element={<LoginPage />} />
                <Route path="/register" element={<RegisterPage />} />
                <Route path="/accept-invite" element={<AcceptInvitePage />} />

                {/* Protected routes */}
                <Route path="/dashboard" element={<ProtectedRoute><DashboardPage /></ProtectedRoute>} />
                <Route path="/vendors" element={<ProtectedRoute><VendorsPage /></ProtectedRoute>} />
                <Route path="/vendors/new" element={<ProtectedRoute requiredRole="manager"><VendorNewPage /></ProtectedRoute>} />
                <Route path="/vendors/:id" element={<ProtectedRoute><VendorDetailPage /></ProtectedRoute>} />
                <Route path="/orders" element={<ProtectedRoute><OrdersPage /></ProtectedRoute>} />
                <Route path="/orders/new" element={<ProtectedRoute requiredRole="manager"><OrderNewPage /></ProtectedRoute>} />
                <Route path="/orders/:id" element={<ProtectedRoute><OrderDetailPage /></ProtectedRoute>} />
                <Route path="/orders/:id/pay" element={<ProtectedRoute requiredRole="manager"><OrderPayPage /></ProtectedRoute>} />
                <Route path="/payments" element={<ProtectedRoute><PaymentsPage /></ProtectedRoute>} />
                <Route path="/settings/team" element={<ProtectedRoute requiredRole="admin"><TeamSettingsPage /></ProtectedRoute>} />
                <Route path="/settings/webhooks" element={<ProtectedRoute requiredRole="admin"><WebhookSettingsPage /></ProtectedRoute>} />
                <Route path="/settings/api-keys" element={<ProtectedRoute requiredRole="admin"><ApiKeysPage /></ProtectedRoute>} />
                <Route path="/settings/tenant" element={<ProtectedRoute requiredRole="admin"><TenantSettingsPage /></ProtectedRoute>} />
                <Route path="/audit" element={<ProtectedRoute requiredRole="admin"><AuditPage /></ProtectedRoute>} />

                {/* Fallback */}
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>

              <ToastContainer />
            </RealtimeProvider>
          </TenantProvider>
        </BrowserRouter>
      </AuthProvider>
    </QueryProvider>
  </StrictMode>
);