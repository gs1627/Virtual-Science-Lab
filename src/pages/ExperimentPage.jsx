import { lazy, Suspense, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  Clock,
  BarChart3,
  Beaker,
  BookOpen,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { experimentsData, allExperimentsData } from '../data/experiments';
import { EXPERIMENT_ICON_MAP, getSubjectAccent, getSubjectLabPath } from '../components/labs/experimentIcons';
import { useReducedMotion } from '../core3d/hooks/useReducedMotion';
import { useQuality } from '../core3d/hooks/useQuality';
import { getMotionTransition } from '../core3d/motion';
import ExperimentErrorBoundary from '../components/experiments/common/ExperimentErrorBoundary';
import AuroraLoader from '../components/layout/AuroraLoader';
import ExperimentBrief from '../learning/Brief/ExperimentBrief';
import { getExperimentConfig } from '../learning/configs';
import { useProgressStore } from '../learning/progressStore';

// Phase 3 Physics 3D feature modules (each internally falls back to Legacy* when !canRender3D)
const ReflectionOfLightExperiment = lazy(() => import('../features/physics/reflection/index'));
const OhmsLawExperiment = lazy(() => import('../features/physics/ohms-law/index'));
const SimplePendulumExperiment = lazy(() => import('../features/physics/pendulum/index'));
const RefractionExperiment = lazy(() => import('../features/physics/refraction/index'));
const ProjectileExperiment = lazy(() => import('../features/physics/projectile/index'));

// Chemistry 3D modules (Phase 4 Group A & C)
const AcidsBasesExperiment = lazy(() => import('../features/chemistry/acids-bases/index'));
const ReactionRateExperiment = lazy(() => import('../features/chemistry/reaction-rate/index'));
const SeparationExperiment = lazy(() => import('../features/chemistry/separation/index'));
const PhysicalChemicalChangesExperiment = lazy(() =>
  import('../features/chemistry/changes/index')
);

// Biology 3D modules (Phase 5 Group B & D)
const CellExplorerExperiment = lazy(() => import('../features/biology/cell-explorer/index'));
const VirtualMicroscopeExperiment = lazy(() => import('../features/biology/microscope/index'));
const MitosisStagesExperiment = lazy(() => import('../features/biology/mitosis/index'));

// Legacy 2D fallback modules for Error Boundary recovery
const LegacyReflectionFallback = lazy(() =>
  import('../components/experiments/reflection/ReflectionOfLightExperiment')
);
const LegacyOhmsFallback = lazy(() =>
  import('../components/experiments/physics/OhmsLawExperiment')
);
const LegacyPendulumFallback = lazy(() =>
  import('../components/experiments/physics/SimplePendulumExperiment')
);
const LegacyRefractionFallback = lazy(() =>
  import('../components/experiments/physics/RefractionExperiment')
);
const LegacyAcidsFallback = lazy(() =>
  import('../components/experiments/chemistry/AcidsBasesExperiment')
);
const LegacyReactionFallback = lazy(() =>
  import('../components/experiments/chemistry/ReactionRateExperiment')
);
const LegacySeparationFallback = lazy(() =>
  import('../components/experiments/chemistry/SeparationExperiment')
);
const LegacyChangesFallback = lazy(() =>
  import('../components/experiments/chemistry/PhysicalChemicalChangesExperiment')
);

const MIGRATED_AURORA_IDS = new Set([
  'reflection-of-light',
  'ohms-law',
  'simple-pendulum',
  'refraction-of-light',
  'projectile-motion',
  'acids-and-bases',
  'reaction-rate',
  'separation-of-mixtures',
  'physical-chemical-changes',
  'cell-explorer',
  'virtual-microscope',
  'mitosis-stages',
]);

function ExperimentLoader() {
  return <AuroraLoader label="Loading laboratory workbench…" />;
}

function ExperimentWorkspace({
  experiment,
  renderExperimentComponent,
  renderLegacyFallback,
}) {
  const navigate = useNavigate();
  const reducedMotion = useReducedMotion();
  const { isLowPower, canRender3D } = useQuality();
  const briefSeen = useProgressStore((s) => Boolean(s.briefSeen?.[experiment.id]));
  const [briefOpen, setBriefOpen] = useState(() => !briefSeen);

  const accent = getSubjectAccent(experiment.subject);
  const labPath = getSubjectLabPath(experiment.subject);
  const Icon = EXPERIMENT_ICON_MAP[experiment.icon] || Beaker;
  const isMigrated = MIGRATED_AURORA_IDS.has(experiment.id);
  const modeLabel = isMigrated && canRender3D ? '3D' : '2D';
  const experimentConfig = getExperimentConfig(experiment.id);

  return (
    <div className="space-y-3 pb-8 w-full">
      {/* Compact merged top bar: Back + Single H1 + Meta + Mode + Aim & Procedure toggle */}
      <motion.div
        initial={{ opacity: 0, y: reducedMotion || isLowPower ? 0 : 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={getMotionTransition('quick', { reducedMotion, isLowPower })}
        className="aurora-glass relative rounded-2xl overflow-hidden px-3.5 py-2.5 sm:px-4 sm:py-3"
      >
        <div className="relative z-10 flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
            <button
              type="button"
              onClick={() => navigate(labPath)}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 min-h-[36px] rounded-xl border text-xs font-bold transition-colors cursor-pointer shrink-0"
              style={{
                backgroundColor: 'var(--aurora-pill-bg)',
                borderColor: 'var(--aurora-border)',
                color: 'var(--aurora-text)',
              }}
              title={`Back to ${experiment.subject} Lab`}
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Back to {experiment.subject} Lab</span>
            </button>

            <div
              className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0 shadow-xs"
              style={{ backgroundColor: accent, color: 'var(--aurora-on-accent)' }}
            >
              <Icon className="w-4 h-4" />
            </div>

            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h1
                  className="text-base sm:text-lg md:text-xl font-extrabold leading-tight truncate"
                  style={{ fontFamily: 'var(--font-display)', color: 'var(--aurora-text)' }}
                >
                  {experiment.title}
                </h1>
                <span
                  className="text-[10px] font-bold px-2 py-0.5 rounded-full border shrink-0"
                  style={{
                    backgroundColor: 'var(--aurora-pill-bg)',
                    borderColor: 'var(--aurora-border)',
                    color: accent,
                  }}
                  title={modeLabel === '3D' ? 'Interactive 3D view active' : '2D Classic view active'}
                >
                  {modeLabel}
                </span>
              </div>

              {!briefSeen && (
                <p
                  className="text-xs max-w-3xl leading-snug mt-0.5"
                  style={{ color: 'var(--aurora-text-muted)' }}
                >
                  {experiment.description}
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0 flex-wrap">
            <div
              className="hidden md:flex items-center gap-1.5 px-2.5 py-1 rounded-xl border text-[11px] font-medium"
              style={{
                backgroundColor: 'var(--aurora-pill-bg)',
                borderColor: 'var(--aurora-border)',
                color: 'var(--aurora-text)',
              }}
            >
              <Clock className="w-3 h-3" style={{ color: accent }} />
              <span>{experiment.estimatedTime}</span>
            </div>
            <div
              className="hidden md:flex items-center gap-1.5 px-2.5 py-1 rounded-xl border text-[11px] font-medium"
              style={{
                backgroundColor: 'var(--aurora-pill-bg)',
                borderColor: 'var(--aurora-border)',
                color: 'var(--aurora-text)',
              }}
            >
              <BarChart3 className="w-3 h-3" style={{ color: accent }} />
              <span>{experiment.difficulty}</span>
            </div>

            {experimentConfig && (
              <button
                type="button"
                onClick={() => setBriefOpen((v) => !v)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] rounded-xl border text-xs font-bold cursor-pointer"
                style={{
                  backgroundColor: briefOpen ? accent : 'var(--aurora-pill-bg)',
                  borderColor: accent,
                  color: briefOpen ? 'var(--aurora-on-accent)' : accent,
                }}
              >
                <BookOpen className="w-3.5 h-3.5" />
                <span>Aim &amp; Procedure</span>
                {briefOpen ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
              </button>
            )}
          </div>
        </div>
      </motion.div>

      <ExperimentBrief
        experimentId={experiment.id}
        config={experimentConfig}
        isOpen={briefOpen}
        onToggleOpen={setBriefOpen}
        hideCollapsedButton
      />

      <section className="space-y-2">
        <ExperimentErrorBoundary
          key={experiment.id}
          experimentId={experiment.id}
          legacyFallback={renderLegacyFallback()}
        >
          <Suspense fallback={<ExperimentLoader />}>
            {isMigrated ? (
              renderExperimentComponent()
            ) : (
              <div className="legacy-surface">{renderExperimentComponent()}</div>
            )}
          </Suspense>
        </ExperimentErrorBoundary>
      </section>
    </div>
  );
}

export default function ExperimentPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const experiment = (allExperimentsData || experimentsData).find((e) => e.id === id);

  if (!experiment) {
    return (
      <div className="aurora-card text-center py-20 rounded-2xl p-8">
        <Beaker className="w-16 h-16 mx-auto mb-4" style={{ color: 'var(--aurora-text-muted)' }} />
        <h2 className="text-xl font-bold mb-2" style={{ color: 'var(--aurora-text)' }}>
          Experiment Not Found
        </h2>
        <p className="text-sm mb-6" style={{ color: 'var(--aurora-text-muted)' }}>
          This experiment doesn&apos;t exist or the URL is invalid.
        </p>
        <button
          onClick={() => navigate('/')}
          className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] rounded-xl text-sm font-semibold transition-colors cursor-pointer"
          style={{ backgroundColor: 'var(--accent-physics)', color: 'var(--aurora-on-accent)' }}
        >
          <ArrowLeft className="w-4 h-4" /> Back to Dashboard
        </button>
      </div>
    );
  }

  const renderExperimentComponent = () => {
    switch (experiment.id) {
      case 'reflection-of-light':
        return <ReflectionOfLightExperiment />;
      case 'ohms-law':
        return <OhmsLawExperiment />;
      case 'simple-pendulum':
        return <SimplePendulumExperiment />;
      case 'refraction-of-light':
        return <RefractionExperiment />;
      case 'projectile-motion':
        return <ProjectileExperiment />;
      case 'acids-and-bases':
        return <AcidsBasesExperiment />;
      case 'reaction-rate':
        return <ReactionRateExperiment />;
      case 'separation-of-mixtures':
        return <SeparationExperiment />;
      case 'physical-chemical-changes':
        return <PhysicalChemicalChangesExperiment />;
      case 'cell-explorer':
        return <CellExplorerExperiment />;
      case 'virtual-microscope':
        return <VirtualMicroscopeExperiment />;
      case 'mitosis-stages':
        return <MitosisStagesExperiment />;
      default:
        return <ReflectionOfLightExperiment />;
    }
  };

  const renderLegacyFallback = () => {
    switch (experiment.id) {
      case 'reflection-of-light':
        return <LegacyReflectionFallback />;
      case 'ohms-law':
        return <LegacyOhmsFallback />;
      case 'simple-pendulum':
        return <LegacyPendulumFallback />;
      case 'refraction-of-light':
        return <LegacyRefractionFallback />;
      case 'acids-and-bases':
        return <LegacyAcidsFallback />;
      case 'reaction-rate':
        return <LegacyReactionFallback />;
      case 'separation-of-mixtures':
        return <LegacySeparationFallback />;
      case 'physical-chemical-changes':
        return <LegacyChangesFallback />;
      default:
        return null;
    }
  };

  return (
    <ExperimentWorkspace
      key={experiment.id}
      experiment={experiment}
      renderExperimentComponent={renderExperimentComponent}
      renderLegacyFallback={renderLegacyFallback}
    />
  );
}
