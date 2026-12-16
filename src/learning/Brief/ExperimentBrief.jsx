import { useState } from 'react';
import {
  Target,
  Wrench,
  ListChecks,
  ChevronDown,
  ChevronUp,
  AlertTriangle,
  CheckCircle2,
  BookOpen,
} from 'lucide-react';
import { useProgressStore } from '../progressStore';
import { getSubjectAccent } from '../../components/labs/experimentIcons';

const TABS = [
  { id: 'aim', label: 'Aim', icon: Target },
  { id: 'requirements', label: 'Requirements', icon: Wrench },
  { id: 'procedure', label: 'Procedure', icon: ListChecks },
];

export default function ExperimentBrief({
  experimentId,
  config,
  isOpen: controlledOpen,
  onToggleOpen,
  hideCollapsedButton = false,
}) {
  const briefSeen = useProgressStore((s) => Boolean(s.briefSeen?.[experimentId]));
  const markBriefSeen = useProgressStore((s) => s.markBriefSeen);

  const [internalOpen, setInternalOpen] = useState(() => !briefSeen);
  const [activeTab, setActiveTab] = useState('aim');
  const [selectedApparatusIdx, setSelectedApparatusIdx] = useState(0);

  const isOpen = controlledOpen !== undefined ? controlledOpen : internalOpen;
  const setOpenState = (next) => {
    if (onToggleOpen) onToggleOpen(next);
    if (controlledOpen === undefined) setInternalOpen(next);
  };

  if (!config) return null;

  const accent = getSubjectAccent(config.subject);
  const apparatus = config.requirements?.apparatus || [];
  const variables = config.requirements?.variables || { change: [], measure: [], keepSame: [] };
  const priorKnowledge = config.requirements?.priorKnowledge || [];
  const procedure = config.procedure || [];
  const selectedApparatus = apparatus[selectedApparatusIdx] || null;

  const handleCloseBrief = () => {
    markBriefSeen(experimentId);
    setOpenState(false);
  };

  if (!isOpen) {
    if (hideCollapsedButton) return null;
    return (
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <button
          type="button"
          onClick={() => setOpenState(true)}
          className="inline-flex items-center gap-2 px-3.5 py-2 min-h-[40px] rounded-xl border text-xs font-bold cursor-pointer transition-colors"
          style={{
            backgroundColor: 'var(--aurora-surface)',
            borderColor: accent,
            color: accent,
          }}
        >
          <BookOpen className="w-4 h-4" />
          <span>Aim &amp; Procedure</span>
          <ChevronDown className="w-3.5 h-3.5" />
        </button>

        {config.aim && (
          <p className="text-xs truncate max-w-2xl" style={{ color: 'var(--aurora-text-muted)' }}>
            <strong style={{ color: 'var(--aurora-text)' }}>Aim:</strong> {config.aim}
          </p>
        )}
      </div>
    );
  }

  return (
    <section
      aria-label="Before you start experiment brief"
      className="aurora-card rounded-2xl overflow-hidden border"
      style={{ borderColor: accent }}
    >
      {/* Header + Tabs */}
      <div
        className="px-4 py-3 border-b flex flex-wrap items-center justify-between gap-3"
        style={{
          backgroundColor: 'var(--aurora-pill-bg)',
          borderColor: 'var(--aurora-border)',
        }}
      >
        <div className="flex items-center gap-2.5">
          <div
            className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
            style={{ backgroundColor: accent, color: 'var(--aurora-on-accent)' }}
          >
            <BookOpen className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-sm font-extrabold leading-tight" style={{ color: 'var(--aurora-text)' }}>
              Before you start
            </h2>
            <p className="text-[11px]" style={{ color: 'var(--aurora-text-muted)' }}>
              Read the goal, equipment, and steps before changing controls
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <div
            role="tablist"
            aria-label="Experiment brief sections"
            className="inline-flex p-1 rounded-xl border gap-1"
            style={{
              backgroundColor: 'var(--aurora-bg)',
              borderColor: 'var(--aurora-border)',
            }}
          >
            {TABS.map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveTab(tab.id)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[34px] rounded-lg text-xs font-bold cursor-pointer transition-colors"
                  style={{
                    backgroundColor: active ? accent : 'transparent',
                    color: active ? 'var(--aurora-on-accent)' : 'var(--aurora-text-muted)',
                  }}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={handleCloseBrief}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[38px] rounded-xl text-xs font-bold cursor-pointer"
            style={{
              backgroundColor: accent,
              color: 'var(--aurora-on-accent)',
            }}
          >
            <span>{briefSeen ? 'Hide' : 'Got it, start'}</span>
            <ChevronUp className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Tab Body */}
      <div className="p-4 sm:p-5 text-xs space-y-4">
        {activeTab === 'aim' && (
          <div role="tabpanel" aria-label="Aim" className="space-y-3">
            <div
              className="p-3.5 rounded-xl border space-y-1"
              style={{
                backgroundColor: 'var(--aurora-pill-bg)',
                borderColor: 'var(--aurora-border)',
              }}
            >
              <span
                className="text-[11px] font-bold uppercase tracking-wider block"
                style={{ color: accent }}
              >
                Aim of this experiment
              </span>
              <p className="text-sm font-semibold leading-relaxed" style={{ color: 'var(--aurora-text)' }}>
                {config.aim}
              </p>
            </div>

            {config.safetyNote && (
              <div
                className="p-3.5 rounded-xl border flex items-start gap-2.5"
                style={{
                  backgroundColor: 'var(--aurora-warning-tint)',
                  borderColor: 'var(--sem-warning)',
                  color: 'var(--aurora-text)',
                }}
              >
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" style={{ color: 'var(--sem-warning)' }} />
                <div>
                  <span className="font-bold block text-[11px] uppercase tracking-wider" style={{ color: 'var(--sem-warning)' }}>
                    Lab Safety Note
                  </span>
                  <p className="text-xs leading-relaxed mt-0.5">{config.safetyNote}</p>
                </div>
              </div>
            )}

            <div className="flex items-center justify-between gap-2 flex-wrap pt-1">
              <span className="text-xs" style={{ color: 'var(--aurora-text-muted)' }}>
                {apparatus.length} apparatus items · {procedure.length} guided steps
              </span>
              <button
                type="button"
                onClick={() => setActiveTab('requirements')}
                className="text-xs font-bold underline cursor-pointer"
                style={{ color: accent }}
              >
                Next: Check Requirements →
              </button>
            </div>
          </div>
        )}

        {activeTab === 'requirements' && (
          <div role="tabpanel" aria-label="Requirements" className="space-y-4">
            {/* Apparatus */}
            {apparatus.length > 0 && (
              <div className="space-y-2">
                <span
                  className="text-[11px] font-bold uppercase tracking-wider block"
                  style={{ color: accent }}
                >
                  Apparatus on the bench (click an item to see what it does)
                </span>
                <div className="flex flex-wrap gap-2">
                  {apparatus.map((item, idx) => {
                    const selected = idx === selectedApparatusIdx;
                    return (
                      <button
                        key={item.name}
                        type="button"
                        onClick={() => setSelectedApparatusIdx(idx)}
                        className="px-3 py-1.5 min-h-[36px] rounded-xl border text-xs font-bold cursor-pointer transition-colors"
                        style={{
                          backgroundColor: selected ? accent : 'var(--aurora-pill-bg)',
                          borderColor: selected ? accent : 'var(--aurora-border)',
                          color: selected ? 'var(--aurora-on-accent)' : 'var(--aurora-text)',
                        }}
                      >
                        {item.name}
                      </button>
                    );
                  })}
                </div>
                {selectedApparatus && (
                  <div
                    className="p-3 rounded-xl border text-xs"
                    style={{
                      backgroundColor: 'var(--aurora-bg)',
                      borderColor: 'var(--aurora-border)',
                      color: 'var(--aurora-text)',
                    }}
                  >
                    <strong style={{ color: accent }}>{selectedApparatus.name}:</strong>{' '}
                    <span style={{ color: 'var(--aurora-text-muted)' }}>{selectedApparatus.role}</span>
                  </div>
                )}
              </div>
            )}

            {/* Variables */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {[
                { label: 'What you change', items: variables.change, color: accent },
                { label: 'What you measure', items: variables.measure, color: 'var(--sem-info)' },
                { label: 'What stays the same', items: variables.keepSame, color: 'var(--sem-success)' },
              ].map((group) => (
                <div
                  key={group.label}
                  className="p-3 rounded-xl border space-y-1.5"
                  style={{
                    backgroundColor: 'var(--aurora-pill-bg)',
                    borderColor: 'var(--aurora-border)',
                  }}
                >
                  <span className="text-[11px] font-bold uppercase tracking-wider block" style={{ color: group.color }}>
                    {group.label}
                  </span>
                  <ul className="space-y-1 list-disc list-inside" style={{ color: 'var(--aurora-text-muted)' }}>
                    {group.items.map((v) => (
                      <li key={v}>{v}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>

            {/* Prior Knowledge */}
            {priorKnowledge.length > 0 && (
              <div
                className="p-3 rounded-xl border space-y-1"
                style={{
                  backgroundColor: 'var(--aurora-bg)',
                  borderColor: 'var(--aurora-border)',
                }}
              >
                <span className="text-[11px] font-bold uppercase tracking-wider block" style={{ color: 'var(--aurora-text)' }}>
                  Good to know first
                </span>
                <ul className="space-y-1 list-disc list-inside" style={{ color: 'var(--aurora-text-muted)' }}>
                  {priorKnowledge.map((pk) => (
                    <li key={pk}>{pk}</li>
                  ))}
                </ul>
              </div>
            )}

            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setActiveTab('procedure')}
                className="text-xs font-bold underline cursor-pointer"
                style={{ color: accent }}
              >
                Next: View Procedure Steps →
              </button>
            </div>
          </div>
        )}

        {activeTab === 'procedure' && (
          <div role="tabpanel" aria-label="Procedure" className="space-y-3">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
              {procedure.map((step, idx) => (
                <div
                  key={step.id}
                  className="p-3 rounded-xl border space-y-1.5"
                  style={{
                    backgroundColor: 'var(--aurora-pill-bg)',
                    borderColor: 'var(--aurora-border)',
                  }}
                >
                  <div className="flex items-center gap-2">
                    <span
                      className="w-5 h-5 rounded-full text-[10px] font-extrabold flex items-center justify-center shrink-0"
                      style={{ backgroundColor: accent, color: 'var(--aurora-on-accent)' }}
                    >
                      {idx + 1}
                    </span>
                    <span className="font-bold text-xs" style={{ color: 'var(--aurora-text)' }}>
                      {step.title}
                    </span>
                  </div>
                  <p style={{ color: 'var(--aurora-text)' }}>
                    <strong style={{ color: accent }}>Do:</strong> {step.doThis}
                  </p>
                  {step.observe && (
                    <p style={{ color: 'var(--aurora-text-muted)' }}>
                      <strong style={{ color: 'var(--aurora-text)' }}>See:</strong> {step.observe}
                    </p>
                  )}
                  {step.expect && (
                    <p style={{ color: 'var(--aurora-text-muted)' }}>
                      <strong style={{ color: 'var(--sem-success)' }}>Expect:</strong> {step.expect}
                    </p>
                  )}
                  {step.recordThis && (
                    <p className="text-[11px] font-semibold" style={{ color: 'var(--sem-info)' }}>
                      Note: {step.recordThis}
                    </p>
                  )}
                </div>
              ))}
            </div>

            {config.takeaway && (
              <div
                className="p-3 rounded-xl border flex items-start gap-2"
                style={{
                  backgroundColor: 'var(--aurora-success-tint)',
                  borderColor: 'var(--sem-success)',
                  color: 'var(--aurora-text)',
                }}
              >
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" style={{ color: 'var(--sem-success)' }} />
                <p className="text-xs font-semibold">{config.takeaway}</p>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
