import { createExperimentConfig } from '../schema';

export const projectileConfig = createExperimentConfig({
  id: 'projectile-motion',
  subject: 'Physics',
  title: 'Projectile Motion',
  subtitle: 'Parabolic Motion & Range',
  categoryLabel: 'Virtual Science Lab • Mechanics Curriculum',
  aim: 'To discover how launch speed, launch angle, and starting height determine how high and how far a launched object travels.',
  requirements: {
    apparatus: [
      { name: 'Projectile Cannon', role: 'Launches the ball at your chosen angle (10°–80°) and speed (8–28 m/s).' },
      { name: 'Range Grid Floor', role: 'Marked floor in meters showing horizontal distance from the cannon.' },
      { name: 'Predicted Path Curve', role: 'Cyan dotted arc showing the curved path the ball will follow.' },
      { name: 'Target Bullseye', role: 'Green ring on the ground placed at your chosen target distance.' },
    ],
    variables: {
      change: ['Launch Speed (v₀)', 'Launch Angle (θ)', 'Platform Height (h₀)', 'Target Distance'],
      measure: ['Range (R)', 'Max Height', 'Flight Time', 'Target Hits'],
      keepSame: ['Keep Speed and Height steady when comparing angles'],
    },
    priorKnowledge: [
      'Gravity pulls falling objects downward at 9.8 m/s².',
      'A launched ball moves forward and up-and-down at the same time.',
    ],
  },
  procedure: [
    {
      id: 1,
      title: 'Launch at 45° on Flat Ground',
      doThis: 'Keep "Platform Height (h₀)" at 0 m, "Launch Speed (v₀)" at 18 m/s, "Launch Angle (θ)" at 45°, and click "Launch Projectile".',
      observe: 'Watch the ball follow the cyan arc and land near the green Target.',
      expect: 'At 45° and 18 m/s, the ball travels about 33.1 m.',
      controlHint: 'Launch Projectile',
    },
    {
      id: 2,
      title: 'Compare 30° and 60°',
      doThis: 'Set "Launch Angle (θ)" to 30° and click "Launch Projectile". Then set it to 60° and launch again.',
      observe: 'Compare Range (R), Max Height, and Flight Time for 30° vs 60° in "Notebook".',
      expect: 'Both 30° and 60° land at the exact same distance, though 60° goes higher and takes longer.',
      recordThis: 'Check both launches in Notebook.',
      controlHint: 'Launch Angle (θ)',
    },
    {
      id: 3,
      title: 'Increase Launch Speed',
      doThis: 'Set "Launch Angle (θ)" to 45° and slide "Launch Speed (v₀)" up to 24 m/s, then click "Launch Projectile".',
      observe: 'Notice how much farther the ball lands when speed increases.',
      expect: 'Increasing launch speed increases both Max Height and Range.',
      controlHint: 'Launch Speed (v₀)',
    },
    {
      id: 4,
      title: 'Raise the Platform Height',
      doThis: 'Drag "Platform Height (h₀)" up to 6 m and click "Launch Projectile".',
      observe: 'See how extra height extends Flight Time and horizontal Range.',
      expect: 'Launching from a higher platform lets the ball stay in the air longer and travel farther.',
      controlHint: 'Platform Height (h₀)',
    },
    {
      id: 5,
      title: 'Hit a Custom Target',
      doThis: 'Move "Target Distance" to 40 m, adjust "Launch Speed (v₀)" and "Launch Angle (θ)" until Predicted Range is ~40 m, and click "Launch Projectile".',
      observe: 'Watch Target Hits count up when the ball lands within 2 m of the target.',
      expect: 'You can predict where the ball will land before firing.',
      controlHint: 'Target Distance',
    },
  ],
  takeaway: 'What you just proved: On flat ground, 45° gives the longest range, and complementary angles like 30° and 60° land at the same distance.',
  laws: [
    {
      title: 'Maximum Range on Level Ground',
      badge: 'θ = 45°',
      statement: 'When starting and ending at the same height, 45° balances forward speed and hang time to reach farthest.',
    },
    {
      title: 'Complementary Angles',
      badge: 'θ₁ + θ₂ = 90°',
      statement: 'Pairs of angles adding to 90° (like 30° and 60°) give the same horizontal range at equal speed.',
    },
  ],
  reportBuilder: ({ measurementsCount = 0, hits = 0, attempts = 0 } = {}) => ({
    experimentTitle: 'Projectile Kinematics Mastery',
    principles: [
      'Horizontal and vertical motions act independently: gravity pulls down while horizontal speed stays steady.',
      'On flat ground (h₀ = 0), maximum horizontal range occurs at θ = 45°.',
      'Complementary angles (such as 30° and 60°) produce the exact same horizontal range.',
    ],
    formulas: ['R = (v₀² sin 2θ) / g', 'H = (v₀² sin²θ) / 2g', 'T = (2 v₀ sin θ) / g'],
    measurementsCount,
    score: { correct: Math.max(1, hits), total: Math.max(1, attempts) },
    realWorldApp: 'Long-jump athletes, water-jet fountains, and satellite launch trajectories use parabolic motion.',
  }),
});

export const refractionConfig = createExperimentConfig({
  id: 'refraction-of-light',
  subject: 'Physics',
  title: 'Refraction of Light',
  subtitle: "Snell's Law & Critical Angle",
  categoryLabel: 'Virtual Science Lab • Optics Curriculum',
  aim: 'To observe how light bends when crossing between air, water, and glass, and when it traps inside by total internal reflection.',
  requirements: {
    apparatus: [
      { name: 'Upper & Lower Optical Media', role: 'Two transparent materials (like Air and Water) meeting at a flat boundary.' },
      { name: '90° Normal Line', role: 'Vertical reference line perpendicular to the boundary between the two materials.' },
      { name: 'Incident, Reflected & Refracted Beams', role: 'Light rays showing incoming, bouncing, and bending paths.' },
    ],
    variables: {
      change: ['Medium 1:', 'Medium 2:', 'Angle of Incidence (θ₁)'],
      measure: ['Refracted Angle (θ₂)', 'Critical Angle (θ_c)'],
      keepSame: ['Keep Medium 1 and Medium 2 fixed while sweeping the angle'],
    },
    priorKnowledge: [
      'Light travels slower in water and glass than in air.',
      'Angles are measured from the vertical 90° Normal line.',
    ],
  },
  procedure: [
    {
      id: 1,
      title: 'Air to Water Refraction',
      doThis: 'Keep "Medium 1:" on Air / Vacuum, "Medium 2:" on Water, and set "Angle of Incidence (θ₁)" to 45°.',
      observe: 'Compare Incident Angle (θ₁) and Refracted Angle (θ₂) in the 3D scene and Wavefront View.',
      expect: 'Light slows down in water (θ₂ ≈ 32.0°) and bends closer to the Normal line.',
      controlHint: 'Angle of Incidence (θ₁)',
    },
    {
      id: 2,
      title: 'Test a Denser Material',
      doThis: 'Change "Medium 2:" to Crown Glass or Diamond while keeping θ₁ at 45°.',
      observe: 'Watch θ₂ shrink even further as the second material gets denser.',
      expect: 'Higher refractive index (n₂) slows light more and bends the ray closer to the Normal.',
      controlHint: 'Medium 2:',
    },
    {
      id: 3,
      title: 'Reverse: Water into Air',
      doThis: 'Set "Medium 1:" to Water and "Medium 2:" to Air / Vacuum, with "Angle of Incidence (θ₁)" at 30°.',
      observe: 'Notice which way the light bends and look at the Critical Angle (θ_c) readout.',
      expect: 'Light speeds up entering air and bends away from the Normal (θ₂ > θ₁).',
      controlHint: 'Medium 1:',
    },
    {
      id: 4,
      title: 'Trigger Total Internal Reflection',
      doThis: 'With Water → Air selected, slowly drag "Angle of Incidence (θ₁)" past 49° toward 60°.',
      observe: 'Watch the refracted ray disappear once θ₁ passes the Critical Angle (θ_c ≈ 48.6°).',
      expect: 'All light bounces back inside the water (Total Internal Reflection).',
      recordThis: 'Check the TIR log in Notebook.',
      controlHint: 'Angle of Incidence (θ₁)',
    },
    {
      id: 5,
      title: 'Answer Prediction & View Report',
      doThis: 'Complete the "Predict First" question and open "Report" to review Snell’s Law.',
      observe: 'Check how wave speed v = c / n explains why light bends.',
      expect: 'You can explain bending toward/away from the Normal and Total Internal Reflection.',
      controlHint: 'Report',
    },
  ],
  takeaway: 'What you just proved: Light bends toward the Normal when entering slower materials and reflects completely inside when exceeding the critical angle.',
  laws: [
    {
      title: "Snell's Law",
      badge: 'n₁ sin(θ₁) = n₂ sin(θ₂)',
      statement: 'The product of refractive index and sine of the angle stays equal across a boundary.',
    },
    {
      title: 'Total Internal Reflection',
      badge: 'θ₁ > θ_c',
      statement: 'When traveling from a denser to a rarer material past the critical angle, 100% of light reflects back inside.',
    },
  ],
  reportBuilder: ({ measurementsCount = 0 } = {}) => ({
    experimentTitle: "Refraction & Snell's Law Mastery",
    principles: [
      'Snell’s Law: n₁ sin(θ₁) = n₂ sin(θ₂).',
      'Light bends toward the normal when entering a denser medium (n₂ > n₁).',
      'Total Internal Reflection occurs when n₁ > n₂ and θ₁ exceeds the critical angle θ_c.',
    ],
    formulas: ['n₁ sin(θ₁) = n₂ sin(θ₂)', 'θ_c = arcsin(n₂ / n₁)'],
    measurementsCount,
    score: { correct: 1, total: 1 },
    realWorldApp: 'Optical fiber internet cables, camera lenses, eyeglasses, and diamond sparkle rely on refraction and total internal reflection.',
  }),
});
