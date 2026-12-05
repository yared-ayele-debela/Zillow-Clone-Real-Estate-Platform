import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useEffect, useState, useRef } from 'react';
import {
  HomeIcon,
  MagnifyingGlassIcon,
  BellIcon,
  ChevronDownIcon,
  HeartIcon,
  BookmarkIcon,
  UserCircleIcon,
  Cog6ToothIcon,
  ArrowRightOnRectangleIcon,
} from '@heroicons/react/24/outline';
import useAuthStore from '../../store/authStore';
import { useWebSettings } from '../../context/WebSettingsContext';

const MainLayout = () => {
  const { isAuthenticated, user, logout } = useAuthStore();
  const { siteName, siteDescription, logo } = useWebSettings();
  const location = useLocation();
  const navigate = useNavigate();
  const [scrolled, setScrolled] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const userMenuRef = useRef(null);

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 32);
    window.addEventListener('scroll', handler);
    return () => window.removeEventListener('scroll', handler);
  }, []);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target)) {
        setUserMenuOpen(false);
      }
    };
    if (userMenuOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [userMenuOpen]);

  const navLinks = [
    { to: '/properties', label: 'Browse' },
    { to: '/agents', label: 'Find agents' },
    { to: '/properties?is_featured=1', label: 'Featured' },
    { to: '/mortgage-calculator', label: 'Affordability' },
    { to: '/compare', label: 'Compare' },
  ];

  const isActive = (to) => {
    if (to === '/') {
      return location.pathname === '/';
    }
    return location.pathname.startsWith(to.split('?')[0]);
  };

  return (
    <div className="min-h-screen bg-bg flex flex-col">
      <header
        className={`sticky top-0 z-40 border-b bg-surface backdrop-blur ${
          scrolled ? 'shadow-sm' : ''
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => navigate('/')}
                className="flex items-center gap-2"
              >
                {logo ? (
                  <img src={logo} alt={siteName} className="h-9 w-auto max-w-[140px] object-contain" />
                ) : (
                  <div className="w-9 h-9 bg-gradient-to-br from-primary to-primary-hover rounded-xl flex items-center justify-center shadow-lg">
                    <HomeIcon className="w-5 h-5 text-on-primary" />
                  </div>
                )}
                <span className="hidden sm:inline text-xl font-bold text-text">
                  {siteName}
                </span>
              </button>
            </div>

            <nav className="hidden md:flex items-center gap-1">
              {navLinks.map((link) => (
                <Link
                  key={link.to}
                  to={link.to}
                  className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                    isActive(link.to)
                      ? 'text-primary bg-primary-soft'
                      : 'text-text-muted hover:text-primary hover:bg-bg'
                  }`}
                >
                  {link.label}
                </Link>
              ))}
            </nav>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => navigate('/properties')}
                className="hidden sm:inline-flex items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 text-xs font-medium text-text-muted hover:border-primary hover:text-primary"
              >
                <MagnifyingGlassIcon className="w-4 h-4" />
                Advanced search
              </button>

              {isAuthenticated ? (
                <>
                  {(user?.role === 'agent' || user?.role === 'admin') && (
                    <Link
                      to={user?.role === 'admin' ? '/admin/dashboard' : '/agent/dashboard'}
                      className="hidden sm:inline-flex items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 text-xs font-medium text-text hover:border-primary hover:bg-primary-soft hover:text-primary"
                    >
                      Dashboard
                    </Link>
                  )}
                  <Link
                    to="/notifications"
                    className="hidden sm:inline-flex items-center justify-center w-9 h-9 rounded-full border border-border text-text-muted hover:border-primary hover:text-primary"
                    aria-label="Notifications"
                  >
                    <BellIcon className="w-4 h-4" />
                  </Link>
                  <div className="relative" ref={userMenuRef}>
                    <button
                      type="button"
                      onClick={() => setUserMenuOpen((v) => !v)}
                      className="inline-flex items-center gap-2 rounded-full bg-surface-2 px-2.5 py-1.5 text-xs font-medium text-text hover:bg-surface-2 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2"
                      aria-expanded={userMenuOpen}
                      aria-haspopup="true"
                    >
                      <div className="w-7 h-7 rounded-full bg-primary flex items-center justify-center text-on-primary text-xs font-bold">
                        {user?.name?.charAt(0)?.toUpperCase() || 'U'}
                      </div>
                      <span className="hidden sm:inline max-w-[100px] truncate">
                        {user?.name?.split(' ')[0] || 'Account'}
                      </span>
                      <ChevronDownIcon className={`w-4 h-4 text-text-muted transition-transform ${userMenuOpen ? 'rotate-180' : ''}`} />
                    </button>
                    {userMenuOpen && (
                      <div className="absolute right-0 mt-2 w-56 rounded-lg border border-border bg-surface py-1 shadow-lg z-50">
                        <div className="px-3 py-2 border-b border-border">
                          <p className="text-xs font-medium text-text truncate">{user?.name}</p>
                          <p className="text-xs text-text-muted truncate">{user?.email}</p>
                        </div>
                        <Link
                          to="/favorites"
                          onClick={() => setUserMenuOpen(false)}
                          className="flex items-center gap-2 px-3 py-2 text-sm text-text hover:bg-bg"
                        >
                          <HeartIcon className="w-4 h-4 text-text-muted" />
                          Favorites
                        </Link>
                        <Link
                          to="/saved-searches"
                          onClick={() => setUserMenuOpen(false)}
                          className="flex items-center gap-2 px-3 py-2 text-sm text-text hover:bg-bg"
                        >
                          <BookmarkIcon className="w-4 h-4 text-text-muted" />
                          Saved searches
                        </Link>
                        <Link
                          to="/profile"
                          onClick={() => setUserMenuOpen(false)}
                          className="flex items-center gap-2 px-3 py-2 text-sm text-text hover:bg-bg"
                        >
                          <UserCircleIcon className="w-4 h-4 text-text-muted" />
                          Edit profile
                        </Link>
                        {(user?.role === 'agent' || user?.role === 'admin') && (
                          <Link
                            to={user?.role === 'admin' ? '/admin/dashboard' : '/agent/dashboard'}
                            onClick={() => setUserMenuOpen(false)}
                            className="flex items-center gap-2 px-3 py-2 text-sm text-text hover:bg-bg sm:hidden"
                          >
                            <Cog6ToothIcon className="w-4 h-4 text-text-muted" />
                            Dashboard
                          </Link>
                        )}
                        <div className="border-t border-border mt-1 pt-1">
                          <button
                            type="button"
                            onClick={() => {
                              setUserMenuOpen(false);
                              logout();
                              navigate('/login');
                            }}
                            className="flex w-full items-center gap-2 px-3 py-2 text-sm text-danger hover:bg-danger-soft"
                          >
                            <ArrowRightOnRectangleIcon className="w-4 h-4" />
                            Log out
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </>
              ) : (
                <>
                  <Link
                    to="/login"
                    className="hidden sm:inline-flex items-center px-3 py-1.5 rounded-lg text-xs font-medium text-text-muted hover:text-primary hover:bg-bg"
                  >
                    Sign in
                  </Link>
                  <Link
                    to="/register"
                    className="inline-flex items-center px-3 py-1.5 rounded-lg bg-primary text-on-primary text-xs font-semibold shadow-sm hover:bg-primary-hover"
                  >
                    Get started
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      <footer className="border-t bg-surface mt-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
            <div>
              <Link to="/" className="flex items-center gap-2">
                {logo ? (
                  <img src={logo} alt={siteName} className="h-8 w-auto max-w-[120px] object-contain" />
                ) : (
                  <div className="w-8 h-8 bg-gradient-to-br from-primary to-primary-hover rounded-lg flex items-center justify-center">
                    <HomeIcon className="w-4 h-4 text-on-primary" />
                  </div>
                )}
                <span className="text-lg font-semibold text-text">{siteName}</span>
              </Link>
              <p className="mt-2 text-sm text-text-muted max-w-md">
                {siteDescription}
              </p>
            </div>

            <div className="flex flex-wrap gap-8 text-sm">
              <div>
                <p className="font-medium text-text mb-2">Explore</p>
                <ul className="space-y-1 text-text-muted">
                  <li>
                    <Link to="/properties" className="hover:text-primary">
                      Browse properties
                    </Link>
                  </li>
                  <li>
                    <Link to="/properties?is_featured=1" className="hover:text-primary">
                      Featured listings
                    </Link>
                  </li>
                  <li>
                    <Link to="/agents" className="hover:text-primary">
                      Find agents
                    </Link>
                  </li>
                  <li>
                    <Link to="/mortgage-calculator" className="hover:text-primary">
                      Affordability calculator
                    </Link>
                  </li>
                </ul>
              </div>
              <div>
                <p className="font-medium text-text mb-2">For agents</p>
                <ul className="space-y-1 text-text-muted">
                  <li>
                    <Link to="/agent/dashboard" className="hover:text-primary">
                      Agent dashboard
                    </Link>
                  </li>
                  <li>
                    <Link to="/feature-listing" className="hover:text-primary">
                      Feature a listing
                    </Link>
                  </li>
                  <li>
                    <Link to="/subscription" className="hover:text-primary">
                      Pricing
                    </Link>
                  </li>
                </ul>
              </div>
              <div>
                <p className="font-medium text-text mb-2">Contact</p>
                <ul className="space-y-1 text-text-muted">
                  <li>support@estatehub.com</li>
                  <li>+1 (555) 123-4567</li>
                </ul>
              </div>
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-border flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-text-muted">
            <p>© {new Date().getFullYear()} {siteName}. All rights reserved.</p>
            <div className="flex flex-wrap gap-4">
              <button type="button" className="hover:text-text">
                Privacy
              </button>
              <button type="button" className="hover:text-text">
                Terms
              </button>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default MainLayout;

