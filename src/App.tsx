import { lazy, Suspense, useEffect } from 'react';
import { Route, Routes } from 'react-router-dom';
import { AuthRedirects, RequireAdmin, RequireAuth } from './components/Guards';
import { Layout } from './components/Layout';
import { ButtonLink, Spinner } from './components/ui';
import { siteConfig } from './config/siteConfig';
import Landing from './pages/Landing';
import Login from './pages/Login';
import OrderWizard from './pages/order/OrderWizard';
import Track from './pages/Track';

const Orders = lazy(() => import('./pages/Orders'));
const OrderDetail = lazy(() => import('./pages/OrderDetail'));
const Profile = lazy(() => import('./pages/Profile'));
const ResetPassword = lazy(() => import('./pages/ResetPassword'));
const AdminDashboard = lazy(() => import('./pages/admin/AdminDashboard'));
const AdminOrderDetail = lazy(() => import('./pages/admin/AdminOrderDetail'));
const PrintLabels = lazy(() => import('./pages/admin/PrintLabels'));

function NotFound() {
  return (
    <div className="mx-auto max-w-xl px-4 py-20 text-center">
      <h1 className="text-4xl font-extrabold">This page isn’t here</h1>
      <p className="mt-2 text-ink-500">The link may be old or mistyped.</p>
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
  useEffect(() => {
    document.title = `${siteConfig.businessName} | School books covered, labelled & delivered`;
  }, []);

  return (
    <>
      <AuthRedirects />
      <Suspense fallback={<Spinner />}>
        <Routes>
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
    </>
  );
}
