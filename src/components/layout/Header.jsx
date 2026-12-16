import { useState, useRef, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Bell,
  Search,
  User,
  X,
  Menu,
  Sparkles,
  Sun,
  Moon,
  WifiOff,
  CheckCircle2,
  DownloadCloud,
  AlertCircle,
  HelpCircle,
  ChevronRight,
} from 'lucide-react';
import { experimentsData, allExperimentsData, getSubjectCounts } from '../../data/experiments';
import { getSubjectAccent, getSubjectLabPath } from '../labs/experimentIcons';
import { useQualityStore } from '../../core3d/quality/qualityStore';
import { useQuality } from '../../core3d/hooks/useQuality';
import { QUALITY_PRESETS } from '../../core3d/quality/presets';
import { usePwaStore } from '../../app/pwa/pwaState';

const counts = getSubjectCounts();

export default function Header({ searchQuery, setSearchQuery, onToggleMobileMenu, onOpenShortcuts }) {
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchResults, setSearchResults] = useState([]);
  const [notificationOpen, setNotificationOpen] = useState(false);
  const searchContainerRef = useRef(null);
  const navigate = useNavigate();
  const location = useLocation();

  const themePreference = useQualityStore((s) => s.themePreference);
  const resolvedSystemTheme = useQualityStore((s) => s.resolvedSystemTheme);
  const setThemePreference = useQualityStore((s) => s.setThemePreference);
  const profile = useQualityStore((s) => s.profile);
  const { tier } = useQuality();
  const isOnline = usePwaStore((s) => s.isOnline);
  const offlineStatus = usePwaStore((s) => s.offlineStatus);
  const swStatusText = usePwaStore((s) => s.swStatusText);

  const activeTheme = themePreference === 'system' ? resolvedSystemTheme : themePreference;
  const isDaylight = activeTheme === 'daylight';
  const studentName = (profile?.displayName || '').trim();
  const greetingText = studentName ? `Welcome, ${studentName}` : 'Welcome to the Lab';

  const pathname = location.pathname;
  const expMatch = pathname.match(/^\/experiment\/([^/]+)/);
  const activeExperiment = expMatch
    ? allExperimentsData.find((e) => e.id === expMatch[1]) || null
    : null;

  const getPageContext = () => {
    if (activeExperiment) {
      return {
        kind: 'experiment',
        labLabel: `${activeExperiment.subject} Lab`,
        labPath: getSubjectLabPath(activeExperiment.subject),
        accent: getSubjectAccent(activeExperiment.subject),
        experimentTitle: activeExperiment.title,
      };
    }
    if (pathname.startsWith('/physics')) {
      return { kind: 'page', title: 'Physics Lab', subtitle: 'Light, circuits, pendulums, and motion' };
    }
    if (pathname.startsWith('/chemistry')) {
      return { kind: 'page', title: 'Chemistry Lab', subtitle: 'Acids, bases, reactions, and mixtures' };
    }
    if (pathname.startsWith('/biology')) {
      return { kind: 'page', title: 'Biology Lab', subtitle: 'Cells, microscope slides, and cell division' };
    }
    if (pathname.startsWith('/experiments')) {
      return { kind: 'page', title: 'All Experiments', subtitle: `${counts.totalListed} science experiments` };
    }
    if (pathname.startsWith('/progress')) {
      return { kind: 'page', title: 'My Progress', subtitle: 'Completed experiments, time, and badges' };
    }
    if (pathname.startsWith('/settings')) {
      return { kind: 'page', title: 'Settings', subtitle: 'Display theme, speed mode, and profile' };
    }
    return { kind: 'dashboard', title: greetingText, subtitle: 'Explore. Experiment. Discover.' };
  };

  const pageContext = getPageContext();

  const handleSearch = (query) => {
    setSearchQuery(query);
    if (query.trim().length > 0) {
      const filtered = experimentsData.filter(
        (exp) =>
          exp.title.toLowerCase().includes(query.toLowerCase()) ||
          exp.subject.toLowerCase().includes(query.toLowerCase()) ||
          exp.description.toLowerCase().includes(query.toLowerCase())
      );
      setSearchResults(filtered);
    } else {
      setSearchResults([]);
    }
  };

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (searchContainerRef.current && !searchContainerRef.current.contains(e.target)) {
        setSearchResults([]);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const toggleTheme = () => {
    setThemePreference(isDaylight ? 'observatory' : 'daylight');
  };

  const isExperimentRoute = pageContext.kind === 'experiment';

  return (
    <header
      className={`aurora-glass flex items-center justify-between gap-4 px-4 sm:px-6 rounded-2xl ${
        isExperimentRoute ? 'mb-3 py-2.5' : 'mb-6 sm:mb-8 py-3.5'
      }`}
    >
      {/* Left: Mobile Menu Button & Greeting */}
      <div className="flex items-center gap-3.5 min-w-0">
        <button
          onClick={onToggleMobileMenu}
          className="lg:hidden p-2.5 min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl shrink-0 transition-colors cursor-pointer border"
          style={{
            backgroundColor: 'var(--aurora-pill-bg)',
            borderColor: 'var(--aurora-border)',
            color: 'var(--aurora-text)',
          }}
          aria-label="Toggle navigation menu"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="min-w-0">
          <div className="flex items-center gap-2.5 flex-wrap">
            {pageContext.kind === 'experiment' ? (
              <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-sm sm:text-base font-bold min-w-0">
                <Link
                  to={pageContext.labPath}
                  className="hover:underline shrink-0"
                  style={{ color: pageContext.accent }}
                >
                  {pageContext.labLabel}
                </Link>
                <ChevronRight className="w-4 h-4 shrink-0" style={{ color: 'var(--aurora-text-muted)' }} aria-hidden="true" />
                <span className="truncate" style={{ fontFamily: 'var(--font-display)', color: 'var(--aurora-text)' }}>
                  {pageContext.experimentTitle}
                </span>
              </nav>
            ) : (
              <h2
                className="text-base sm:text-xl font-bold truncate leading-tight"
                style={{ fontFamily: 'var(--font-display)', color: 'var(--aurora-text)' }}
              >
                {pageContext.title}
              </h2>
            )}
            <span
              className="hidden sm:inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-0.5 rounded-full border"
              style={{
                backgroundColor: 'var(--aurora-pill-bg)',
                borderColor: 'var(--aurora-border)',
                color: 'var(--accent-physics)',
              }}
            >
              <Sparkles className="w-3 h-3" /> {QUALITY_PRESETS[tier]?.label || 'Balanced'}
            </span>

            {!isOnline && (
              <span
                role="status"
                className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full border"
                style={{
                  backgroundColor: 'rgba(251, 191, 36, 0.16)',
                  borderColor: 'var(--sem-warning)',
                  color: 'var(--sem-warning)',
                }}
                title="No internet connection — running from local cache"
              >
                <WifiOff className="w-3 h-3" />
                <span>Offline</span>
              </span>
            )}

            <span
              className="hidden md:inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-0.5 rounded-full border"
              style={{
                backgroundColor: 'var(--aurora-pill-bg)',
                borderColor: 'var(--aurora-border)',
                color:
                  offlineStatus === 'ready'
                    ? 'var(--sem-success)'
                    : offlineStatus === 'downloading'
                      ? 'var(--sem-info)'
                      : 'var(--aurora-text-muted)',
              }}
              title={`Available offline: ${swStatusText}`}
            >
              {offlineStatus === 'ready' ? (
                <CheckCircle2 className="w-3 h-3" />
              ) : offlineStatus === 'downloading' ? (
                <DownloadCloud className="w-3 h-3" />
              ) : (
                <AlertCircle className="w-3 h-3" />
              )}
              <span>
                {offlineStatus === 'ready'
                  ? 'Available offline'
                  : offlineStatus === 'downloading'
                    ? 'Caching offline…'
                    : offlineStatus === 'dev'
                      ? 'Offline (Prod)'
                      : 'Offline N/A'}
              </span>
            </span>
          </div>
          {pageContext.kind !== 'experiment' && pageContext.subtitle && (
            <p className="text-xs sm:text-sm mt-0.5 truncate" style={{ color: 'var(--aurora-text-muted)' }}>
              {pageContext.subtitle}
            </p>
          )}
        </div>
      </div>

      {/* Right: Actions */}
      <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
        {/* Search Bar */}
        <div className="relative" ref={searchContainerRef}>
          <div
            className={`flex items-center h-11 rounded-xl transition-all duration-200 border ${
              searchOpen ? 'w-44 sm:w-64 md:w-72' : 'w-11'
            }`}
            style={{
              backgroundColor: 'var(--aurora-input-bg)',
              borderColor: 'var(--aurora-border)',
            }}
          >
            <button
              onClick={() => {
                setSearchOpen(!searchOpen);
                if (searchOpen) {
                  handleSearch('');
                }
              }}
              className="w-11 h-11 flex items-center justify-center transition-colors shrink-0 cursor-pointer"
              style={{ color: 'var(--aurora-text-muted)' }}
              title="Search experiments"
              aria-label="Search experiments"
            >
              {searchOpen ? <X className="w-4 h-4" /> : <Search className="w-4 h-4" />}
            </button>
            {searchOpen && (
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => handleSearch(e.target.value)}
                placeholder={`Search ${counts.totalListed} experiments...`}
                autoFocus
                className="flex-1 bg-transparent text-xs sm:text-sm outline-none pr-3 min-w-0"
                style={{ color: 'var(--aurora-text)' }}
              />
            )}
          </div>

          {/* Search Results Dropdown */}
          <AnimatePresence>
            {searchOpen && searchResults.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 6 }}
                className="aurora-card absolute right-0 top-13 w-72 sm:w-80 rounded-xl overflow-hidden z-50"
              >
                <div
                  className="px-3.5 py-2.5 border-b text-[11px] font-bold uppercase tracking-[0.08em]"
                  style={{
                    borderColor: 'var(--aurora-border)',
                    color: 'var(--aurora-text-muted)',
                    backgroundColor: 'var(--aurora-pill-bg)',
                  }}
                >
                  Experiments Found ({searchResults.length})
                </div>
                <div className="max-h-72 overflow-y-auto divide-y" style={{ borderColor: 'var(--aurora-border)' }}>
                  {searchResults.map((exp) => (
                    <button
                      key={exp.id}
                      onClick={() => {
                        navigate(`/experiment/${exp.id}`);
                        setSearchOpen(false);
                        handleSearch('');
                      }}
                      className="w-full flex items-start gap-3 px-4 py-3 text-left transition-colors cursor-pointer hover:opacity-90"
                    >
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold truncate" style={{ color: 'var(--aurora-text)' }}>
                          {exp.title}
                        </p>
                        <p className="text-xs mt-0.5" style={{ color: 'var(--aurora-text-muted)' }}>
                          <span
                            style={{
                              color:
                                exp.subject === 'Physics'
                                  ? 'var(--accent-physics)'
                                  : exp.subject === 'Chemistry'
                                  ? 'var(--accent-chemistry)'
                                  : 'var(--accent-biology)',
                              fontWeight: 600,
                            }}
                          >
                            {exp.subject}
                          </span>{' '}
                          · {exp.difficulty} · {exp.estimatedTime}
                        </p>
                      </div>
                    </button>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Keyboard Shortcuts Help (?) */}
        <button
          type="button"
          onClick={onOpenShortcuts}
          className="w-11 h-11 rounded-xl flex items-center justify-center border transition-colors cursor-pointer"
          style={{
            backgroundColor: 'var(--aurora-pill-bg)',
            borderColor: 'var(--aurora-border)',
            color: 'var(--aurora-text-muted)',
          }}
          title="Keyboard Shortcuts (?)"
          aria-label="Open Keyboard Shortcuts Help"
        >
          <HelpCircle className="w-4 h-4" />
        </button>

        {/* Theme Switcher (Observatory <-> Daylight) */}
        <button
          type="button"
          onClick={toggleTheme}
          className="w-11 h-11 rounded-xl flex items-center justify-center border transition-colors cursor-pointer"
          style={{
            backgroundColor: 'var(--aurora-pill-bg)',
            borderColor: 'var(--aurora-border)',
            color: 'var(--accent-physics)',
          }}
          title={isDaylight ? 'Switch to Observatory Dark theme' : 'Switch to Daylight Classroom theme'}
          aria-label="Toggle color theme"
        >
          {isDaylight ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
        </button>

        {/* Notifications */}
        <div className="relative">
          <button
            onClick={() => setNotificationOpen(!notificationOpen)}
            className="relative w-11 h-11 rounded-xl flex items-center justify-center border transition-colors cursor-pointer"
            style={{
              backgroundColor: 'var(--aurora-pill-bg)',
              borderColor: 'var(--aurora-border)',
              color: 'var(--aurora-text-muted)',
            }}
            title="Notifications"
            aria-label="Notifications"
          >
            <Bell className="w-4 h-4" />
            <span
              className="absolute top-2.5 right-2.5 w-2 h-2 rounded-full"
              style={{ backgroundColor: 'var(--accent-chemistry)' }}
            />
          </button>

          <AnimatePresence>
            {notificationOpen && (
              <motion.div
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 6 }}
                className="aurora-card absolute right-0 top-13 w-72 rounded-xl p-3.5 z-50"
              >
                <div
                  className="flex items-center justify-between pb-2 mb-2 border-b"
                  style={{ borderColor: 'var(--aurora-border)' }}
                >
                  <span className="text-xs font-bold" style={{ color: 'var(--aurora-text)' }}>
                    Notifications
                  </span>
                  <span className="text-[11px] font-semibold" style={{ color: 'var(--accent-chemistry)' }}>
                    1 new
                  </span>
                </div>
                <div
                  className="text-xs p-2.5 rounded-lg border"
                  style={{
                    backgroundColor: 'var(--aurora-pill-bg)',
                    borderColor: 'var(--aurora-border)',
                    color: 'var(--aurora-text)',
                  }}
                >
                  <p className="font-semibold">Aurora Lab Ready</p>
                  <p className="text-[11px] mt-0.5" style={{ color: 'var(--aurora-text-muted)' }}>
                    Explore {counts.totalListed} listed simulations ({counts.physics} Physics, {counts.chemistry}{' '}
                    Chemistry, {counts.biology} Biology).
                  </p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Profile Avatar */}
        <button
          type="button"
          onClick={() => navigate('/settings')}
          className="w-11 h-11 rounded-xl flex items-center justify-center overflow-hidden shrink-0 cursor-pointer border transition-all"
          style={{
            backgroundColor: 'var(--aurora-pill-bg)',
            borderColor: 'var(--aurora-border)',
          }}
          title={studentName ? `${studentName} — Open Settings` : 'Student Profile & Settings'}
          aria-label="Open Settings"
        >
          <div
            className="w-8 h-8 rounded-lg flex items-center justify-center"
            style={{
              background: 'linear-gradient(135deg, var(--accent-physics), var(--accent-chemistry))',
              color: '#070B14',
            }}
          >
            <User className="w-4 h-4" />
          </div>
        </button>
      </div>
    </header>
  );
}
