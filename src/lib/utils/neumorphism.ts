import { adjustBrightness } from "./color";

export interface NeuConfig {
  baseColor: string;
  size: number;
  radius: number;
  distance: number;
  intensity: number;
  blur: number;
  shape: 'flat' | 'concave' | 'convex' | 'pressed';
}

export function generateNeuShadows(color: string, distance: number, intensity: number, shape: string) {
  // Intensity ranges from 0 to 1
  // We darken/lighten by intensity * 15 (default)
  const darkPercent = -15 * intensity;
  const lightPercent = 15 * intensity;

  const darkShadow = adjustBrightness(color, darkPercent);
  const lightShadow = adjustBrightness(color, lightPercent);

  return { darkShadow, lightShadow };
}

export function getNeuStyles(config: NeuConfig) {
  const { darkShadow, lightShadow } = generateNeuShadows(config.baseColor, config.distance, config.intensity, config.shape);
  
  const isInside = config.shape === 'pressed' ? 'inset ' : '';
  const isInsideOpposite = config.shape === 'pressed' ? 'inset ' : '';

  const shadow1 = `${isInside}${config.distance}px ${config.distance}px ${config.blur}px ${darkShadow}`;
  const shadow2 = `${isInsideOpposite}-${config.distance}px -${config.distance}px ${config.blur}px ${lightShadow}`;

  let background = config.baseColor;
  if (config.shape === 'convex') {
    background = `linear-gradient(145deg, ${lightShadow}, ${darkShadow})`;
  } else if (config.shape === 'concave') {
    background = `linear-gradient(145deg, ${darkShadow}, ${lightShadow})`;
  }

  return {
    background,
    boxShadow: `${shadow1}, ${shadow2}`,
    borderRadius: `${config.radius}px`,
    darkShadow, // Added for UI consumption
    lightShadow  // Added for UI consumption
  };
}
