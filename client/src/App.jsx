import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import { LanguageProvider } from './context/LanguageContext';
import ProtectedRoute from './components/ProtectedRoute';
import AuthLayout from './layouts/AuthLayout';
import AdminLayout from './layouts/AdminLayout';
import VendorLayout from './layouts/VendorLayout';
import BuyerLayout from './layouts/BuyerLayout';
import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';
import VerificationPending from './pages/auth/VerificationPending';
import DashboardPage from './pages/admin/DashboardPage';
import VerificationsPage from './pages/admin/VerificationsPage';
import UsersPage from './pages/admin/UsersPage';
import CategoriesPage from './pages/admin/CategoriesPage';
import VendorDashboardPage from './pages/vendor/VendorDashboardPage';
import ProductsPage from './pages/vendor/ProductsPage';
import VendorProductDetailPage from './pages/vendor/ProductDetailPage';
import InventoryPage from './pages/vendor/InventoryPage';
import AnalyticsPage from './pages/vendor/AnalyticsPage';
import VendorProfilePage from './pages/vendor/VendorProfilePage';
import BuyerDashboardPage from './pages/buyer/BuyerDashboardPage';
import MarketplacePage from './pages/buyer/MarketplacePage';
import ProductDetailPage from './pages/buyer/ProductDetailPage';
import CartPage from './pages/buyer/CartPage';
import CheckoutPage from './pages/buyer/CheckoutPage';
import QuotesPage from './pages/buyer/QuotesPage';
import QuoteDetailPage from './pages/buyer/QuoteDetailPage';
import OrdersPage from './pages/buyer/OrdersPage';
import OrderDetailPage from './pages/buyer/OrderDetailPage';
import AddressesPage from './pages/buyer/AddressesPage';
import BuyerProfilePage from './pages/buyer/BuyerProfilePage';

function RootRedirect() {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (!user) return <Navigate to="/login" />;
  if (user.role === 'admin') return <Navigate to="/admin/dashboard" />;
  if (user.role === 'vendor') return <Navigate to="/vendor/dashboard" />;
  return <Navigate to="/buyer/dashboard" />;
}

function App() {
  return (
    <BrowserRouter>
      <LanguageProvider>
        <AuthProvider>
          <Toaster position="top-right" />
          <Routes>
            <Route path="/" element={<RootRedirect />} />

            {/* Auth Routes */}
            <Route element={<AuthLayout />}>
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route path="/verification-pending" element={<VerificationPending />} />
            </Route>

            {/* Admin Routes */}
            <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
              <Route element={<AdminLayout />}>
                <Route path="/admin/dashboard" element={<DashboardPage />} />
                <Route path="/admin/verifications" element={<VerificationsPage />} />
                <Route path="/admin/users" element={<UsersPage />} />
                <Route path="/admin/categories" element={<CategoriesPage />} />
              </Route>
            </Route>

            {/* Vendor Routes */}
            <Route element={<ProtectedRoute allowedRoles={['vendor']} />}>
              <Route element={<VendorLayout />}>
                <Route path="/vendor/dashboard" element={<VendorDashboardPage />} />
                <Route path="/vendor/products" element={<ProductsPage />} />
                <Route path="/vendor/products/:id" element={<VendorProductDetailPage />} />
                <Route path="/vendor/inventory" element={<InventoryPage />} />
                <Route path="/vendor/analytics" element={<AnalyticsPage />} />
                <Route path="/vendor/profile" element={<VendorProfilePage />} />
              </Route>
            </Route>

            {/* Buyer Routes */}
            <Route element={<ProtectedRoute allowedRoles={['buyer']} />}>
              <Route element={<BuyerLayout />}>
                <Route path="/buyer/dashboard" element={<BuyerDashboardPage />} />
                <Route path="/buyer/marketplace" element={<MarketplacePage />} />
                <Route path="/buyer/marketplace/:id" element={<ProductDetailPage />} />
                <Route path="/buyer/cart" element={<CartPage />} />
                <Route path="/buyer/checkout" element={<CheckoutPage />} />
                <Route path="/buyer/quotes" element={<QuotesPage />} />
                <Route path="/buyer/quotes/:id" element={<QuoteDetailPage />} />
                <Route path="/buyer/orders" element={<OrdersPage />} />
                <Route path="/buyer/orders/:id" element={<OrderDetailPage />} />
                <Route path="/buyer/addresses" element={<AddressesPage />} />
                <Route path="/buyer/profile" element={<BuyerProfilePage />} />
              </Route>
            </Route>

            {/* 404 */}
            <Route path="*" element={<div className="p-10 text-center text-xl">404 - Page Not Found</div>} />
          </Routes>
        </AuthProvider>
      </LanguageProvider>
    </BrowserRouter>
  );
}

export default App;
