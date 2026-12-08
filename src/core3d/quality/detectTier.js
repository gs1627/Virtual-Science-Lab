// Heuristic hardware & capability detection for initial quality tier

function getWebGLInfo() {
  if (typeof document === 'undefined') {
    return { webgl2: false, webgl: false, renderer: '' };
  }

  try {
    const canvas = document.createElement('canvas');
    const gl2 = canvas.getContext('webgl2', { failIfMajorPerformanceCaveat: false });
    const gl = gl2 || canvas.getContext('webgl') || canvas.getContext('experimental-webgl');

    if (!gl) {
      return { webgl2: false, webgl: false, renderer: '' };
    }

    let renderer = '';
    const debugInfo = gl.getExtension('WEBGL_debug_renderer_info');
    if (debugInfo) {
      renderer = String(gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL) || '');
    }

    // Lose context immediately so we don't leak a WebGL slot during detection
    const loseCtx = gl.getExtension('WEBGL_lose_context');
    if (loseCtx) loseCtx.loseContext();

    return { webgl2: Boolean(gl2), webgl: true, renderer };
  } catch {
    return { webgl2: false, webgl: false, renderer: '' };
  }
}

export function detectHardwareTier() {
  const reasons = [];
  const { webgl2, webgl, renderer } = getWebGLInfo();

  const nav = typeof navigator !== 'undefined' ? navigator : {};
  const memory = Number(nav.deviceMemory || 0);
  const cores = Number(nav.hardwareConcurrency || 0);
  const ua = String(nav.userAgent || '');
  const isMobile = /Android|iPhone|iPad|iPod|Mobile/i.test(ua);

  const conn = nav.connection || nav.mozConnection || nav.webkitConnection;
  const saveData = Boolean(conn?.saveData);
  const effectiveType = String(conn?.effectiveType || '');
  const isSlowNet = saveData || effectiveType === 'slow-2g' || effectiveType === '2g' || effectiveType === '3g';

  if (!webgl2) {
    reasons.push(webgl ? 'WebGL1 only' : 'No WebGL');
    return {
      tier: 'low',
      webgl2,
      webgl,
      renderer,
      deviceMemory: memory || null,
      hardwareConcurrency: cores || null,
      saveData,
      effectiveType: effectiveType || null,
      reasons,
    };
  }

  const rendererLower = renderer.toLowerCase();
  const isSoftwareOrLowGpu =
    /swiftshader|llvmpipe|software|microsoft basic render|intel.*hd graphics [2345]000|mali-4|adreno 3/i.test(
      rendererLower
    );

  if (isSlowNet) {
    reasons.push(saveData ? 'Data-saver enabled' : `Slow connection (${effectiveType})`);
  }
  if (isSoftwareOrLowGpu) {
    reasons.push(`Low-power GPU (${renderer})`);
  }
  if (memory > 0 && memory <= 2) {
    reasons.push(`Low memory (${memory} GB)`);
  }
  if (cores > 0 && cores <= 2) {
    reasons.push(`Few CPU cores (${cores})`);
  }

  const meta = {
    webgl2,
    webgl,
    renderer,
    deviceMemory: memory || null,
    hardwareConcurrency: cores || null,
    saveData,
    effectiveType: effectiveType || null,
  };

  if (isSlowNet || isSoftwareOrLowGpu || (memory > 0 && memory <= 2) || (cores > 0 && cores <= 2)) {
    return { tier: 'low', ...meta, reasons };
  }

  if (isMobile || (memory > 0 && memory <= 4) || (cores > 0 && cores <= 4)) {
    reasons.push('Mid-range device');
    return { tier: 'balanced', ...meta, reasons };
  }

  reasons.push('Desktop/High capability');
  return { tier: 'high', ...meta, reasons };
}
