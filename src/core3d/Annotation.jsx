import { Html } from '@react-three/drei';

/**
 * Lightweight 3D callout annotation badge + vertical leader pin.
 * Zero extra textures; uses Aurora tokens and High-Contrast friendly borders.
 */
export default function Annotation({
  position = [0, 0, 0],
  label,
  sublabel = '',
  color = '#5EEAD4',
  active = false,
  stemHeight = 0.32,
  onClick = null,
}) {
  return (
    <group position={position}>
      {stemHeight > 0 && (
        <mesh position={[0, stemHeight / 2, 0]}>
          <cylinderGeometry args={[0.008, 0.008, stemHeight, 6]} />
          <meshBasicMaterial color={color} transparent opacity={active ? 0.9 : 0.55} />
        </mesh>
      )}
      <Html position={[0, stemHeight + 0.08, 0]} center distanceFactor={8}>
        {onClick ? (
          <button
            type="button"
            onClick={onClick}
            className="px-2 py-0.5 rounded-md border text-[10px] font-bold whitespace-nowrap cursor-pointer transition-all shadow-sm"
            style={{
              backgroundColor: active ? color : 'rgba(7, 11, 20, 0.88)',
              borderColor: color,
              color: active ? '#070B14' : '#EAF0FA',
            }}
          >
            <span>{label}</span>
            {sublabel && <span className="ml-1 opacity-75 font-mono">{sublabel}</span>}
          </button>
        ) : (
          <div
            className="px-2 py-0.5 rounded-md border text-[10px] font-bold whitespace-nowrap pointer-events-none shadow-sm"
            style={{
              backgroundColor: active ? color : 'rgba(7, 11, 20, 0.88)',
              borderColor: color,
              color: active ? '#070B14' : '#EAF0FA',
            }}
          >
            <span>{label}</span>
            {sublabel && <span className="ml-1 opacity-75 font-mono">{sublabel}</span>}
          </div>
        )}
      </Html>
    </group>
  );
}
