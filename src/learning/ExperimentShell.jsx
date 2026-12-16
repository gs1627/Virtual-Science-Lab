import { useState } from 'react';
import {
  Atom,
  BookMarked,
  Award,
  BookOpen,
  Maximize2,
  Minimize2,
  RotateCcw,
  Tag,
} from 'lucide-react';
import LessonBeatsPlayer from './LessonBeats/LessonBeatsPlayer';
import ProcedureBar from './ProcedureBar/ProcedureBar';
import { EXPERIMENT_ICON_MAP, getSubjectAccent } from '../components/labs/experimentIcons';
import { useQualityStore } from '../core3d/quality/qualityStore';

export default function ExperimentShell({
  experimentId,
  subject = 'Physics',
  iconName = 'Atom',
  observation,
  toolbarLeftExtra = null,
  toolbarExtra = null,
  introBeats = null,
  onBeatAction,
  onBeatCaption,
  notebookCount = 0,
  onOpenNotebook,
  onOpenReport,
  reportHighlighted = false,
  onOpenTerms,
  termsLabel = 'Terms',
  onReset,
  supportFullscreen = true,
  procedureBarProps = null,
  children,
}) {
  const [isFullscreen, setIsFullscreen] = useState(false);
  const showLabels = useQualityStore((s) => s.showLabels);
  const toggleLabels = useQualityStore((s) => s.toggleLabels);

  const accent = getSubjectAccent(subject);
  const Icon = EXPERIMENT_ICON_MAP[iconName] || Atom;

  return (
    <div
      className={`w-full flex flex-col space-y-3 ${
        isFullscreen ? 'fixed inset-0 z-50 overflow-y-auto p-4 sm:p-6' : 'relative'
      }`}
      style={isFullscreen ? { backgroundColor: 'var(--aurora-bg)' } : undefined}
    >
      {/* Compact Unified Toolbar */}
      <div className="aurora-glass rounded-2xl px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex items-center gap-2.5 flex-wrap min-w-0">
          <div
            className="w-8 h-8 rounded-xl flex items-center justify-center shrink-0"
            style={{ backgroundColor: accent, color: 'var(--aurora-on-accent)' }}
          >
            <Icon className="w-4 h-4" />
          </div>
          {observation && (
            <p className="text-xs sm:text-sm font-semibold leading-snug" style={{ color: 'var(--aurora-text)' }}>
              {observation}
            </p>
          )}
          {toolbarLeftExtra}
        </div>

        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
          {introBeats && introBeats.length > 0 && (
            <LessonBeatsPlayer
              experimentId={experimentId}
              beats={introBeats}
              accent={accent}
              onBeatAction={onBeatAction}
              onBeatCaption={onBeatCaption}
            />
          )}

          {toolbarExtra}

          <button
            type="button"
            onClick={toggleLabels}
            aria-pressed={showLabels}
            title={showLabels ? 'Hide 3D Labels' : 'Show All 3D Labels'}
            className="flex items-center gap-1.5 px-2.5 py-1.5 min-h-[36px] rounded-xl border text-xs font-semibold cursor-pointer transition-colors"
            style={{
              backgroundColor: showLabels ? accent : 'var(--aurora-pill-bg)',
              borderColor: showLabels ? accent : 'var(--aurora-border)',
              color: showLabels ? 'var(--aurora-on-accent)' : 'var(--aurora-text)',
            }}
          >
            <Tag className="w-3.5 h-3.5" style={!showLabels ? { color: accent } : undefined} />
            <span>Labels</span>
          </button>

          {onOpenNotebook && (
            <button
              type="button"
              onClick={onOpenNotebook}
              className="flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] rounded-xl border text-xs font-bold cursor-pointer"
              style={{
                backgroundColor: 'var(--aurora-pill-bg)',
                borderColor: accent,
                color: accent,
              }}
            >
              <BookMarked className="w-3.5 h-3.5" />
              <span>Notebook ({notebookCount})</span>
            </button>
          )}

          {onOpenReport && (
            <button
              type="button"
              onClick={onOpenReport}
              className={`flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] rounded-xl border text-xs font-bold cursor-pointer ${
                reportHighlighted ? 'procedure-control-active' : ''
              }`}
              style={{
                backgroundColor: 'var(--aurora-pill-bg)',
                borderColor: 'var(--aurora-border)',
                color: 'var(--sem-success)',
              }}
            >
              <Award className="w-3.5 h-3.5" />
              <span>Report</span>
            </button>
          )}

          {onOpenTerms && (
            <button
              type="button"
              onClick={onOpenTerms}
              className="flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] rounded-xl border text-xs font-semibold cursor-pointer"
              style={{
                backgroundColor: 'var(--aurora-pill-bg)',
                borderColor: 'var(--aurora-border)',
                color: 'var(--aurora-text)',
              }}
            >
              <BookOpen className="w-3.5 h-3.5" style={{ color: accent }} />
              <span>{termsLabel}</span>
            </button>
          )}

          {supportFullscreen && (
            <button
              type="button"
              onClick={() => setIsFullscreen((f) => !f)}
              className="p-2 min-h-[36px] min-w-[36px] flex items-center justify-center rounded-xl border cursor-pointer"
              style={{
                backgroundColor: 'var(--aurora-pill-bg)',
                borderColor: 'var(--aurora-border)',
                color: 'var(--aurora-text)',
              }}
              title={isFullscreen ? 'Exit Fullscreen' : 'Fullscreen Workbench'}
              aria-label="Toggle Fullscreen"
            >
              {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
            </button>
          )}

          {onReset && (
            <button
              type="button"
              onClick={onReset}
              className="flex items-center gap-1 px-3 py-1.5 min-h-[36px] rounded-xl border text-xs font-semibold cursor-pointer"
              style={{
                backgroundColor: 'var(--aurora-pill-bg)',
                borderColor: 'var(--aurora-border)',
                color: 'var(--aurora-text)',
              }}
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>
          )}
        </div>
      </div>

      {/* Unified Sticky Procedure Bar */}
      {procedureBarProps && <ProcedureBar subject={subject} {...procedureBarProps} />}

      {/* Main Stage & Side Panels */}
      {children}
    </div>
  );
}
