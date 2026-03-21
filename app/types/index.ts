export interface ColorBlob {
  color: string;
  x: number;
  y: number;
  size: number;
  shapeVariants: number[]; // Random shape variation for each blob
}

export interface FilterSettings {
  grain: number;       // 0-100
  hue: number;         // -180 to 180
  brightness: number;  // 0-200 (100 = normal)
  contrast: number;    // 0-200 (100 = normal)
  saturation: number;  // 0-200 (100 = normal)
  blur: number;        // 0-20 pixels
}

export const DEFAULT_FILTERS: FilterSettings = {
  grain: 15,
  hue: 0,
  brightness: 100,
  contrast: 100,
  saturation: 100,
  blur: 0,
};

export function getFilterString(filters: FilterSettings): string {
  return `hue-rotate(${filters.hue}deg) brightness(${filters.brightness}%) contrast(${filters.contrast}%) saturate(${filters.saturation}%) blur(${filters.blur}px)`;
}
