import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  BookMarked,
  Download,
  Trash2,
  GitCompare,
  Plus,
  FileText,
  Clock,
  FileSpreadsheet,
} from 'lucide-react';
import { resolveComparisonSchema } from '../schema';
import { useModalFocusTrap } from '../useModalFocusTrap';
import { useProgressStore } from '../progressStore';
import { getExperimentConfig } from '../configs';

const MAX_PERSISTED_NOTES = 50;

function getNotesStorageKey(experimentId, experimentTitle) {
  const slug = (experimentId || experimentTitle || 'default')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-');
  return `aurora-notebook-notes-v1:${slug}`;
}

export default function LabNotebookModal({
  isOpen,
  onClose,
  config = null,
  experimentId = '',
  experimentTitle,
  records = [],
  onClearRecords,
  onClear,
  currentState = {},
  comparisonType = 'ohms',
  comparisonSchema = null,
}) {
  const resolvedId = experimentId || config?.id || '';
  const resolvedConfig = config || getExperimentConfig(resolvedId);
  const resolvedTitle = experimentTitle || resolvedConfig?.title || 'Virtual Lab Notebook';
  const resolvedClear = onClearRecords || onClear;
  const resolvedSchema = comparisonSchema || resolvedConfig?.comparisonSchema || null;
  const dialogRef = useRef(null);

  const [activeTab, setActiveTab] = useState('notebook'); // 'notebook' | 'compare'
  const [customNote, setCustomNote] = useState('');
  const storageKey = getNotesStorageKey(resolvedId, resolvedTitle);

  useModalFocusTrap(isOpen, onClose, dialogRef);

  const [notesList, setNotesList] = useState(() => {
    try {
      const raw = localStorage.getItem(storageKey);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(notesList.slice(0, MAX_PERSISTED_NOTES)));
    } catch {
      // Ignore quota errors
    }
  }, [storageKey, notesList]);

  const [copied, setCopied] = useState(false);
  const [trialA, setTrialA] = useState(null);
  const [trialB, setTrialB] = useState(null);

  if (!isOpen) return null;

  const activeSchema = resolveComparisonSchema(resolvedSchema, comparisonType);

  const handleAddNote = () => {
    if (!customNote.trim()) return;
    const newEntry = {
      id: Date.now(),
      text: customNote.trim(),
      timestamp: new Date().toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      }),
    };
    setNotesList((prev) => [newEntry, ...prev].slice(0, MAX_PERSISTED_NOTES));
    setCustomNote('');
    useProgressStore.getState().recordNotebookActivity({ isExport: false });
  };

  const triggerDownload = (content, filename, mimeType) => {
    const element = document.createElement('a');
    const file = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(file);
    element.href = url;
    element.download = filename;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
    URL.revokeObjectURL(url);
  };

  const handleExportTxt = () => {
    const dateStr = new Date().toLocaleDateString();
    const timeStr = new Date().toLocaleTimeString();

    let reportText = `=====================================================\n`;
    reportText += `       AURORA SCIENCE LAB - EXPERIMENT REPORT         \n`;
    reportText += `=====================================================\n\n`;
    reportText += `Experiment: ${resolvedTitle}\n`;
    reportText += `Date: ${dateStr} at ${timeStr}\n\n`;

    if (resolvedConfig?.aim || (resolvedConfig?.procedure || []).length > 0) {
      reportText += `-----------------------------------------------------\n`;
      reportText += `0. AIM & PROCEDURE\n`;
      reportText += `-----------------------------------------------------\n`;
      if (resolvedConfig?.aim) {
        reportText += `Aim: ${resolvedConfig.aim}\n`;
      }
      if (resolvedConfig?.safetyNote) {
        reportText += `Safety Note: ${resolvedConfig.safetyNote}\n`;
      }
      if ((resolvedConfig?.procedure || []).length > 0) {
        reportText += `Procedure:\n`;
        resolvedConfig.procedure.forEach((step, idx) => {
          reportText += `  ${idx + 1}. ${step.title} — ${step.doThis}\n`;
        });
      }
      reportText += `\n`;
    }

    reportText += `-----------------------------------------------------\n`;
    reportText += `1. CURRENT LABORATORY STATE\n`;
    reportText += `-----------------------------------------------------\n`;
    Object.entries(currentState).forEach(([k, v]) => {
      reportText += `• ${k}: ${v}\n`;
    });

    reportText += `\n-----------------------------------------------------\n`;
    reportText += `2. EXPERIMENTAL OBSERVATIONS & LOGS (${records.length} entries)\n`;
    reportText += `-----------------------------------------------------\n`;
    if (records.length === 0) {
      reportText += `No automatic log records recorded yet.\n`;
    } else {
      records.forEach((rec, idx) => {
        reportText += `[#${idx + 1}] ${rec.time || ''} - ${rec.title}\n`;
        reportText += `    Details: ${rec.detail || rec.message || ''}\n`;
        if (rec.resultValue) {
          reportText += `    Result: ${rec.resultValue}\n`;
        }
        reportText += `\n`;
      });
    }

    if (notesList.length > 0) {
      reportText += `-----------------------------------------------------\n`;
      reportText += `3. STUDENT HYPOTHESES & FIELD NOTES\n`;
      reportText += `-----------------------------------------------------\n`;
      notesList.forEach((n) => {
        reportText += `• [${n.timestamp}] ${n.text}\n`;
      });
      reportText += `\n`;
    }

    if (trialA && trialB) {
      reportText += `-----------------------------------------------------\n`;
      reportText += `4. COMPARATIVE ANALYSIS (TRIAL A vs TRIAL B)\n`;
      reportText += `-----------------------------------------------------\n`;
      reportText += `Trial A: ${JSON.stringify(trialA)}\n`;
      reportText += `Trial B: ${JSON.stringify(trialB)}\n\n`;
    }

    reportText += `=====================================================\n`;
    reportText += `Verified by Dr. Nova Lab Mentor • Aurora Lab\n`;

    const slug = (resolvedTitle || 'experiment').toLowerCase().replace(/[^a-z0-9]/g, '-');
    triggerDownload(reportText, `${slug}-report.txt`, 'text/plain');
    useProgressStore.getState().recordNotebookActivity({ isExport: true });
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleExportCsv = () => {
    const escapeCsv = (val) => `"${String(val ?? '').replace(/"/g, '""')}"`;
    const rows = [];
    if (resolvedConfig?.aim) {
      rows.push(['Aim', '', resolvedTitle, resolvedConfig.aim, '']);
    }
    if ((resolvedConfig?.procedure || []).length > 0) {
      resolvedConfig.procedure.forEach((step, idx) => {
        rows.push([`Step-${idx + 1}`, '', step.title, step.doThis, step.expect || '']);
      });
    }
    rows.push(['Index', 'Time', 'Title', 'Details', 'Result']);
    records.forEach((rec, idx) => {
      rows.push([
        idx + 1,
        rec.time || '',
        rec.title || '',
        rec.detail || rec.message || '',
        rec.resultValue || '',
      ]);
    });
    if (notesList.length > 0) {
      notesList.forEach((n, idx) => {
        rows.push([`Note-${idx + 1}`, n.timestamp, 'Student Note', n.text, '']);
      });
    }
    const csv = rows.map((r) => r.map(escapeCsv).join(',')).join('\n');
    const slug = (resolvedTitle || 'experiment').toLowerCase().replace(/[^a-z0-9]/g, '-');
    triggerDownload(csv, `${slug}-notebook.csv`, 'text/csv;charset=utf-8;');
    useProgressStore.getState().recordNotebookActivity({ isExport: true });
  };

  const renderComparisonAnalysis = () => {
    if (!trialA || !trialB) {
      return (
        <div
          className="p-4 rounded-xl border text-center text-xs"
          style={{
            backgroundColor: 'var(--aurora-pill-bg)',
            borderColor: 'var(--aurora-border)',
            color: 'var(--aurora-text-muted)',
          }}
        >
          Capture or set both <strong style={{ color: 'var(--aurora-text)' }}>Trial A</strong> and{' '}
          <strong style={{ color: 'var(--aurora-text)' }}>Trial B</strong> to generate mathematical
          comparison analysis.
        </div>
      );
    }

    const analysis = activeSchema.analyze(trialA, trialB);

    return (
      <div className="space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-center text-xs">
          <div
            className="p-3 rounded-xl border"
            style={{
              backgroundColor: 'var(--aurora-pill-bg)',
              borderColor: 'var(--accent-physics)',
            }}
          >
            <span className="text-[10px] font-bold uppercase block" style={{ color: 'var(--accent-physics)' }}>
              Trial A
            </span>
            {analysis.trialALines.map((line, i) => (
              <p
                key={i}
                className={`mt-1 ${i === analysis.trialALines.length - 1 ? 'font-extrabold text-sm' : 'font-bold'}`}
                style={{ fontFamily: 'var(--font-mono)', color: 'var(--aurora-text)' }}
              >
                {line}
              </p>
            ))}
          </div>

          <div
            className="p-3 rounded-xl border"
            style={{
              backgroundColor: 'var(--aurora-pill-bg)',
              borderColor: 'var(--accent-chemistry)',
            }}
          >
            <span className="text-[10px] font-bold uppercase block" style={{ color: 'var(--accent-chemistry)' }}>
              Trial B
            </span>
            {analysis.trialBLines.map((line, i) => (
              <p
                key={i}
                className={`mt-1 ${i === analysis.trialBLines.length - 1 ? 'font-extrabold text-sm' : 'font-bold'}`}
                style={{ fontFamily: 'var(--font-mono)', color: 'var(--aurora-text)' }}
              >
                {line}
              </p>
            ))}
          </div>

          <div
            className="p-3 rounded-xl border"
            style={{
              backgroundColor: 'var(--aurora-pill-bg)',
              borderColor: 'var(--sem-success)',
            }}
          >
            <span className="text-[10px] font-bold uppercase block" style={{ color: 'var(--sem-success)' }}>
              Delta (Δ)
            </span>
            {analysis.deltaLines.map((line, i) => (
              <p
                key={i}
                className={`mt-1 ${i === analysis.deltaLines.length - 1 ? 'font-extrabold text-sm' : 'font-bold'}`}
                style={{ fontFamily: 'var(--font-mono)', color: 'var(--aurora-text)' }}
              >
                {line}
              </p>
            ))}
          </div>
        </div>

        <div
          className="p-3 rounded-xl border text-xs leading-relaxed"
          style={{
            backgroundColor: 'var(--aurora-bg)',
            borderColor: 'var(--aurora-border)',
            color: 'var(--aurora-text)',
          }}
        >
          <strong style={{ color: 'var(--accent-physics)' }}>{activeSchema.lawTitle}: </strong>
          {analysis.explanation}
        </div>
      </div>
    );
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-black/60 backdrop-blur-xs cursor-pointer"
        />

        <motion.div
          ref={dialogRef}
          role="dialog"
          aria-modal="true"
          aria-label={`Virtual Lab Notebook — ${resolvedTitle}`}
          tabIndex={-1}
          initial={{ opacity: 0, scale: 0.94, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.94, y: 10 }}
          transition={{ duration: 0.2, ease: 'easeOut' }}
          className="aurora-card relative w-full max-w-2xl max-h-[88vh] flex flex-col rounded-2xl z-10 overflow-hidden"
        >
          {/* Header */}
          <div
            className="flex items-center justify-between p-4 border-b gap-2 flex-wrap"
            style={{
              backgroundColor: 'var(--aurora-pill-bg)',
              borderColor: 'var(--aurora-border)',
            }}
          >
            <div className="flex items-center gap-2">
              <div
                className="w-8 h-8 rounded-xl flex items-center justify-center shadow-xs"
                style={{ backgroundColor: 'var(--accent-physics)', color: '#070B14' }}
              >
                <BookMarked className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-bold leading-tight" style={{ color: 'var(--aurora-text)' }}>
                  Virtual Lab Notebook
                </h3>
                <p className="text-[11px]" style={{ color: 'var(--aurora-text-muted)' }}>
                  {resolvedTitle}
                </p>
              </div>
            </div>

            <div
              className="flex items-center gap-1 p-0.5 rounded-lg border"
              style={{
                backgroundColor: 'var(--aurora-bg)',
                borderColor: 'var(--aurora-border)',
              }}
            >
              <button
                onClick={() => setActiveTab('notebook')}
                className="px-3 py-1 rounded-md text-xs font-bold transition-all cursor-pointer"
                style={{
                  backgroundColor: activeTab === 'notebook' ? 'var(--accent-physics)' : 'transparent',
                  color: activeTab === 'notebook' ? '#070B14' : 'var(--aurora-text-muted)',
                }}
              >
                Notebook ({records.length})
              </button>
              <button
                onClick={() => setActiveTab('compare')}
                className="px-3 py-1 rounded-md text-xs font-bold transition-all cursor-pointer flex items-center gap-1"
                style={{
                  backgroundColor: activeTab === 'compare' ? 'var(--accent-chemistry)' : 'transparent',
                  color: activeTab === 'compare' ? '#070B14' : 'var(--aurora-text-muted)',
                }}
              >
                <GitCompare className="w-3.5 h-3.5" />
                <span>Compare Trials</span>
              </button>
            </div>

            <button
              onClick={onClose}
              className="p-2 rounded-lg transition-colors cursor-pointer"
              style={{ color: 'var(--aurora-text-muted)' }}
              aria-label="Close notebook"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Body */}
          <div className="flex-1 p-5 overflow-y-auto space-y-4">
            {activeTab === 'notebook' ? (
              <>
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <div className="flex items-center gap-2 flex-wrap">
                    <button
                      onClick={handleExportTxt}
                      className="flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] rounded-xl text-xs font-bold transition-all shadow-xs cursor-pointer"
                      style={{ backgroundColor: 'var(--accent-physics)', color: '#070B14' }}
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>{copied ? 'Report Downloaded!' : 'Export .txt'}</span>
                    </button>

                    <button
                      onClick={handleExportCsv}
                      className="flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] rounded-xl border text-xs font-bold transition-all cursor-pointer"
                      style={{
                        backgroundColor: 'var(--aurora-pill-bg)',
                        borderColor: 'var(--aurora-border)',
                        color: 'var(--aurora-text)',
                      }}
                    >
                      <FileSpreadsheet className="w-3.5 h-3.5" />
                      <span>Export .csv</span>
                    </button>
                  </div>

                  {records.length > 0 && resolvedClear && (
                    <button
                      onClick={resolvedClear}
                      className="flex items-center gap-1 px-2.5 py-1.5 min-h-[36px] rounded-xl border text-xs font-medium transition-colors cursor-pointer"
                      style={{
                        backgroundColor: 'var(--aurora-pill-bg)',
                        borderColor: 'var(--aurora-border)',
                        color: 'var(--sem-danger)',
                      }}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Clear Records</span>
                    </button>
                  )}
                </div>

                {/* Add Student Note */}
                <div
                  className="p-3 rounded-xl border space-y-2"
                  style={{
                    backgroundColor: 'var(--aurora-pill-bg)',
                    borderColor: 'var(--aurora-border)',
                  }}
                >
                  <span className="text-xs font-bold flex items-center gap-1.5" style={{ color: 'var(--aurora-text)' }}>
                    <FileText className="w-3.5 h-3.5" style={{ color: 'var(--accent-chemistry)' }} />
                    <span>Record Student Hypothesis or Field Note (Saved Locally)</span>
                  </span>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="Write an observation or prediction..."
                      value={customNote}
                      onChange={(e) => setCustomNote(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && handleAddNote()}
                      className="flex-1 px-3 py-2 rounded-lg border text-xs focus:outline-none"
                      style={{
                        backgroundColor: 'var(--aurora-input-bg)',
                        borderColor: 'var(--aurora-border)',
                        color: 'var(--aurora-text)',
                      }}
                    />
                    <button
                      onClick={handleAddNote}
                      className="px-3 py-2 rounded-lg text-xs font-bold transition-colors cursor-pointer shrink-0"
                      style={{ backgroundColor: 'var(--accent-chemistry)', color: '#070B14' }}
                      aria-label="Add note"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {notesList.length > 0 && (
                  <div className="space-y-1.5">
                    <span
                      className="text-[11px] font-bold uppercase tracking-wider"
                      style={{ color: 'var(--aurora-text-muted)' }}
                    >
                      Student Notes ({notesList.length}):
                    </span>
                    {notesList.map((note) => (
                      <div
                        key={note.id}
                        className="p-2.5 rounded-lg border text-xs flex items-start justify-between gap-2"
                        style={{
                          backgroundColor: 'var(--aurora-pill-bg)',
                          borderColor: 'var(--accent-physics)',
                          color: 'var(--aurora-text)',
                        }}
                      >
                        <span className="font-medium">{note.text}</span>
                        <span
                          className="text-[10px] shrink-0"
                          style={{ fontFamily: 'var(--font-mono)', color: 'var(--accent-physics)' }}
                        >
                          {note.timestamp}
                        </span>
                      </div>
                    ))}
                  </div>
                )}

                <div className="space-y-2">
                  <span
                    className="text-[11px] font-bold uppercase tracking-wider block"
                    style={{ color: 'var(--aurora-text-muted)' }}
                  >
                    Automatic Experiment Telemetry ({records.length} records):
                  </span>

                  {records.length === 0 ? (
                    <div
                      className="p-8 text-center rounded-xl border border-dashed text-xs"
                      style={{
                        backgroundColor: 'var(--aurora-pill-bg)',
                        borderColor: 'var(--aurora-border)',
                        color: 'var(--aurora-text-muted)',
                      }}
                    >
                      No parameters changed yet. Adjust controls in the simulation to record telemetry!
                    </div>
                  ) : (
                    records.map((rec, idx) => (
                      <div
                        key={rec.id || idx}
                        className="p-3 rounded-xl border text-xs space-y-1"
                        style={{
                          backgroundColor: 'var(--aurora-pill-bg)',
                          borderColor: 'var(--aurora-border)',
                        }}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-bold" style={{ color: 'var(--aurora-text)' }}>
                            {rec.title}
                          </span>
                          <span
                            className="text-[10px] flex items-center gap-1 shrink-0"
                            style={{ fontFamily: 'var(--font-mono)', color: 'var(--aurora-text-muted)' }}
                          >
                            <Clock className="w-3 h-3" />
                            <span>{rec.time}</span>
                          </span>
                        </div>
                        <p className="leading-relaxed text-[11px]" style={{ color: 'var(--aurora-text-muted)' }}>
                          {rec.detail || rec.message}
                        </p>
                        {rec.resultValue && (
                          <div
                            className="pt-1 text-[11px] font-bold"
                            style={{ fontFamily: 'var(--font-mono)', color: 'var(--accent-chemistry)' }}
                          >
                            Result: {rec.resultValue}
                          </div>
                        )}
                      </div>
                    ))
                  )}
                </div>
              </>
            ) : (
              <div className="space-y-4">
                <div
                  className="p-3.5 rounded-xl border text-xs leading-relaxed"
                  style={{
                    backgroundColor: 'var(--aurora-pill-bg)',
                    borderColor: 'var(--aurora-border)',
                    color: 'var(--aurora-text)',
                  }}
                >
                  <strong style={{ color: 'var(--accent-chemistry)' }}>Scientific Comparator:</strong>{' '}
                  Capture two distinct experimental states to measure mathematical ratios, deltas, and
                  verify governing physical laws.
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div
                    className="p-3.5 rounded-xl border space-y-2"
                    style={{
                      backgroundColor: 'var(--aurora-pill-bg)',
                      borderColor: 'var(--aurora-border)',
                    }}
                  >
                    <span className="text-xs font-bold block" style={{ color: 'var(--aurora-text)' }}>
                      Baseline Trial A
                    </span>
                    <button
                      onClick={() => setTrialA(currentState)}
                      className="w-full py-2 px-3 rounded-lg text-xs font-bold transition-all cursor-pointer"
                      style={{ backgroundColor: 'var(--accent-physics)', color: '#070B14' }}
                    >
                      Set Trial A = Current State
                    </button>
                    {trialA ? (
                      <div
                        className="text-[11px] space-y-0.5 pt-1"
                        style={{ fontFamily: 'var(--font-mono)', color: 'var(--aurora-text-muted)' }}
                      >
                        {Object.entries(trialA).map(([k, v]) => (
                          <div key={k} className="truncate">
                            • {k}: <strong style={{ color: 'var(--aurora-text)' }}>{String(v)}</strong>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-[11px] italic" style={{ color: 'var(--aurora-text-muted)' }}>
                        No state captured for Trial A
                      </p>
                    )}
                  </div>

                  <div
                    className="p-3.5 rounded-xl border space-y-2"
                    style={{
                      backgroundColor: 'var(--aurora-pill-bg)',
                      borderColor: 'var(--aurora-border)',
                    }}
                  >
                    <span className="text-xs font-bold block" style={{ color: 'var(--aurora-text)' }}>
                      Comparison Trial B
                    </span>
                    <button
                      onClick={() => setTrialB(currentState)}
                      className="w-full py-2 px-3 rounded-lg text-xs font-bold transition-all cursor-pointer"
                      style={{ backgroundColor: 'var(--accent-chemistry)', color: '#070B14' }}
                    >
                      Set Trial B = Current State
                    </button>
                    {trialB ? (
                      <div
                        className="text-[11px] space-y-0.5 pt-1"
                        style={{ fontFamily: 'var(--font-mono)', color: 'var(--aurora-text-muted)' }}
                      >
                        {Object.entries(trialB).map(([k, v]) => (
                          <div key={k} className="truncate">
                            • {k}: <strong style={{ color: 'var(--aurora-text)' }}>{String(v)}</strong>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-[11px] italic" style={{ color: 'var(--aurora-text-muted)' }}>
                        No state captured for Trial B
                      </p>
                    )}
                  </div>
                </div>

                {renderComparisonAnalysis()}
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
