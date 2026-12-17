import { ClipboardList, LogIn, LogOut, Menu, Shield, Sparkles, User, X } from 'lucide-react';
import { lazy, Suspense, useEffect, useState, type ReactNode } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { siteConfig } from '../config/siteConfig';
import { useAuth } from '../context/AuthContext';
import { businessWaLink } from '../lib/whatsapp';
import { AccountChip, AccountSummary, Avatar } from './AccountMenu';
import { BrandName } from './Brand';
import NeonBeam from './NeonBeam';
import { SetupBanner } from './SetupBanner';
import { buttonClass, cx, Spinner } from './ui';
import { WhatsAppFab } from './WhatsAppFab';

// Three.js arrives in its own chunk after the page shows, so first paint stays fast.
const AnimatedBackground = lazy(() => import('./AnimatedBackground'));

function NavItem({ to, children, onClick, index = 0 }: { to: string; children: ReactNode; onClick?: () => void; index?: number }) {
  return (
    <NavLink
      to={to}
      onClick={onClick}
      style={{ ['--i' as string]: index }}
      className={({ isActive }) =>
        cx(
          'nav-link group relative inline-flex h-10 items-center gap-2 rounded-lg px-3 font-medium whitespace-nowrap transition-colors',
          isActive ? 'text-white' : 'text-ink-200 hover:text-white',
        )
      }
    >
      {({ isActive }) => (
        <>
          {children}
          <span
            aria-hidden
            className={cx(
              'absolute inset-x-3 -bottom-0.5 h-px origin-left bg-gradient-to-r from-glow-violet to-glow-teal transition-transform duration-500 ease-out-expo max-lg:hidden',
              isActive ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-100',
            )}
          />
        </>
      )}
    </NavLink>
  );
}

export function Layout() {
  const { user, isAdmin, signOut } = useAuth();
  const [open, setOpen] = useState(false);
  const location = useLocation();
  useEffect(() => {
    setOpen(false);
  }, [location.pathname]);
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location.pathname]);

  const links = (
    <>
      {user ? (
        <NavItem to="/orders" index={0}>
          <ClipboardList className="size-4" aria-hidden /> My orders
        </NavItem>
      ) : (
        <NavItem to="/track" index={0}>
          <ClipboardList className="size-4" aria-hidden /> Track order
        </NavItem>
      )}
      {user && (
        <NavItem to="/profile" index={1}>
          <User className="size-4" aria-hidden /> Family profile
        </NavItem>
      )}
      {isAdmin && (
        <NavItem to="/admin" index={2}>
          <Shield className="size-4" aria-hidden /> Admin
        </NavItem>
      )}
    </>
  );

  const authLink = (
    <>
      {user ? (
        <button
          type="button"
          onClick={signOut}
          style={{ ['--i' as string]: 3 }}
          className="nav-link inline-flex h-10 items-center gap-2 rounded-lg px-3 font-medium whitespace-nowrap text-ink-200 transition-colors hover:text-white"
        >
          <LogOut className="size-4" aria-hidden /> Sign out
        </button>
      ) : (
        <NavItem to="/login" index={1}>
          <LogIn className="size-4" aria-hidden /> Sign in
        </NavItem>
      )}
    </>
  );

  return (
    <div className="isolate flex min-h-dvh flex-col">
      <Suspense fallback={null}>
        <AnimatedBackground />
      </Suspense>
      <SetupBanner />
      <header className="no-print sticky top-0 z-40 border-b border-white/6 bg-night-950/70 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 md:h-[4.5rem]">
          <Link to="/" aria-label={`${siteConfig.businessName} home`} className="rounded-lg transition-opacity hover:opacity-85">
            <BrandName />
          </Link>
          <nav className="hidden items-center gap-1 lg:flex" aria-label="Main">
            {links}
            {user && (
              <div className="ml-2">
                <AccountChip />
              </div>
            )}
            {authLink}
          </nav>
          <div className="hidden lg:block">
            <Link to="/order/new" className={buttonClass('primary', 'md')}>
              <Sparkles className="size-4" aria-hidden /> Start an order
            </Link>
          </div>
          <div className="flex items-center gap-2 lg:hidden">
            {user && (
              <button type="button" onClick={() => setOpen((o) => !o)} aria-label="Your account" className="rounded-full">
                <Avatar size="sm" />
              </button>
            )}
            <Link to="/order/new" className={buttonClass('primary', 'sm')}>
              <Sparkles className="size-3.5" aria-hidden /> Order
            </Link>
            <button
              type="button"
              className="flex size-10 items-center justify-center rounded-lg text-white ring-1 ring-white/10 transition-colors ring-inset hover:bg-white/8"
              aria-expanded={open}
              aria-label={open ? 'Close menu' : 'Open menu'}
              onClick={() => setOpen((o) => !o)}
            >
              {open ? <X className="size-5" /> : <Menu className="size-5" />}
            </button>
          </div>
        </div>
        {open && (
          <nav className="mobile-menu flex flex-col gap-1 border-t border-white/6 px-4 pt-3 pb-5 lg:hidden" aria-label="Mobile">
            {user && <AccountSummary className="nav-link mb-2 rounded-2xl bg-white/[0.04] p-3 ring-1 ring-white/8" />}
            {links}
            {authLink}
          </nav>
        )}
      </header>

      <main className="relative flex-1">
        {/* Switches on once the boot loader (#boot) has lifted, so the first visit sees it. */}
        <NeonBeam className="no-print" waitFor="#boot" />
        <div key={location.pathname} className="page-enter">
          <Suspense fallback={<Spinner />}>
            <Outlet />
          </Suspense>
        </div>
      </main>

      <footer className="no-print relative mt-20 overflow-hidden border-t border-white/6 bg-night-950/80 backdrop-blur-sm">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 pt-12 text-[0.95rem] text-ink-300 sm:grid-cols-3">
          <div>
            <BrandName className="text-lg" />
            <p className="mt-3 max-w-xs">{siteConfig.tagline}</p>
          </div>
          <div>
            <p className="font-medium text-white">Help</p>
            <ul className="mt-3 space-y-2">
              <li>
                <a className="transition-colors hover:text-white" href={businessWaLink()} target="_blank" rel="noopener noreferrer">
                  WhatsApp us
                </a>
              </li>
              <li>
                <a className="break-all transition-colors hover:text-white" href={`mailto:${siteConfig.supportEmail}`}>
                  {siteConfig.supportEmail}
                </a>
              </li>
              <li>
                <Link className="transition-colors hover:text-white" to="/track">
                  Track an order
                </Link>
              </li>
              <li>
                <a className="transition-colors hover:text-white" href="./privacy.html">
                  Privacy policy
                </a>
              </li>
            </ul>
          </div>
          <div>
            <p className="font-medium text-white">Delivering to</p>
            <p className="mt-3">{siteConfig.serviceArea}</p>
            <p className="mt-4 text-sm text-ink-400">
              © {new Date().getFullYear()} {siteConfig.businessName}
            </p>
          </div>
        </div>
        {/* Oversized outlined wordmark, cut off by the page edge. */}
        <p
          aria-hidden
          className="text-outline pointer-events-none mx-auto mt-8 max-w-6xl [mask-image:linear-gradient(to_bottom,#000_35%,transparent_95%)] px-4 text-center font-display text-[22vw] leading-none font-semibold tracking-tighter opacity-30 select-none md:text-[12rem]"
        >
          {siteConfig.businessName}
        </p>
        <div className="h-16 sm:h-2" />
      </footer>
      {!location.pathname.startsWith('/order/new') && <WhatsAppFab />}
    </div>
  );
}
