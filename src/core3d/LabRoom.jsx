import LabStage from './LabStage';
import { useQuality } from './hooks/useQuality';
import { useQualityStore } from './quality/qualityStore';

/**
 * Shared studio LabRoom built on LabStage: adds subtle architectural workbench rim
 * and matte lab mat without external textures or heavy geometry.
 */
export default function LabRoom({
  subject = 'physics',
  platformRadius = 4.4,
  platformY = -0.05,
  showPlatform = true,
  benchWidth = 0,
  benchDepth = 0,
  children,
}) {
  const { isLowPower, isHigh } = useQuality();
  const themePreference = useQualityStore((s) => s.themePreference);
  const resolvedSystemTheme = useQualityStore((s) => s.resolvedSystemTheme);
  const activeTheme = themePreference === 'system' ? resolvedSystemTheme : themePreference;
  const isDaylight = activeTheme === 'daylight';

  return (
    <LabStage
      subject={subject}
      platformRadius={platformRadius}
      platformY={platformY}
      showPlatform={showPlatform}
    >
      {/* Optional rectangular lab mat / bench top when an experiment wants a flat bench */}
      {benchWidth > 0 && benchDepth > 0 && (
        <group position={[0, platformY + 0.055, 0]}>
          <mesh receiveShadow={!isLowPower}>
            <boxGeometry args={[benchWidth, 0.06, benchDepth]} />
            <meshStandardMaterial
              color={isDaylight ? '#DCD4C6' : '#111A2E'}
              roughness={isHigh ? 0.62 : 0.85}
              metalness={isHigh ? 0.14 : 0.04}
            />
          </mesh>
        </group>
      )}
      {children}
    </LabStage>
  );
}
