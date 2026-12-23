import React, { Suspense, lazy, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Outlet, useLocation } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { StoreProvider } from './context/StoreContext';
import { CartProvider } from './context/CartContext';
import { FavouritesProvider } from './context/FavouritesContext';
import { ToastProvider } from './components/ui/Toast';
import { Navbar } from './components/layout/Navbar';
import { Footer } from './components/layout/Footer';
import { CartDrawer } from './components/layout/CartDrawer';

// Eagerly load HomePage for fastest initial paint (LCP)
import { HomePage } from './pages/HomePage';

// Lazy-load secondary & admin routes for smaller initial JS bundle
const ShopPage = lazy(() => import('./pages/ShopPage').then((m) => ({ default: m.ShopPage })));
const ProductDetailPage = lazy(() =>
  import('./pages/ProductDetailPage').then((m) => ({ default: m.ProductDetailPage }))
);
const CheckoutPage = lazy(() =>
  import('./pages/CheckoutPage').then((m) => ({ default: m.CheckoutPage }))
);
const OrderConfirmationPage = lazy(() =>
  import('./pages/OrderConfirmationPage').then((m) => ({ default: m.OrderConfirmationPage }))
);
const OrderApprovalPage = lazy(() =>
  import('./pages/OrderApprovalPage').then((m) => ({ default: m.OrderApprovalPage }))
);
const PaymentPage = lazy(() =>
  import('./pages/PaymentPage').then((m) => ({ default: m.PaymentPage }))
);
const CornerLoginPage = lazy(() =>
  import('./pages/corner/CornerLoginPage').then((m) => ({ default: m.CornerLoginPage }))
);
const CornerDashboardPage = lazy(() =>
  import('./pages/corner/CornerDashboardPage').then((m) => ({ default: m.CornerDashboardPage }))
);
const TrackOrderPage = lazy(() =>
  import('./pages/TrackOrderPage').then((m) => ({ default: m.TrackOrderPage }))
);
const ContactPage = lazy(() =>
  import('./pages/ContactPage').then((m) => ({ default: m.ContactPage }))
);
const BulkOrderPage = lazy(() =>
  import('./pages/BulkOrderPage').then((m) => ({ default: m.BulkOrderPage }))
);
const FavouritesPage = lazy(() =>
  import('./pages/FavouritesPage').then((m) => ({ default: m.FavouritesPage }))
);
const AuthPage = lazy(() => import('./pages/AuthPage').then((m) => ({ default: m.AuthPage })));
const AccountPage = lazy(() =>
  import('./pages/AccountPage').then((m) => ({ default: m.AccountPage }))
);

const AdminLayout = lazy(() =>
  import('./pages/admin/AdminLayout').then((m) => ({ default: m.AdminLayout }))
);
const AdminLoginPage = lazy(() =>
  import('./pages/admin/AdminLoginPage').then((m) => ({ default: m.AdminLoginPage }))
);
const AdminOverviewPage = lazy(() =>
  import('./pages/admin/AdminOverviewPage').then((m) => ({ default: m.AdminOverviewPage }))
);
const AdminProductsPage = lazy(() =>
  import('./pages/admin/AdminProductsPage').then((m) => ({ default: m.AdminProductsPage }))
);
const AdminCategoriesPage = lazy(() =>
  import('./pages/admin/AdminCategoriesPage').then((m) => ({ default: m.AdminCategoriesPage }))
);
const AdminOrdersPage = lazy(() =>
  import('./pages/admin/AdminOrdersPage').then((m) => ({ default: m.AdminOrdersPage }))
);
const AdminDeliveryPage = lazy(() =>
  import('./pages/admin/AdminDeliveryPage').then((m) => ({ default: m.AdminDeliveryPage }))
);
const AdminSettingsPage = lazy(() =>
  import('./pages/admin/AdminSettingsPage').then((m) => ({ default: m.AdminSettingsPage }))
);
const AdminCornerMonitorPage = lazy(() =>
  import('./pages/admin/AdminCornerMonitorPage').then((m) => ({
    default: m.AdminCornerMonitorPage,
  }))
);

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname]);
  return null;
}

function PageLoader() {
  return (
    <div className="min-h-[45vh] flex items-center justify-center">
      <div className="h-8 w-8 rounded-full border-2 border-[#f3c4cf] border-t-[#D11243] animate-spin" />
    </div>
  );
}

function StorefrontLayout() {
  const { pathname } = useLocation();
  return (
    <div className="min-h-screen flex flex-col bg-white">
      <Navbar />
      <main key={pathname} className="flex-1 animate-fade-in">
        <Suspense fallback={<PageLoader />}>
          <Outlet />
        </Suspense>
      </main>
      <Footer />
      <CartDrawer />
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <AuthProvider>
          <StoreProvider>
            <FavouritesProvider>
              <CartProvider>
                <ScrollToTop />
                <Suspense fallback={<PageLoader />}>
                  <Routes>
                    {/* Customer Storefront */}
                    <Route element={<StorefrontLayout />}>
                      <Route path="/" element={<HomePage />} />
                      <Route path="/shop" element={<ShopPage />} />
                      <Route path="/favourites" element={<FavouritesPage />} />
                      <Route path="/product/:slug" element={<ProductDetailPage />} />
                      <Route path="/checkout" element={<CheckoutPage />} />
                      <Route
                        path="/order-approval/:orderId"
                        element={<OrderApprovalPage />}
                      />
                      <Route
                        path="/payment/:orderId"
                        element={<PaymentPage />}
                      />
                      <Route
                        path="/order-confirmation/:orderId"
                        element={<OrderConfirmationPage />}
                      />
                      <Route path="/track-order" element={<TrackOrderPage />} />
                      <Route path="/bulk-order" element={<BulkOrderPage />} />
                      <Route path="/contact" element={<ContactPage />} />
                      <Route path="/auth" element={<AuthPage />} />
                      <Route path="/account" element={<AccountPage />} />
                    </Route>

                    {/* Chicken Corner Counter Approval Portal */}
                    <Route path="/corner/login" element={<CornerLoginPage />} />
                    <Route path="/corner" element={<CornerDashboardPage />} />

                    {/* Super Admin Login & Dashboard */}
                    <Route path="/admin/login" element={<AdminLoginPage />} />
                    <Route path="/admin" element={<AdminLayout />}>
                      <Route index element={<AdminOverviewPage />} />
                      <Route path="corner-monitor" element={<AdminCornerMonitorPage />} />
                      <Route path="products" element={<AdminProductsPage />} />
                      <Route path="categories" element={<AdminCategoriesPage />} />
                      <Route path="orders" element={<AdminOrdersPage />} />
                      <Route path="delivery" element={<AdminDeliveryPage />} />
                      <Route path="settings" element={<AdminSettingsPage />} />
                    </Route>

                    {/* Fallback */}
                    <Route element={<StorefrontLayout />}>
                      <Route path="*" element={<HomePage />} />
                    </Route>
                  </Routes>
                </Suspense>
              </CartProvider>
            </FavouritesProvider>
          </StoreProvider>
        </AuthProvider>
      </ToastProvider>
    </BrowserRouter>
  );
}
