import { Component, Suspense, useState } from 'react';
import { AlertTriangle, Copy, Check, RotateCcw } from 'lucide-react';
import { useQualityStore } from '../../../core3d/quality/qualityStore';

function ErrorFallbackBanner({ experimentId, error, onRetry, onCopyReport }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    const ok = await onCopyReport();
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div
      role="alert"
      className="aurora-card rounded-2xl p-4 border space-y-3 mb-4"
      style={{ borderColor: 'var(--sem-warning)' }}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <div
            className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
            style={{ backgroundColor: 'rgba(251, 191, 36, 0.16)', color: 'var(--sem-warning)' }}
          >
            <AlertTriangle className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-bold" style={{ color: 'var(--aurora-text)' }}>
              3D Renderer Interrupted — Switched to Safe 2D View
            </h3>
            <p className="text-xs mt-0.5" style={{ color: 'var(--aurora-text-muted)' }}>
              Module <code>{experimentId}</code> encountered an unexpected graphics error:{' '}
              {error?.message || 'Unknown rendering error'}.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[44px] rounded-xl border text-xs font-bold cursor-pointer"
            style={{
              backgroundColor: 'var(--aurora-pill-bg)',
              borderColor: 'var(--aurora-border)',
              color: 'var(--aurora-text)',
            }}
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'Issue Copied!' : 'Report Issue'}</span>
          </button>
          <button
            type="button"
            onClick={onRetry}
            className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[44px] rounded-xl text-xs font-bold text-slate-950 cursor-pointer"
            style={{ backgroundColor: 'var(--accent-physics)' }}
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Retry 3D</span>
          </button>
        </div>
      </div>
    </div>
  );
}

export default class ExperimentErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  handleRetry = () => {
    this.setState({ hasError: false, error: null });
  };

  handleCopyReport = async () => {
    const { experimentId } = this.props;
    const { error } = this.state;
    const qs = useQualityStore.getState();
    const report = [
      'Aurora Science Lab — Experiment Error Report',
      `Experiment ID: ${experimentId}`,
      `Graphics Tier: ${qs.getEffectiveTier()} (WebGL2: ${qs.webgl2 ? 'Yes' : 'No'})`,
      `Error: ${error?.name || 'Error'}: ${error?.message || 'Unknown'}`,
      `Stack:\n${error?.stack || 'Unavailable'}`,
    ].join('\n');

    try {
      await navigator.clipboard.writeText(report);
      return true;
    } catch {
      return false;
    }
  };

  render() {
    if (this.state.hasError) {
      const { experimentId, legacyFallback = null } = this.props;
      return (
        <div>
          <ErrorFallbackBanner
            experimentId={experimentId}
            error={this.state.error}
            onRetry={this.handleRetry}
            onCopyReport={this.handleCopyReport}
          />
          {legacyFallback ? (
            <div className="legacy-surface">
              <Suspense fallback={<div className="p-8 text-center text-xs">Loading 2D fallback…</div>}>
                {legacyFallback}
              </Suspense>
            </div>
          ) : (
            <div className="aurora-card rounded-2xl p-6 text-center text-xs" style={{ color: 'var(--aurora-text-muted)' }}>
              No standalone 2D legacy module exists for this new experiment. Try switching to{' '}
              <strong>Low-Power</strong> mode in Settings or clicking <strong>Retry 3D</strong> above.
            </div>
          )}
        </div>
      );
    }

    return this.props.children;
  }
}
