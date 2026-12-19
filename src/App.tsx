import { lazy, Suspense, useEffect, useRef } from 'react';
import { Route, Routes } from 'react-router-dom';
import { AuthRedirects, RequireAdmin, RequireAuth } from './components/Guards';
import { Layout } from './components/Layout';
import { RouteCurtain, useCurtainLocation, usePointerGlow, type CurtainHandle } from './components/Motion';
import { ButtonLink, Spinner } from './components/ui';
import { siteConfig } from './config/siteConfig';
import Landing from './pages/Landing';
import Login from './pages/Login';
import Track from './pages/Track';

const OrderWizard = lazy(() => import('./pages/order/OrderWizard'));
const Orders = lazy(() => import('./pages/Orders'));
const OrderDetail = lazy(() => import('./pages/OrderDetail'));
const Profile = lazy(() => import('./pages/Profile'));
const ResetPassword = lazy(() => import('./pages/ResetPassword'));
const AdminDashboard = lazy(() => import('./pages/admin/AdminDashboard'));
const AdminOrderDetail = lazy(() => import('./pages/admin/AdminOrderDetail'));
const PrintLabels = lazy(() => import('./pages/admin/PrintLabels'));

/** Fetch the customer pages in the background so the curtain never lifts onto a spinner. */
function preloadCustomerPages() {
  void import('./pages/order/OrderWizard');
  void import('./pages/Orders');
  void import('./pages/OrderDetail');
  void import('./pages/Profile');
}

function NotFound() {
  return (
    <div className="mx-auto max-w-xl px-4 py-20 text-center">
      <p className="text-grad-warm font-display text-8xl font-semibold tracking-tight">404</p>
      <h1 className="mt-2 text-3xl font-semibold">This page isn’t here</h1>
      <p className="mt-2 text-ink-200">The link may be old or mistyped.</p>
      <div className="mt-6 flex justify-center gap-3">
        <ButtonLink to="/">Go to the home page</ButtonLink>
        <ButtonLink to="/order/new" variant="secondary">
          Start an order
        </ButtonLink>
      </div>
    </div>
  );
}

export default function App() {
  const curtain = useRef<CurtainHandle>(null);
  const shown = useCurtainLocation(curtain);
  usePointerGlow();
  useEffect(() => {
    document.title = `${siteConfig.businessName} | School books covered, labelled & delivered`;
    const t = setTimeout(preloadCustomerPages, 2500);
    return () => {
      clearTimeout(t);
    };
  }, []);

  return (
    <>
      <AuthRedirects />
      <Suspense fallback={<Spinner />}>
        <Routes location={shown}>
          <Route element={<Layout />}>
            <Route index element={<Landing />} />
            <Route path="login" element={<Login />} />
            <Route path="track" element={<Track />} />
            <Route path="reset-password" element={<ResetPassword />} />
            <Route path="order/new" element={<OrderWizard />} />
            <Route path="orders" element={<RequireAuth><Orders /></RequireAuth>} />
            <Route path="orders/:id" element={<RequireAuth><OrderDetail /></RequireAuth>} />
            <Route path="profile" element={<RequireAuth><Profile /></RequireAuth>} />
            <Route path="admin" element={<RequireAdmin><AdminDashboard /></RequireAdmin>} />
            <Route path="admin/orders/:id" element={<RequireAdmin><AdminOrderDetail /></RequireAdmin>} />
            <Route path="admin/orders/:id/labels" element={<RequireAdmin><PrintLabels /></RequireAdmin>} />
            <Route path="*" element={<NotFound />} />
          </Route>
        </Routes>
      </Suspense>
      <RouteCurtain ref={curtain} />
    </>
  );
}
