export type Rgba = { r: number; g: number; b: number; a: number };

export function hexToNumber(color: string) {
  return Number.parseInt(color.replace("#", ""), 16);
}

export function hexToRgba(color: string, alpha = 1): Rgba {
  const clean = color.replace("#", "");

  return {
    r: Number.parseInt(clean.slice(0, 2), 16) / 255,
    g: Number.parseInt(clean.slice(2, 4), 16) / 255,
    b: Number.parseInt(clean.slice(4, 6), 16) / 255,
    a: alpha,
  };
}

export function toCanvasKitColor(CanvasKit: any, color: string, alpha = 1) {
  const rgba = hexToRgba(color, alpha);

  return CanvasKit.Color(
    Math.round(rgba.r * 255),
    Math.round(rgba.g * 255),
    Math.round(rgba.b * 255),
    rgba.a,
  );
}
