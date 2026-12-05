import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  HomeIcon,
  UsersIcon,
  BuildingOfficeIcon,
  StarIcon,
  ChartBarIcon,
  ExclamationTriangleIcon,
  GlobeAltIcon,
  EnvelopeIcon,
  CreditCardIcon,
  MapPinIcon,
  ShieldCheckIcon,
  KeyIcon,
  Bars3Icon,
  XMarkIcon,
  UserCircleIcon,
  ArrowRightOnRectangleIcon,
} from '@heroicons/react/24/outline';
import useAuthStore from '../../store/authStore';
import { useWebSettings } from '../../context/WebSettingsContext';
import NotificationBell from '../common/NotificationBell';

const AdminLayout = ({ children }) => {
  const webSettings = useWebSettings();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuthStore();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const navigationSections = [
    {
      label: 'Overview',
      items: [
        { name: 'Dashboard', href: '/admin/dashboard', icon: HomeIcon },
      ],
    },
    {
      label: 'Management',
      items: [
        { name: 'Properties', href: '/admin/properties', icon: BuildingOfficeIcon },
        { name: 'Users', href: '/admin/users', icon: UsersIcon },
      ],
    },
    {
      label: 'Moderation',
      items: [
        { name: 'Reviews', href: '/admin/reviews', icon: StarIcon },
        { name: 'Reports', href: '/admin/reports', icon: ExclamationTriangleIcon },
      ],
    },
    {
      label: 'Insights',
      items: [
        { name: 'Analytics', href: '/admin/analytics', icon: ChartBarIcon },
      ],
    },
    {
      label: 'Configuration',
      items: [
        { name: 'Locations', href: '/admin/locations', icon: MapPinIcon },
        { name: 'Web Settings', href: '/admin/web-settings', icon: GlobeAltIcon },
        { name: 'Email Settings', href: '/admin/email-settings', icon: EnvelopeIcon },
        { name: 'Payment Settings', href: '/admin/payment-settings', icon: CreditCardIcon },
      ],
    },
    {
      label: 'Security',
      items: [
        { name: 'Roles', href: '/admin/roles', icon: ShieldCheckIcon },
        { name: 'Permissions', href: '/admin/permissions', icon: KeyIcon },
      ],
    },
  ];

  const isActive = (path) => {
    return location.pathname === path || location.pathname.startsWith(path + '/');
  };

  const getActivePageName = () => {
    for (const section of navigationSections) {
      const found = section.items.find((item) => isActive(item.href));
      if (found) return found.name;
    }
    return 'Admin';
  };

  return (
    <div className="min-h-screen bg-bg">
      {/* Mobile menu overlay */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 bg-overlay z-40 lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-72 flex-col border-r border-border bg-surface text-text shadow-xl transition-transform duration-300 ease-in-out ${
          mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
        } ${sidebarOpen ? 'lg:translate-x-0' : 'lg:-translate-x-full'}`}
      >
        <div className="flex flex-col h-full">
          {/* Logo/Brand */}
          <div className="flex h-20 items-center justify-between border-b border-border px-5">
            <Link to="/admin/dashboard" className="flex min-w-0 items-center gap-3">
              {webSettings.logo ? (
                <img src={webSettings.logo} alt={webSettings.siteName} className="h-9 w-auto max-w-[120px] object-contain" />
              ) : (
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary">
                  <BuildingOfficeIcon className="h-6 w-6 text-on-primary" />
                </span>
              )}
              <span className="truncate text-base font-semibold tracking-wide text-text">
                {webSettings.siteName || 'Admin Console'}
              </span>
            </Link>
            <button
              onClick={() => setMobileMenuOpen(false)}
              aria-label="Close admin navigation"
              className="rounded-lg p-2 text-text-muted transition hover:bg-surface-2 hover:text-text lg:hidden"
            >
              <XMarkIcon className="h-5 w-5" />
            </button>
          </div>

          {/* Navigation */}
          <nav aria-label="Admin navigation" className="flex-1 space-y-6 overflow-y-auto px-3 py-6">
            {navigationSections.map((section, index) => (
              <div key={section.label}>
                <p className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-[0.16em] text-text-muted">
                  {section.label}
                </p>
                <div className="space-y-1">
                  {section.items.map((item) => {
                    const Icon = item.icon;
                    const active = isActive(item.href);
                    return (
                      <Link
                        key={item.name}
                        to={item.href}
                        onClick={() => setMobileMenuOpen(false)}
                        aria-current={active ? 'page' : undefined}
                        className={`group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-colors ${
                          active
                            ? 'bg-primary-soft font-semibold text-primary'
                            : 'text-text-muted hover:bg-surface-2 hover:text-text'
                        }`}
                      >
                        {active && <span className="absolute inset-y-2 left-0 w-1 rounded-full bg-primary" />}
                        <Icon className={`ml-1 h-5 w-5 shrink-0 ${active ? 'text-primary' : 'text-text-muted group-hover:text-text-muted'}`} />
                        <span>{item.name}</span>
                      </Link>
                    );
                  })}
                </div>
                {index < navigationSections.length - 1 && (
                  <div className="mx-3 mt-5 border-b border-border" />
                )}
              </div>
            ))}
          </nav>

          {/* User Info */}
          <div className="border-t border-border p-4">
            <div className="mb-4 flex items-center gap-3 rounded-xl bg-surface-2 px-3 py-3">
              <UserCircleIcon className="h-9 w-9 shrink-0 text-text-muted" />
              <div className="flex-1 min-w-0">
                <p className="truncate text-sm font-medium text-text">{user?.name || 'Admin'}</p>
                <p className="truncate text-xs text-text-muted">{user?.email || 'Administrator'}</p>
              </div>
            </div>
            <Link
              to="/"
              className="block w-full rounded-lg border border-border px-4 py-2.5 text-center text-sm font-medium text-text-muted transition hover:border-border hover:bg-surface-2 hover:text-text"
            >
              View Site
            </Link>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className={`transition-all duration-300 ${sidebarOpen ? 'lg:pl-72' : 'lg:pl-0'}`}>
        {/* Header */}
        <header className="bg-surface shadow-sm border-b border-border sticky top-0 z-30">
          <div className="flex items-center justify-between h-16 px-4 sm:px-6 lg:px-8">
            {/* Left side - Menu toggle */}
            <div className="flex items-center gap-4">
              <button
                onClick={() => setSidebarOpen(!sidebarOpen)}
                aria-label={sidebarOpen ? 'Hide admin navigation' : 'Show admin navigation'}
                className="hidden rounded-lg p-2 text-text-muted transition hover:bg-surface-2 hover:text-text lg:block"
              >
                <Bars3Icon className="h-5 w-5" />
              </button>
              <button
                onClick={() => setMobileMenuOpen(true)}
                aria-label="Open admin navigation"
                className="rounded-lg p-2 text-text-muted transition hover:bg-surface-2 hover:text-text lg:hidden"
              >
                <Bars3Icon className="h-5 w-5" />
              </button>
              <h1 className="text-xl font-semibold text-text">
                {getActivePageName()}
              </h1>
            </div>

            {/* Right side - User actions */}
            <div className="flex items-center gap-4">
              {/* Notifications */}
              <NotificationBell />

              {/* User menu */}
              <div className="relative group">
                <button className="flex items-center gap-2 text-text hover:text-text">
                  <UserCircleIcon className="h-8 w-8 text-text-muted" />
                  <span className="hidden sm:block text-sm font-medium">{user?.name || 'Admin'}</span>
                </button>
                <div className="absolute right-0 mt-2 w-48 bg-surface border border-border rounded-md shadow-lg py-1 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200">
                  <Link
                    to="/admin/profile"
                    className="block px-4 py-2 text-sm text-text hover:bg-surface-2"
                  >
                    Profile
                  </Link>
                  <button
                    onClick={handleLogout}
                    className="w-full text-left px-4 py-2 text-sm text-text hover:bg-surface-2 flex items-center gap-2"
                  >
                    <ArrowRightOnRectangleIcon className="h-4 w-4" />
                    Logout
                  </button>
                </div>
              </div>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="min-h-[calc(100vh-4rem)]">{children}</main>
      </div>
    </div>
  );
};

export default AdminLayout;
