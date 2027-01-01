import { lazy, Suspense, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Link, useLocation } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';

const HomePage = lazy(() => import('./pages/HomePage'));
const MenuPage = lazy(() => import('./pages/MenuPage'));
const ProductDetailPage = lazy(() => import('./pages/ProductDetailPage'));
const CartPage = lazy(() => import('./pages/CartPage'));
const CheckoutPage = lazy(() => import('./pages/CheckoutPage'));
const OrderTrackingPage = lazy(() => import('./pages/OrderTrackingPage'));
const AdminLoginPage = lazy(() => import('./pages/AdminLoginPage'));
const AdminDashboardPage = lazy(() => import('./pages/AdminDashboardPage'));

function RouteLoading() {
  return (
    <div className="grid min-h-[70vh] place-items-center bg-espresso" role="status" aria-label="Loading page">
      <div className="h-8 w-8 animate-spin rounded-full border-2 border-saffron/20 border-t-saffron" />
    </div>
  );
}

function RouteMetadata() {
  const { pathname } = useLocation();

  useEffect(() => {
    const titles = {
      '/': 'ChaiPeCharcha — Garam Chai, Dil Se',
      '/menu': 'Menu — ChaiPeCharcha',
      '/cart': 'Your Cart — ChaiPeCharcha',
      '/checkout': 'Checkout — ChaiPeCharcha',
      '/track': 'Track Order — ChaiPeCharcha',
      '/admin': 'Admin Login — ChaiPeCharcha',
      '/admin/dashboard': 'Admin Dashboard — ChaiPeCharcha',
    };
    document.title = titles[pathname] || 'ChaiPeCharcha — Garam Chai, Dil Se';
  }, [pathname]);

  return null;
}

export default function App() {
  return (
    <BrowserRouter>
      <RouteMetadata />
      <Navbar />
      <main>
        <Suspense fallback={<RouteLoading />}>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/menu" element={<MenuPage />} />
            <Route path="/product/:id" element={<ProductDetailPage />} />
            <Route path="/cart" element={<CartPage />} />
            <Route path="/checkout" element={<CheckoutPage />} />
            <Route path="/track" element={<OrderTrackingPage />} />
            <Route path="/admin" element={<AdminLoginPage />} />
            <Route path="/admin/dashboard" element={<AdminDashboardPage />} />
            <Route path="*" element={<PageNotFound />} />
          </Routes>
        </Suspense>
      </main>
      <Footer />
    </BrowserRouter>
  );
}

function PageNotFound() {
  return (
    <section className="grid min-h-[70vh] place-items-center px-6 text-center">
      <div>
        <p className="text-xs uppercase tracking-[0.3em] text-saffron">404</p>
        <h1 className="mt-3 font-display text-5xl text-cream">This cup went cold.</h1>
        <Link to="/" className="mt-6 inline-block rounded-full bg-saffron px-6 py-3 text-xs font-semibold uppercase tracking-widest text-espresso">
          Back to the chai
        </Link>
      </div>
    </section>
  );
}
