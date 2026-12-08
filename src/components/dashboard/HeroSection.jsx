import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Sparkles, ArrowRight, Award } from 'lucide-react';
import { useQuality } from '../../core3d/hooks/useQuality';
import { useQualityStore } from '../../core3d/quality/qualityStore';
import { useReducedMotion } from '../../core3d/hooks/useReducedMotion';
import { getMotionTransition, MOTION_STAGGER } from '../../core3d/motion';

const Hero3DCluster = lazy(() => import('./Hero3DCluster'));

function shouldSkip3DHeroNetwork() {
  if (typeof navigator === 'undefined') return false;
  const conn = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
  if (!conn) return false;
  if (conn.saveData) return true;
  return conn.effectiveType === 'slow-2g' || conn.effectiveType === '2g' || conn.effectiveType === '3g';
}

function HeroPosterFallback() {
  return (
    <div
      className="w-full h-full flex items-center justify-center relative select-none"
      aria-hidden="true"
    >
      <svg viewBox="0 0 320 260" className="w-full max-w-[300px] h-auto">
        <defs>
          <radialGradient id="auroraGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#2DD4BF" stopOpacity="0.28" />
            <stop offset="60%" stopColor="#F6B73C" stopOpacity="0.1" />
            <stop offset="100%" stopColor="#070B14" stopOpacity="0" />
          </radialGradient>
        </defs>
        <circle cx="160" cy="130" r="115" fill="url(#auroraGlow)" />
        {/* Orbital Rings */}
        <ellipse
          cx="160"
          cy="135"
          rx="105"
          ry="34"
          fill="none"
          stroke="var(--aurora-border)"
          strokeWidth="1.2"
          strokeDasharray="4 4"
        />
        {/* Prism */}
        <polygon
          points="160,42 204,118 116,118"
          fill="rgba(94, 234, 212, 0.22)"
          stroke="var(--accent-physics-ray)"
          strokeWidth="2"
        />
        {/* Flask */}
        <path
          d="M 78,108 L 96,108 L 96,132 L 118,186 L 56,186 L 78,132 Z"
          fill="rgba(45, 212, 191, 0.2)"
          stroke="var(--accent-chemistry)"
          strokeWidth="2"
        />
        <path d="M 65,164 L 109,164 L 116,183 L 58,183 Z" fill="var(--accent-chemistry)" opacity="0.55" />
        {/* Pendulum */}
        <line x1="234" y1="68" x2="256" y2="152" stroke="var(--aurora-text-muted)" strokeWidth="2" />
        <circle cx="234" cy="68" r="4" fill="var(--aurora-text)" />
        <circle cx="256" cy="158" r="16" fill="var(--accent-physics)" opacity="0.9" />
        {/* Cell */}
        <circle
          cx="162"
          cy="178"
          r="28"
          fill="rgba(251, 113, 133, 0.2)"
          stroke="var(--accent-biology)"
          strokeWidth="2"
        />
        <circle cx="164" cy="178" r="10" fill="var(--accent-biology)" opacity="0.8" />
        <circle cx="148" cy="186" r="5" fill="var(--accent-biology-chloroplast)" />
      </svg>
    </div>
  );
}

export default function HeroSection() {
  const navigate = useNavigate();
  const containerRef = useRef(null);
  const { isLowPower, classic2DMode, webgl2 } = useQuality();
  const profileName = useQualityStore((s) => (s.profile?.displayName || '').trim());
  const reducedMotion = useReducedMotion();

  const [idleReady, setIdleReady] = useState(false);
  const [inView, setInView] = useState(true);
  const [tabVisible, setTabVisible] = useState(() =>
    typeof document !== 'undefined' ? document.visibilityState === 'visible' : true
  );
  const [parallax, setParallax] = useState({ x: 0, y: 0 });

  const eligibleFor3D =
    !isLowPower && !classic2DMode && webgl2 && !shouldSkip3DHeroNetwork();

  useEffect(() => {
    if (!eligibleFor3D) {
      return undefined;
    }

    let cancelled = false;
    if (typeof window !== 'undefined' && 'requestIdleCallback' in window) {
      const id = window.requestIdleCallback(
        () => {
          if (!cancelled) setIdleReady(true);
        },
        { timeout: 600 }
      );
      return () => {
        cancelled = true;
        window.cancelIdleCallback(id);
      };
    }

    const timer = setTimeout(() => {
      if (!cancelled) setIdleReady(true);
    }, 250);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [eligibleFor3D]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return undefined;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]) setInView(entries[0].isIntersecting);
      },
      { threshold: 0.05 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (typeof document === 'undefined') return undefined;
    const onVis = () => setTabVisible(document.visibilityState === 'visible');
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, []);

  const mount3DHero = eligibleFor3D && idleReady && inView && tabVisible;

  const handlePointerMove = (e) => {
    if (isLowPower || reducedMotion || e.pointerType === 'touch') return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    setParallax({
      x: Math.max(-8, Math.min(8, nx * 8)),
      y: Math.max(-8, Math.min(8, ny * 8)),
    });
  };

  return (
    <motion.section
      ref={containerRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={() => setParallax({ x: 0, y: 0 })}
      initial={{ opacity: 0, y: reducedMotion || isLowPower ? 0 : 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={getMotionTransition('base', { reducedMotion, isLowPower })}
      className="aurora-glass relative rounded-2xl overflow-hidden mb-8"
    >
      {/* Subtle Aurora Ambient Gradient */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div
          className="absolute -top-24 -right-24 w-96 h-96 rounded-full opacity-20"
          style={{
            background: 'radial-gradient(circle, var(--accent-chemistry) 0%, transparent 70%)',
          }}
        />
        <div
          className="absolute -bottom-24 -left-20 w-80 h-80 rounded-full opacity-20"
          style={{
            background: 'radial-gradient(circle, var(--accent-physics) 0%, transparent 70%)',
          }}
        />
      </div>

      <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 items-center gap-6 px-6 sm:px-10 py-8 sm:py-10">
        {/* Left: Masked Line Reveal Copy */}
        <div className="lg:col-span-7 max-w-2xl">
          <div
            className="inline-flex items-center gap-2 px-3 py-1 rounded-full border text-xs font-semibold mb-4"
            style={{
              backgroundColor: 'var(--aurora-pill-bg)',
              borderColor: 'var(--aurora-border)',
              color: 'var(--accent-physics)',
            }}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>
              {profileName
                ? `Welcome, ${profileName} • Offline-Ready STEM`
                : 'Welcome to the Lab • Offline-Ready STEM'}
            </span>
          </div>

          <h1
            className="text-3xl sm:text-4xl lg:text-[2.75rem] font-extrabold mb-3 tracking-tight leading-[1.12]"
            style={{ fontFamily: 'var(--font-display)', color: 'var(--aurora-text)' }}
          >
            <span className="block overflow-hidden">
              <motion.span
                className="block"
                initial={{ opacity: 0, y: reducedMotion || isLowPower ? 0 : '100%' }}
                animate={{ opacity: 1, y: 0 }}
                transition={getMotionTransition('base', { reducedMotion, isLowPower })}
              >
                Science comes alive
              </motion.span>
            </span>
            <span className="block overflow-hidden">
              <motion.span
                className="block"
                initial={{ opacity: 0, y: reducedMotion || isLowPower ? 0 : '100%' }}
                animate={{ opacity: 1, y: 0 }}
                transition={getMotionTransition('base', {
                  reducedMotion,
                  isLowPower,
                  delay: MOTION_STAGGER.default,
                })}
              >
                when you{' '}
                <span
                  className="bg-clip-text text-transparent"
                  style={{
                    backgroundImage:
                      'linear-gradient(90deg, var(--accent-physics), var(--accent-chemistry))',
                  }}
                >
                  experiment.
                </span>
              </motion.span>
            </span>
          </h1>

          <p
            className="text-sm sm:text-base leading-relaxed mb-6 max-w-xl"
            style={{ color: 'var(--aurora-text-muted)' }}
          >
            Step into your calm, studio-lit virtual laboratory. Manipulate 3D apparatus, collect
            readings in your Lab Notebook, and master Physics, Chemistry &amp; Biology even offline.
          </p>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={() => navigate('/experiments')}
              className="inline-flex items-center gap-2 px-5 py-3 min-h-[44px] rounded-xl text-sm font-bold transition-all cursor-pointer shadow-sm"
              style={{
                backgroundColor: 'var(--accent-physics)',
                color: '#070B14',
              }}
            >
              <span>Explore Experiments</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              onClick={() => navigate('/progress')}
              className="inline-flex items-center gap-2 px-4 py-3 min-h-[44px] rounded-xl text-sm font-semibold border transition-colors cursor-pointer"
              style={{
                backgroundColor: 'var(--aurora-pill-bg)',
                borderColor: 'var(--aurora-border)',
                color: 'var(--aurora-text)',
              }}
            >
              <Award className="w-4 h-4" style={{ color: 'var(--accent-physics)' }} />
              <span>My Achievements</span>
            </button>
          </div>
        </div>

        {/* Right: Lazy 3D Cluster or Zero-Three Poster Fallback */}
        <div
          className="lg:col-span-5 h-[220px] sm:h-[260px] w-full rounded-2xl border overflow-hidden relative"
          style={{
            borderColor: 'var(--aurora-border)',
            backgroundColor: 'var(--aurora-bg)',
            transform:
              reducedMotion || isLowPower
                ? undefined
                : `translate3d(${parallax.x}px, ${parallax.y}px, 0)`,
            transition: 'transform 240ms var(--ease-out-expo)',
          }}
        >
          {mount3DHero ? (
            <Suspense fallback={<HeroPosterFallback />}>
              <Hero3DCluster />
            </Suspense>
          ) : (
            <HeroPosterFallback />
          )}
        </div>
      </div>
    </motion.section>
  );
}
