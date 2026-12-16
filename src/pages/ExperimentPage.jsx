import { lazy, Suspense } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  Clock,
  BarChart3,
  Beaker,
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

export default function ExperimentPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const reducedMotion = useReducedMotion();
  const { isLowPower, canRender3D } = useQuality();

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
          style={{ backgroundColor: 'var(--accent-physics)', color: '#070B14' }}
        >
          <ArrowLeft className="w-4 h-4" /> Back to Dashboard
        </button>
      </div>
    );
  }

  const accent = getSubjectAccent(experiment.subject);
  const labPath = getSubjectLabPath(experiment.subject);
  const Icon = EXPERIMENT_ICON_MAP[experiment.icon] || Beaker;
  const isMigrated = MIGRATED_AURORA_IDS.has(experiment.id);
  const modeLabel = isMigrated && canRender3D ? '3D' : '2D';
  const experimentConfig = getExperimentConfig(experiment.id);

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
    <div className="space-y-4 pb-8 w-full">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <button
          type="button"
          onClick={() => navigate(labPath)}
          className="inline-flex items-center gap-2 text-xs sm:text-sm font-bold transition-colors cursor-pointer group min-h-[40px]"
          style={{ color: 'var(--aurora-text-muted)' }}
        >
          <div
            className="p-2 rounded-lg border transition-colors"
            style={{
              backgroundColor: 'var(--aurora-pill-bg)',
              borderColor: 'var(--aurora-border)',
              color: 'var(--aurora-text)',
            }}
          >
            <ArrowLeft className="w-4 h-4" />
          </div>
          <span>Back to {experiment.subject} Lab</span>
        </button>

        <span
          className="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1 rounded-full border"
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

      <motion.div
        initial={{ opacity: 0, y: reducedMotion || isLowPower ? 0 : 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={getMotionTransition('quick', { reducedMotion, isLowPower })}
        className="aurora-glass relative rounded-2xl overflow-hidden p-4 sm:p-5"
      >
        <div className="relative z-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div
              className="w-12 h-12 rounded-xl flex items-center justify-center shrink-0 shadow-xs"
              style={{ backgroundColor: accent, color: 'var(--aurora-on-accent)' }}
            >
              <Icon className="w-6 h-6" />
            </div>

            <div>
              <div className="flex items-center gap-2 mb-1 flex-wrap">
                <span
                  className="text-[10px] font-bold px-2 py-0.5 rounded-full border"
                  style={{
                    backgroundColor: 'var(--aurora-pill-bg)',
                    borderColor: 'var(--aurora-border)',
                    color: accent,
                  }}
                >
                  {experiment.subject}
                </span>
                <span
                  className="text-[10px] font-bold px-2 py-0.5 rounded-full border"
                  style={{
                    backgroundColor: 'var(--aurora-pill-bg)',
                    borderColor: 'var(--aurora-border)',
                    color: 'var(--aurora-text-muted)',
                  }}
                >
                  {experiment.difficulty}
                </span>
                <span
                  className="text-[10px] font-semibold px-2 py-0.5 rounded-full border"
                  style={{
                    backgroundColor: 'var(--aurora-pill-bg)',
                    borderColor: 'var(--aurora-border)',
                    color: 'var(--aurora-text)',
                  }}
                >
                  {modeLabel}
                </span>
              </div>

              <h1
                className="text-lg sm:text-xl md:text-2xl font-extrabold leading-tight"
                style={{ fontFamily: 'var(--font-display)', color: 'var(--aurora-text)' }}
              >
                {experiment.title}
              </h1>
              <p className="text-xs sm:text-sm max-w-3xl leading-relaxed mt-0.5" style={{ color: 'var(--aurora-text-muted)' }}>
                {experiment.description}
              </p>
            </div>
          </div>

          <div className="hidden lg:flex items-center gap-3 shrink-0">
            <div
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-medium"
              style={{
                backgroundColor: 'var(--aurora-pill-bg)',
                borderColor: 'var(--aurora-border)',
                color: 'var(--aurora-text)',
              }}
            >
              <Clock className="w-3.5 h-3.5" style={{ color: accent }} />
              <span>{experiment.estimatedTime}</span>
            </div>
            <div
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-medium"
              style={{
                backgroundColor: 'var(--aurora-pill-bg)',
                borderColor: 'var(--aurora-border)',
                color: 'var(--aurora-text)',
              }}
            >
              <BarChart3 className="w-3.5 h-3.5" style={{ color: 'var(--accent-physics)' }} />
              <span>{experiment.difficulty}</span>
            </div>
          </div>
        </div>
      </motion.div>

      <ExperimentBrief key={experiment.id} experimentId={experiment.id} config={experimentConfig} />

      <section className="space-y-2 pt-0.5">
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
