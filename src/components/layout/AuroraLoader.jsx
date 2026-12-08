export default function AuroraLoader({ label = 'Preparing laboratory workbench…', minHeight = 'min-h-[320px]' }) {
  return (
    <div className={`aurora-card rounded-2xl p-10 flex flex-col items-center justify-center gap-3 ${minHeight}`}>
      <svg
        viewBox="0 0 64 64"
        className="w-12 h-12"
        aria-hidden="true"
      >
        <circle
          cx="32"
          cy="32"
          r="24"
          fill="none"
          stroke="var(--aurora-border)"
          strokeWidth="2.5"
        />
        <ellipse
          cx="32"
          cy="32"
          rx="22"
          ry="9"
          fill="none"
          stroke="var(--accent-chemistry)"
          strokeWidth="2"
          transform="rotate(-28 32 32)"
        />
        <ellipse
          cx="32"
          cy="32"
          rx="22"
          ry="9"
          fill="none"
          stroke="var(--accent-physics)"
          strokeWidth="2"
          transform="rotate(28 32 32)"
        />
        <circle cx="32" cy="32" r="4.5" fill="var(--accent-biology)" />
      </svg>
      <p className="text-xs font-semibold tracking-wide" style={{ color: 'var(--aurora-text-muted)' }}>
        {label}
      </p>
    </div>
  );
}
