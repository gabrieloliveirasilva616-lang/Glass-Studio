export interface GlassConfig {
  blur: number;
  transparency: number;
  borderOpacity: number;
  borderRadius: number;
  tintColor: string;
  tintOpacity: number;
}

export function getGlassStyles(config: GlassConfig) {
  const bgRgba = hexToRgba(config.tintColor, config.tintOpacity);
  const borderRgba = `rgba(255, 255, 255, ${config.borderOpacity})`;
  
  return {
    backgroundColor: bgRgba,
    backdropFilter: `blur(${config.blur}px)`,
    WebkitBackdropFilter: `blur(${config.blur}px)`,
    border: `1px solid ${borderRgba}`,
    borderRadius: `${config.borderRadius}px`,
    boxShadow: `0 8px 32px 0 rgba(0, 0, 0, 0.37)`,
  };
}

function hexToRgba(hex: string, opacity: number) {
  let r = 0, g = 0, b = 0;
  // 3 digits
  if (hex.length === 4) {
    r = parseInt(hex[1] + hex[1], 16);
    g = parseInt(hex[2] + hex[2], 16);
    b = parseInt(hex[3] + hex[3], 16);
  }
  // 6 digits
  else if (hex.length === 7) {
    r = parseInt(hex.substring(1, 3), 16);
    g = parseInt(hex.substring(3, 5), 16);
    b = parseInt(hex.substring(5, 7), 16);
  }
  return `rgba(${r}, ${g}, ${b}, ${opacity})`;
}
