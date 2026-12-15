import { ClipboardList, LogIn, LogOut, Menu, Shield, User, X } from 'lucide-react';
import { useEffect, useState, type ReactNode } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { siteConfig } from '../config/siteConfig';
import { useAuth } from '../context/AuthContext';
import { businessWaLink } from '../lib/whatsapp';
import { BrandName } from './Brand';
import { SetupBanner } from './SetupBanner';
import { buttonClass, cx } from './ui';
import { WhatsAppFab } from './WhatsAppFab';

function NavItem({ to, children, onClick }: { to: string; children: ReactNode; onClick?: () => void }) {
  return (
    <NavLink
      to={to}
      onClick={onClick}
      className={({ isActive }) =>
        cx('inline-flex h-10 items-center gap-2 rounded-lg px-3 font-bold transition-colors', isActive ? 'bg-ink-100 text-ink-800' : 'text-ink-600 hover:bg-ink-50')
      }
    >
      {children}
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
        <NavItem to="/orders">
          <ClipboardList className="size-4" aria-hidden /> My orders
        </NavItem>
      ) : (
        <NavItem to="/track">
          <ClipboardList className="size-4" aria-hidden /> Track order
        </NavItem>
      )}
      {user && (
        <NavItem to="/profile">
          <User className="size-4" aria-hidden /> Family profile
        </NavItem>
      )}
      {isAdmin && (
        <NavItem to="/admin">
          <Shield className="size-4" aria-hidden /> Admin
        </NavItem>
      )}
      {user ? (
        <button type="button" onClick={signOut} className="inline-flex h-10 items-center gap-2 rounded-lg px-3 font-bold text-ink-600 hover:bg-ink-50">
          <LogOut className="size-4" aria-hidden /> Sign out
        </button>
      ) : (
        <NavItem to="/login">
          <LogIn className="size-4" aria-hidden /> Sign in
        </NavItem>
      )}
    </>
  );

  return (
    <div className="flex min-h-dvh flex-col">
      <SetupBanner />
      <header className="no-print sticky top-0 z-30 border-b border-ink-100 bg-white/90 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4">
          <Link to="/" aria-label={`${siteConfig.businessName} home`}>
            <BrandName />
          </Link>
          <nav className="hidden items-center gap-1 md:flex" aria-label="Main">
            {links}
            <Link to="/order/new" className={buttonClass('primary', 'sm', 'ml-2')}>
              Start an order
            </Link>
          </nav>
          <div className="flex items-center gap-2 md:hidden">
            <Link to="/order/new" className={buttonClass('primary', 'sm')}>
              Order
            </Link>
            <button
              type="button"
              className="flex size-10 items-center justify-center rounded-lg text-ink-700 hover:bg-ink-50"
              aria-expanded={open}
              aria-label={open ? 'Close menu' : 'Open menu'}
              onClick={() => setOpen((o) => !o)}
            >
              {open ? <X className="size-6" /> : <Menu className="size-6" />}
            </button>
          </div>
        </div>
        {open && (
          <nav className="flex flex-col gap-1 border-t border-ink-100 px-4 py-3 md:hidden" aria-label="Mobile">
            {links}
          </nav>
        )}
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      <footer className="no-print mt-16 border-t border-ink-100 bg-white">
        <div className="mx-auto grid max-w-6xl gap-6 px-4 py-10 pb-24 text-[0.95rem] text-ink-500 sm:grid-cols-3">
          <div>
            <BrandName className="text-lg" />
            <p className="mt-2 max-w-xs">{siteConfig.tagline}</p>
          </div>
          <div>
            <p className="font-bold text-ink-800">Help</p>
            <ul className="mt-2 space-y-1.5">
              <li>
                <a className="hover:text-ink-800" href={businessWaLink()} target="_blank" rel="noopener noreferrer">
                  WhatsApp us
                </a>
              </li>
              <li>
                <a className="hover:text-ink-800" href={`mailto:${siteConfig.supportEmail}`}>
                  {siteConfig.supportEmail}
                </a>
              </li>
              <li>
                <Link className="hover:text-ink-800" to="/track">
                  Track an order
                </Link>
              </li>
              <li>
                <a className="hover:text-ink-800" href="./privacy.html">
                  Privacy policy
                </a>
              </li>
            </ul>
          </div>
          <div>
            <p className="font-bold text-ink-800">Delivering to</p>
            <p className="mt-2">{siteConfig.serviceArea}</p>
            <p className="mt-4 text-sm text-ink-400">
              © {new Date().getFullYear()} {siteConfig.businessName}
            </p>
          </div>
        </div>
      </footer>
      {!location.pathname.startsWith("/order/new") && <WhatsAppFab />}
    </div>
  );
}
