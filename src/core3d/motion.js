// Motion tokens & choreography helpers (Section 10.1)

export const MOTION_DURATIONS = {
  instant: 0.12,   // 120ms
  quick: 0.24,     // 240ms
  base: 0.48,      // 480ms
  slow: 0.9,       // 900ms
  cinematic: 1.6,  // 1600ms
};

export const MOTION_EASINGS = {
  outExpo: [0.16, 1, 0.3, 1],
  inOutQuart: [0.76, 0, 0.24, 1],
};

export const MOTION_SPRINGS = {
  ui: { type: 'spring', stiffness: 260, damping: 26 },
};

export const MOTION_STAGGER = {
  default: 0.075, // 75ms (within 60-90ms band)
  tight: 0.06,
  wide: 0.09,
};

export const MAX_SIMULTANEOUS_ANIMATED = 12;

/**
 * Returns an accessible framer-motion transition respecting reducedMotion & Low-Power mode.
 */
export function getMotionTransition(durationKey = 'base', { reducedMotion = false, isLowPower = false, delay = 0 } = {}) {
  if (reducedMotion || isLowPower) {
    return {
      duration: MOTION_DURATIONS.instant,
      delay: 0,
      ease: 'linear',
    };
  }
  return {
    duration: MOTION_DURATIONS[durationKey] ?? MOTION_DURATIONS.base,
    delay,
    ease: MOTION_EASINGS.outExpo,
  };
}

/**
 * Returns camera damping smoothTime in seconds for maath/easing damp3.
 * Returns 0 in reducedMotion or Low-Power mode so camera cuts cleanly.
 */
export function getCameraSmoothTime({ reducedMotion = false, isLowPower = false, duration = 0.7 } = {}) {
  if (reducedMotion || isLowPower) return 0;
  return duration;
}
