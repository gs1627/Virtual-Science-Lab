import { Html } from '@react-three/drei';
import { useQualityStore } from './quality/qualityStore';

/**
 * Compact, low-profile 3D callout glass pill + optional thin leader line.
 * - Non-interactive labels use pointer-events: none so they never block orbiting or clicking.
 * - Defaults to showing only active/hovered or essential callouts unless "Labels" is toggled on.
 * - Uses screen-space CSS sizing (no distanceFactor) so labels never blow up or overlap on zoom.
 */
export default function Annotation({
  position = [0, 0, 0],
  label,
  sublabel = '',
  color = '#5EEAD4',
  active = false,
  essential = false,
  stemHeight = 0.24,
  onClick = null,
}) {
  const showAllLabels = useQualityStore((s) => s.showLabels);
  const themePreference = useQualityStore((s) => s.themePreference);
  const resolvedSystemTheme = useQualityStore((s) => s.resolvedSystemTheme);

  const isInteractive = typeof onClick === 'function';
  if (!showAllLabels && !active && !essential && !isInteractive) {
    return null;
  }

  const activeTheme = themePreference === 'system' ? resolvedSystemTheme : themePreference;
  const isDaylight = activeTheme === 'daylight';

  const pillBg = active
    ? color
    : isDaylight
      ? 'rgba(255, 255, 255, 0.82)'
      : 'rgba(8, 12, 24, 0.74)';

  const pillBorder = active
    ? color
    : isDaylight
      ? 'rgba(15, 23, 42, 0.14)'
      : 'rgba(255, 255, 255, 0.16)';

  const pillText = active
    ? '#070B14'
    : isDaylight
      ? '#0F172A'
      : '#EAF0FA';

  return (
    <group position={position}>
      {stemHeight > 0 && (
        <>
          <mesh position={[0, 0, 0]}>
            <sphereGeometry args={[0.015, 8, 8]} />
            <meshBasicMaterial color={color} transparent opacity={active ? 0.9 : 0.5} />
          </mesh>
          <mesh position={[0, stemHeight / 2, 0]}>
            <cylinderGeometry args={[0.004, 0.004, stemHeight, 6]} />
            <meshBasicMaterial color={color} transparent opacity={active ? 0.8 : 0.35} />
          </mesh>
        </>
      )}
      <Html
        position={[0, stemHeight + 0.05, 0]}
        center
        zIndexRange={[10, 0]}
        style={{ pointerEvents: isInteractive ? 'auto' : 'none' }}
      >
        {isInteractive ? (
          <button
            type="button"
            onClick={onClick}
            className="inline-flex items-center gap-1 px-2 py-[2px] rounded-full border text-[10px] leading-tight font-semibold whitespace-nowrap max-w-[180px] truncate cursor-pointer transition-all"
            style={{
              backgroundColor: pillBg,
              borderColor: pillBorder,
              color: pillText,
              backdropFilter: 'blur(8px)',
              WebkitBackdropFilter: 'blur(8px)',
              boxShadow: active
                ? `0 2px 10px -2px ${color}66`
                : '0 2px 8px rgba(0, 0, 0, 0.18)',
            }}
          >
            <span
              className="w-1.5 h-1.5 rounded-full shrink-0"
              style={{ backgroundColor: active ? '#070B14' : color }}
            />
            <span className="truncate">{label}</span>
            {sublabel && (
              <span className="opacity-75 font-mono text-[9px] shrink-0">{sublabel}</span>
            )}
          </button>
        ) : (
          <div
            className="inline-flex items-center gap-1 px-2 py-[2px] rounded-full border text-[10px] leading-tight font-medium whitespace-nowrap max-w-[180px] truncate pointer-events-none select-none"
            style={{
              backgroundColor: pillBg,
              borderColor: pillBorder,
              color: pillText,
              backdropFilter: 'blur(8px)',
              WebkitBackdropFilter: 'blur(8px)',
              boxShadow: '0 2px 8px rgba(0, 0, 0, 0.14)',
            }}
          >
            <span
              className="w-1.5 h-1.5 rounded-full shrink-0"
              style={{ backgroundColor: active ? '#070B14' : color }}
            />
            <span className="truncate">{label}</span>
            {sublabel && (
              <span className="opacity-75 font-mono text-[9px] shrink-0">{sublabel}</span>
            )}
          </div>
        )}
      </Html>
    </group>
  );
}
