import { BrowserRouter, Route, Routes, Navigate } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AppProvider, useApp } from "@/context/AppContext";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import LoginPage from "@/pages/LoginPage";
import MenuPage from "@/pages/MenuPage";
import CartPage from "@/pages/CartPage";
import OrdersPage from "@/pages/OrdersPage";
import OrderHistoryPage from "@/pages/OrderHistoryPage";
import FeedbackPage from "@/pages/FeedbackPage";
import UserSettingsPage from "@/pages/UserSettingsPage";
import AdminDashboard from "@/pages/admin/AdminDashboard";
import AdminMenuPage from "@/pages/admin/AdminMenuPage";
import AdminOrdersPage from "@/pages/admin/AdminOrdersPage";
import AdminFeedbackPage from "@/pages/admin/AdminFeedbackPage";
import AdminReportsPage from "@/pages/admin/AdminReportsPage";
import AdminSettingsPage from "@/pages/admin/AdminSettingsPage";
import AdminCreateOrderPage from "@/pages/admin/AdminCreateOrderPage";
import AppHeader from "@/components/AppHeader";
import OrderReadyToast from "@/components/OrderReadyToast";
import AdminNewOrderToast from "@/components/AdminNewOrderToast";
import NotFound from "@/pages/NotFound";
import { Loading } from "@/components/Loading";

const AppRoutes = () => {
  const { user, authLoading } = useApp();

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loading message="Checking account session..." size="lg" />
      </div>
    );
  }

  if (!user) return <LoginPage />;

  return (
    <div className="min-h-screen bg-background">
      <AppHeader />
      {user.role === 'student' && <OrderReadyToast />}
      {user.role === 'admin' && <AdminNewOrderToast />}
      <Routes>
        {user.role === 'admin' ? (
          <>
            <Route path="/admin" element={<AdminDashboard />} />
            <Route path="/admin/menu" element={<AdminMenuPage />} />
            <Route path="/admin/orders" element={<AdminOrdersPage />} />
            <Route path="/admin/orders/create" element={<AdminCreateOrderPage />} />
            <Route path="/admin/feedback" element={<AdminFeedbackPage />} />
            <Route path="/admin/reports" element={<AdminReportsPage />} />
            <Route path="/admin/settings" element={<AdminSettingsPage />} />
            <Route path="*" element={<Navigate to="/admin" />} />
          </>
        ) : (
          <>
            <Route path="/menu" element={<MenuPage />} />
            <Route path="/cart" element={<CartPage />} />
            <Route path="/orders" element={<OrdersPage />} />
            <Route path="/orders/history" element={<OrderHistoryPage />} />
            <Route path="/feedback" element={<FeedbackPage />} />
            <Route path="/settings" element={<UserSettingsPage />} />
            <Route path="*" element={<Navigate to="/menu" />} />
          </>
        )}
      </Routes>
    </div>
  );
};

const App = () => (
  <ErrorBoundary>
    <AppProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <AppRoutes />
        </BrowserRouter>
      </TooltipProvider>
    </AppProvider>
  </ErrorBoundary>
);

export default App;
