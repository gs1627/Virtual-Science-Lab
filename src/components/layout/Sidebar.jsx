import { NavLink, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard,
  Atom,
  FlaskConical,
  Dna,
  Beaker,
  TrendingUp,
  Settings,
  ChevronLeft,
  ChevronRight,
  Microscope,
  X,
  Compass,
} from 'lucide-react';
import { getSubjectCounts } from '../../data/experiments';

const counts = getSubjectCounts();

const navItems = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard },
  {
    to: '/physics',
    label: 'Physics Lab',
    icon: Atom,
    count: String(counts.physics),
    accent: 'var(--accent-physics)',
  },
  {
    to: '/chemistry',
    label: 'Chemistry Lab',
    icon: FlaskConical,
    count: String(counts.chemistry),
    accent: 'var(--accent-chemistry)',
  },
  {
    to: '/biology',
    label: 'Biology Lab',
    icon: Dna,
    badge: counts.biology > 0 ? String(counts.biology) : 'Soon',
    accent: 'var(--accent-biology)',
  },
  { to: '/experiments', label: 'All Experiments', icon: Beaker, count: String(counts.totalListed) },
  { to: '/progress', label: 'My Progress', icon: TrendingUp },
  { to: '/settings', label: 'Settings', icon: Settings },
];

export default function Sidebar({ collapsed, setCollapsed, mobileOpen, setMobileOpen }) {
  const location = useLocation();

  const handleLinkClick = () => {
    if (setMobileOpen) {
      setMobileOpen(false);
    }
  };

  const navContent = (isMobile = false) => {
    const isCollapsed = isMobile ? false : collapsed;
    return (
      <div
        className="flex flex-col h-full select-none"
        style={{
          backgroundColor: 'var(--aurora-bg-elevated)',
          color: 'var(--aurora-text)',
        }}
      >
        {/* Logo Header */}
        <div
          className="flex items-center justify-between px-5 py-5 h-20 shrink-0 border-b"
          style={{ borderColor: 'var(--aurora-border)' }}
        >
          <div className="flex items-center gap-3">
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 shadow-sm"
              style={{
                background: 'linear-gradient(135deg, var(--accent-physics) 0%, var(--accent-chemistry) 100%)',
                color: '#070B14',
              }}
            >
              <Microscope className="w-5 h-5" />
            </div>
            {(!isCollapsed || isMobile) && (
              <motion.div
                initial={{ opacity: 0, x: -6 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -6 }}
                className="overflow-hidden"
              >
                <h1
                  className="text-sm font-bold whitespace-nowrap leading-tight tracking-tight"
                  style={{ fontFamily: 'var(--font-display)', color: 'var(--aurora-text)' }}
                >
                  Aurora Lab
                </h1>
                <p
                  className="text-[11px] font-semibold tracking-wide"
                  style={{ color: 'var(--accent-chemistry)' }}
                >
                  Virtual Science 3D
                </p>
              </motion.div>
            )}
          </div>

          {isMobile && (
            <button
              onClick={() => setMobileOpen(false)}
              className="p-2 rounded-lg transition-colors cursor-pointer"
              style={{ color: 'var(--aurora-text-muted)' }}
              aria-label="Close navigation"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 py-5 px-3 space-y-1.5 overflow-y-auto" aria-label="Main navigation">
          {(!isCollapsed || isMobile) && (
            <div
              className="px-3 pb-2 text-[11px] font-bold uppercase tracking-[0.08em]"
              style={{ color: 'var(--aurora-text-muted)' }}
            >
              Navigation
            </div>
          )}

          {navItems.map((item) => {
            const isActive =
              item.to === '/'
                ? location.pathname === '/'
                : location.pathname.startsWith(item.to);
            const Icon = item.icon;
            const accent = item.accent || 'var(--accent-physics)';

            return (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={handleLinkClick}
                className="block relative group"
              >
                <div
                  className={`flex items-center justify-between rounded-xl transition-all duration-150 min-h-[44px] ${
                    isCollapsed ? 'justify-center px-0 py-3' : 'px-3.5 py-2.5'
                  }`}
                  style={{
                    backgroundColor: isActive ? 'var(--aurora-pill-bg)' : 'transparent',
                    border: isActive ? `1px solid ${accent}40` : '1px solid transparent',
                    color: isActive ? 'var(--aurora-text)' : 'var(--aurora-text-muted)',
                    fontWeight: isActive ? 600 : 500,
                  }}
                >
                  <div className="flex items-center gap-3">
                    <Icon
                      className="w-5 h-5 shrink-0 transition-colors"
                      style={{ color: isActive ? accent : 'var(--aurora-text-muted)' }}
                    />
                    {(!isCollapsed || isMobile) && (
                      <span className="text-sm whitespace-nowrap">{item.label}</span>
                    )}
                  </div>

                  {(!isCollapsed || isMobile) && (item.count || item.badge) && (
                    <span
                      className="text-[11px] font-bold px-2 py-0.5 rounded-full"
                      style={{
                        backgroundColor: 'var(--aurora-pill-bg)',
                        color: isActive ? accent : 'var(--aurora-text-muted)',
                        border: '1px solid var(--aurora-border)',
                      }}
                    >
                      {item.count || item.badge}
                    </span>
                  )}
                </div>

                {/* Desktop hover tooltip when collapsed */}
                {isCollapsed && !isMobile && (
                  <div
                    className="absolute left-full ml-3 top-1/2 -translate-y-1/2 px-3 py-1.5 text-xs rounded-lg opacity-0 pointer-events-none group-hover:opacity-100 transition-opacity whitespace-nowrap z-50 shadow-md"
                    style={{
                      backgroundColor: 'var(--aurora-surface)',
                      color: 'var(--aurora-text)',
                      border: '1px solid var(--aurora-border)',
                    }}
                  >
                    {item.label}
                  </div>
                )}
              </NavLink>
            );
          })}
        </nav>

        {/* Quick Lab Summary Card */}
        {(!isCollapsed || isMobile) && (
          <div
            className="mx-3 mb-4 p-4 rounded-xl border"
            style={{
              backgroundColor: 'var(--aurora-pill-bg)',
              borderColor: 'var(--aurora-border)',
            }}
          >
            <div className="flex items-center gap-2 mb-1.5">
              <Compass className="w-4 h-4" style={{ color: 'var(--accent-physics)' }} />
              <span className="text-xs font-bold" style={{ color: 'var(--aurora-text)' }}>
                Aurora Lab Observatory
              </span>
            </div>
            <p className="text-[11px] leading-relaxed" style={{ color: 'var(--aurora-text-muted)' }}>
              {counts.totalListed} listed modules ({counts.physics} Physics, {counts.chemistry} Chemistry,{' '}
              {counts.biology} Biology) ready offline.
            </p>
          </div>
        )}

        {/* Desktop Collapse Toggle */}
        {!isMobile && (
          <div className="p-3 border-t" style={{ borderColor: 'var(--aurora-border)' }}>
            <button
              onClick={() => setCollapsed(!collapsed)}
              className="w-full flex items-center justify-center py-2.5 min-h-[44px] rounded-lg transition-colors cursor-pointer"
              style={{ color: 'var(--aurora-text-muted)' }}
              title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            >
              {collapsed ? (
                <ChevronRight className="w-5 h-5" />
              ) : (
                <div className="flex items-center gap-2 text-xs font-medium">
                  <ChevronLeft className="w-4 h-4" />
                  <span>Collapse Menu</span>
                </div>
              )}
            </button>
          </div>
        )}
      </div>
    );
  };

  return (
    <>
      {/* Desktop Sticky Sidebar */}
      <aside
        className={`hidden lg:flex flex-col sticky top-0 h-screen shrink-0 transition-all duration-200 z-40 select-none border-r ${
          collapsed ? 'w-[76px]' : 'w-[260px]'
        }`}
        style={{
          backgroundColor: 'var(--aurora-bg-elevated)',
          borderColor: 'var(--aurora-border)',
        }}
      >
        {navContent(false)}
      </aside>

      {/* Mobile Drawer Backdrop */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
              className="fixed inset-0 bg-black/50 z-50 lg:hidden"
            />
            <motion.div
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 26, stiffness: 260 }}
              className="fixed inset-y-0 left-0 w-[280px] z-50 lg:hidden shadow-xl border-r"
              style={{
                backgroundColor: 'var(--aurora-bg-elevated)',
                borderColor: 'var(--aurora-border)',
              }}
            >
              {navContent(true)}
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
