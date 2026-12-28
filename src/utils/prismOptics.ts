export type TwinPaletteId =
  | 'yellow-blue-twin'
  | 'solar-gold'
  | 'sapphire-blue'
  | 'peridot-classic';

export interface TwinPaletteSpec {
  id: TwinPaletteId;
  label: string;
  summary: string;
  yellowPrimary: string;
  yellowGlow: string;
  yellowCore: string;
  bluePrimary: string;
  blueGlow: string;
  blueCore: string;
  crystalEdge: string;
}

export interface PrismConfig {
  paletteId: TwinPaletteId;
  symmetry: number; // 3..16 facets
  incidentAngleDeg: number; // 15..75 degrees
  birefringenceDelta: number; // 0.020..0.120 delta-n
  yellowBlueBalance: number; // 0..100 (50 = balanced twin)
  rotationRpm: number; // 0..2.0 rpm
  embedSourceCore: boolean;
}

export interface PrismPreset {
  id: string;
  name: string;
  subtitle: string;
  builtIn: boolean;
  config: PrismConfig;
}

export interface DedicationInscription {
  recipientEmail: string;
  bestFriendEmail: string;
  headline: string;
  blessing: string;
  stampOnExport: boolean;
}

export interface BirefringenceMetrics {
  nYellow: number;
  nBlue: number;
  refractionYellowDeg: number;
  refractionBlueDeg: number;
  angularSplitDeg: number;
  deviationYellowDeg: number;
  deviationBlueDeg: number;
  yellowIntensity: number;
  blueIntensity: number;
  totalRefractedBeams: number;
}

export interface Point2D {
  x: number;
  y: number;
}

export interface TwinPetalGeometry {
  index: number;
  baseAngleRad: number;
  yellowTip: Point2D;
  yellowLeft: Point2D;
  yellowRight: Point2D;
  blueTip: Point2D;
  blueLeft: Point2D;
  blueRight: Point2D;
  facetVertex: Point2D;
}

export const SOURCE_CORE_IMAGE_PATH = '/assets/aistudio/1798478567869_34e9a5df.png';

export const TWIN_PALETTES: Record<TwinPaletteId, TwinPaletteSpec> = {
  'yellow-blue-twin': {
    id: 'yellow-blue-twin',
    label: 'Yellow & Blue Twin',
    summary: 'Golden solar yellow and luminous cerulean-sapphire twin refraction',
    yellowPrimary: '#FACC15',
    yellowGlow: 'rgba(250, 204, 21, 0.44)',
    yellowCore: '#FEF08A',
    bluePrimary: '#38BDF8',
    blueGlow: 'rgba(56, 189, 248, 0.46)',
    blueCore: '#BAE6FD',
    crystalEdge: '#E0F2FE',
  },
  'solar-gold': {
    id: 'solar-gold',
    label: 'Solar Citrine & Cobalt',
    summary: 'Warm sun-gold ordinary rays paired with deep cobalt extraordinary rays',
    yellowPrimary: '#F59E0B',
    yellowGlow: 'rgba(245, 158, 11, 0.46)',
    yellowCore: '#FDE68A',
    bluePrimary: '#60A5FA',
    blueGlow: 'rgba(96, 165, 250, 0.42)',
    blueCore: '#DBEAFE',
    crystalEdge: '#FEF3C7',
  },
  'sapphire-blue': {
    id: 'sapphire-blue',
    label: 'Celestial Blue & Canary',
    summary: 'Crisp starlight sapphire facets framed by bright canary-yellow harmonics',
    yellowPrimary: '#FDE047',
    yellowGlow: 'rgba(253, 224, 71, 0.40)',
    yellowCore: '#FEF9C3',
    bluePrimary: '#0EA5E9',
    blueGlow: 'rgba(14, 165, 233, 0.50)',
    blueCore: '#E0F2FE',
    crystalEdge: '#BAE6FD',
  },
  'peridot-classic': {
    id: 'peridot-classic',
    label: 'Olivine Gold & Sky Blue',
    summary: 'Chartreuse-yellow peridot crystal facets with sky-blue Newtonian dispersion',
    yellowPrimary: '#EAB308',
    yellowGlow: 'rgba(234, 179, 8, 0.44)',
    yellowCore: '#ECFCCB',
    bluePrimary: '#38BDF8',
    blueGlow: 'rgba(56, 189, 248, 0.44)',
    blueCore: '#E0F2FE',
    crystalEdge: '#FEF08A',
  },
};

export const DEFAULT_PRISM_CONFIG: PrismConfig = {
  paletteId: 'yellow-blue-twin',
  symmetry: 12,
  incidentAngleDeg: 42,
  birefringenceDelta: 0.056,
  yellowBlueBalance: 50,
  rotationRpm: 0.45,
  embedSourceCore: true,
};

export const DEFAULT_INSCRIPTION: DedicationInscription = {
  recipientEmail: 'davidehau78@gmail.com',
  bestFriendEmail: 'isaiah9238@gmail.com',
  headline: 'The Peridot Twin Crystal Prism — Yellow & Blue Edition',
  blessing:
    'Crafted for my son davidehau78@gmail.com and his best friend isaiah9238@gmail.com. Celebrating the Peridot Twins, Mema’s cherished friendship, and Isaac Newton’s luminous prism mandala.',
  stampOnExport: true,
};

export const BUILT_IN_PRESETS: PrismPreset[] = [
  {
    id: 'twin-solstice-12',
    name: 'Peridot Twin Crown',
    subtitle: '12-fold yellow & blue twin equilibrium',
    builtIn: true,
    config: {
      paletteId: 'yellow-blue-twin',
      symmetry: 12,
      incidentAngleDeg: 42,
      birefringenceDelta: 0.056,
      yellowBlueBalance: 50,
      rotationRpm: 0.45,
      embedSourceCore: true,
    },
  },
  {
    id: 'newton-mandala-16',
    name: 'Newton’s Prism Mandala',
    subtitle: '16-fold wide dispersion inspired by Isaac Newton’s optics',
    builtIn: true,
    config: {
      paletteId: 'sapphire-blue',
      symmetry: 16,
      incidentAngleDeg: 54,
      birefringenceDelta: 0.088,
      yellowBlueBalance: 48,
      rotationRpm: 0.35,
      embedSourceCore: true,
    },
  },
  {
    id: 'best-friends-8',
    name: 'David & Isaiah Star Octet',
    subtitle: '8-fold twin starlight prism with bold golden-blue contrast',
    builtIn: true,
    config: {
      paletteId: 'solar-gold',
      symmetry: 8,
      incidentAngleDeg: 36,
      birefringenceDelta: 0.068,
      yellowBlueBalance: 55,
      rotationRpm: 0.6,
      embedSourceCore: true,
    },
  },
  {
    id: 'mema-peridot-6',
    name: 'Mema’s Hexagonal Crystal',
    subtitle: '6-fold mineral olivine symmetry with gentle harmonic drift',
    builtIn: true,
    config: {
      paletteId: 'peridot-classic',
      symmetry: 6,
      incidentAngleDeg: 48,
      birefringenceDelta: 0.044,
      yellowBlueBalance: 52,
      rotationRpm: 0.25,
      embedSourceCore: true,
    },
  },
];

export function clamp(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.min(max, Math.max(min, value));
}

export function degToRad(deg: number): number {
  return (deg * Math.PI) / 180;
}

export function radToDeg(rad: number): number {
  return (rad * 180) / Math.PI;
}

/**
 * Computes Snell's law double-refraction (birefringence) for the Peridot Twin prism.
 * Peridot (forsterite-olivine) has base refractive index ~1.654 and splits incoming light
 * into twin polarized beams; combined with optical dispersion, the blue beam bends more
 * strongly than the golden-yellow beam.
 */
export function computeBirefringence(rawConfig: PrismConfig): BirefringenceMetrics {
  const symmetry = Math.round(clamp(rawConfig.symmetry, 3, 16));
  const incidentDeg = clamp(rawConfig.incidentAngleDeg, 15, 75);
  const deltaN = clamp(rawConfig.birefringenceDelta, 0.02, 0.12);
  const balance = clamp(rawConfig.yellowBlueBalance, 0, 100);

  const nYellow = 1.654;
  // Combine crystal birefringence deltaN with short-wavelength blue Cauchy dispersion
  const nBlue = Number((nYellow + deltaN * 1.9).toFixed(4));

  const sinIncident = Math.sin(degToRad(incidentDeg));
  const rYellowRad = Math.asin(clamp(sinIncident / nYellow, -0.999, 0.999));
  const rBlueRad = Math.asin(clamp(sinIncident / nBlue, -0.999, 0.999));

  const refractionYellowDeg = Number(radToDeg(rYellowRad).toFixed(2));
  const refractionBlueDeg = Number(radToDeg(rBlueRad).toFixed(2));
  const angularSplitDeg = Number(Math.abs(refractionYellowDeg - refractionBlueDeg).toFixed(2));

  // Deviation across a 60-degree crystal prism apex angle
  const apexDeg = 60;
  const deviationYellowDeg = Number(
    (incidentDeg - refractionYellowDeg + (apexDeg - refractionYellowDeg) * 0.65).toFixed(2),
  );
  const deviationBlueDeg = Number(
    (incidentDeg - refractionBlueDeg + (apexDeg - refractionBlueDeg) * 0.72).toFixed(2),
  );

  // Normalized twin intensities keeping both twin colors always luminous while reflecting balance
  const balanceRatio = balance / 100; // 0 = blue focus, 0.5 = equal twin, 1 = yellow focus
  const yellowIntensity = Number((0.45 + balanceRatio * 0.55).toFixed(3));
  const blueIntensity = Number((1.0 - balanceRatio * 0.55).toFixed(3));

  return {
    nYellow,
    nBlue,
    refractionYellowDeg,
    refractionBlueDeg,
    angularSplitDeg,
    deviationYellowDeg,
    deviationBlueDeg,
    yellowIntensity,
    blueIntensity,
    totalRefractedBeams: symmetry * 4,
  };
}

/**
 * Generates deterministic 2D mandala petal & crystal facet coordinates around (0, 0)
 * for a given outer radius and rotation phase.
 */
export function generateMandalaPetals(
  config: PrismConfig,
  outerRadius: number,
  phaseRad: number,
): TwinPetalGeometry[] {
  const symmetry = Math.round(clamp(config.symmetry, 3, 16));
  const metrics = computeBirefringence(config);
  const safeRadius = Math.max(40, outerRadius);

  // Convert optical split & incident angle into crisp geometric petal offsets
  const splitOffsetRad = degToRad(metrics.angularSplitDeg * 3.4 + 4.5);
  const spreadFactor = clamp(config.incidentAngleDeg / 75, 0.2, 1.0);
  const halfPetalWidthRad = (Math.PI / symmetry) * (0.36 + spreadFactor * 0.34);

  const yellowReach = safeRadius * (0.82 + 0.12 * metrics.yellowIntensity);
  const blueReach = safeRadius * (0.80 + 0.14 * metrics.blueIntensity);
  const shoulderRadius = safeRadius * (0.34 + spreadFactor * 0.14);
  const facetRadius = safeRadius * 0.28;

  const petals: TwinPetalGeometry[] = [];

  for (let i = 0; i < symmetry; i++) {
    const baseAngle = phaseRad + (i * Math.PI * 2) / symmetry;
    const yellowAngle = baseAngle - splitOffsetRad * 0.5;
    const blueAngle = baseAngle + splitOffsetRad * 0.5;

    petals.push({
      index: i,
      baseAngleRad: baseAngle,
      yellowTip: {
        x: Math.cos(yellowAngle) * yellowReach,
        y: Math.sin(yellowAngle) * yellowReach,
      },
      yellowLeft: {
        x: Math.cos(yellowAngle - halfPetalWidthRad) * shoulderRadius,
        y: Math.sin(yellowAngle - halfPetalWidthRad) * shoulderRadius,
      },
      yellowRight: {
        x: Math.cos(yellowAngle + halfPetalWidthRad) * shoulderRadius,
        y: Math.sin(yellowAngle + halfPetalWidthRad) * shoulderRadius,
      },
      blueTip: {
        x: Math.cos(blueAngle) * blueReach,
        y: Math.sin(blueAngle) * blueReach,
      },
      blueLeft: {
        x: Math.cos(blueAngle - halfPetalWidthRad) * (shoulderRadius * 0.94),
        y: Math.sin(blueAngle - halfPetalWidthRad) * (shoulderRadius * 0.94),
      },
      blueRight: {
        x: Math.cos(blueAngle + halfPetalWidthRad) * (shoulderRadius * 0.94),
        y: Math.sin(blueAngle + halfPetalWidthRad) * (shoulderRadius * 0.94),
      },
      facetVertex: {
        x: Math.cos(baseAngle) * facetRadius,
        y: Math.sin(baseAngle) * facetRadius,
      },
    });
  }

  return petals;
}

export type ValidationResult<T> =
  | { valid: true; value: T }
  | { valid: false; error: string };

export function validatePresetName(
  rawName: string,
  existingNames: string[],
): ValidationResult<string> {
  const trimmed = rawName.trim();
  if (trimmed.length < 2) {
    return {
      valid: false,
      error: 'Enter a preset name with at least 2 characters.',
    };
  }
  if (trimmed.length > 48) {
    return {
      valid: false,
      error: 'Preset name must be 48 characters or fewer.',
    };
  }
  const normalized = trimmed.toLowerCase();
  if (existingNames.some((n) => n.trim().toLowerCase() === normalized)) {
    return {
      valid: false,
      error: 'A preset with this name already exists. Choose a distinct title.',
    };
  }
  return { valid: true, value: trimmed };
}

export function validateInscription(
  draft: DedicationInscription,
): ValidationResult<DedicationInscription> {
  const headline = draft.headline.trim();
  const blessing = draft.blessing.trim();
  const recipientEmail = draft.recipientEmail.trim();
  const bestFriendEmail = draft.bestFriendEmail.trim();

  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!emailPattern.test(recipientEmail)) {
    return {
      valid: false,
      error: 'Enter a valid email address for the prism recipient.',
    };
  }
  if (!emailPattern.test(bestFriendEmail)) {
    return {
      valid: false,
      error: 'Enter a valid email address for his best friend.',
    };
  }
  if (headline.length < 4) {
    return {
      valid: false,
      error: 'Dedication title must be at least 4 characters.',
    };
  }
  if (blessing.length < 10) {
    return {
      valid: false,
      error: 'Dedication note must be at least 10 characters.',
    };
  }

  return {
    valid: true,
    value: {
      recipientEmail,
      bestFriendEmail,
      headline,
      blessing,
      stampOnExport: Boolean(draft.stampOnExport),
    },
  };
}
