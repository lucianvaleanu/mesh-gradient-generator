'use client';

import { FilterSettings } from '../types';

interface SliderProps {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  unit?: string;
  onChange: (value: number) => void;
}

function Slider({ label, value, min, max, step = 1, unit = '', onChange }: SliderProps) {
  return (
    <div className="space-y-1">
      <div className="flex justify-between text-xs">
        <span className="text-gray-600">{label}</span>
        <span className="text-gray-500 font-mono">{value}{unit}</span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-blue-500"
      />
    </div>
  );
}

interface SettingsPanelProps {
  showHandles: boolean;
  setShowHandles: (show: boolean) => void;
  backgroundColor: string;
  setBackgroundColor: (color: string) => void;
  filters: FilterSettings;
  setFilters: (filters: FilterSettings) => void;
  onExport: () => void;
  onClear: () => void;
  canExport: boolean;
}

export function SettingsPanel({
  showHandles,
  setShowHandles,
  backgroundColor,
  setBackgroundColor,
  filters,
  setFilters,
  onExport,
  onClear,
  canExport,
}: SettingsPanelProps) {
  const updateFilter = (key: keyof FilterSettings, value: number) => {
    setFilters({ ...filters, [key]: value });
  };

  const resetFilters = () => {
    setFilters({
      grain: 15,
      hue: 0,
      brightness: 100,
      contrast: 100,
      saturation: 100,
      blur: 0,
    });
  };

  return (
    <div className="space-y-4">
      {/* Background */}
      <div className="bg-white p-4 rounded-lg shadow-sm">
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium text-gray-700">Background</span>
          <div className="flex items-center gap-2">
            <input
              type="color"
              value={backgroundColor}
              onChange={(e) => setBackgroundColor(e.target.value)}
              className="w-8 h-8 rounded cursor-pointer border border-gray-200"
            />
            <span className="text-xs text-gray-400 font-mono">{backgroundColor}</span>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white p-4 rounded-lg shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-medium text-gray-700">Filters</h3>
          <button
            onClick={resetFilters}
            className="text-xs text-blue-500 hover:text-blue-600"
          >
            Reset
          </button>
        </div>

        <div className="space-y-3">
          <Slider
            label="Grain"
            value={filters.grain}
            min={0}
            max={50}
            unit="%"
            onChange={(v) => updateFilter('grain', v)}
          />
          <Slider
            label="Hue Rotate"
            value={filters.hue}
            min={-180}
            max={180}
            unit="°"
            onChange={(v) => updateFilter('hue', v)}
          />
          <Slider
            label="Brightness"
            value={filters.brightness}
            min={50}
            max={150}
            unit="%"
            onChange={(v) => updateFilter('brightness', v)}
          />
          <Slider
            label="Contrast"
            value={filters.contrast}
            min={50}
            max={150}
            unit="%"
            onChange={(v) => updateFilter('contrast', v)}
          />
          <Slider
            label="Saturation"
            value={filters.saturation}
            min={0}
            max={200}
            unit="%"
            onChange={(v) => updateFilter('saturation', v)}
          />
          <Slider
            label="Blur"
            value={filters.blur}
            min={0}
            max={20}
            unit="px"
            onChange={(v) => updateFilter('blur', v)}
          />
        </div>
      </div>

      {/* Options */}
      <div className="bg-white p-4 rounded-lg shadow-sm">
        <label className="flex items-center justify-between cursor-pointer">
          <span className="text-sm text-gray-700">Show handles</span>
          <div className="relative">
            <input
              type="checkbox"
              checked={showHandles}
              onChange={(e) => setShowHandles(e.target.checked)}
              className="sr-only"
            />
            <div
              className={`w-10 h-6 rounded-full transition-colors ${
                showHandles ? 'bg-blue-500' : 'bg-gray-300'
              }`}
            >
              <div
                className={`absolute top-1 w-4 h-4 bg-white rounded-full shadow transition-transform ${
                  showHandles ? 'translate-x-5' : 'translate-x-1'
                }`}
              />
            </div>
          </div>
        </label>
      </div>

      {/* Actions */}
      <div className="space-y-2">
        <button
          onClick={onExport}
          disabled={!canExport}
          className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed text-white px-4 py-3 rounded-lg font-medium text-sm transition-colors"
        >
          Export as PNG
        </button>
        <button
          onClick={onClear}
          disabled={!canExport}
          className="w-full bg-gray-100 hover:bg-gray-200 disabled:bg-gray-50 disabled:text-gray-300 disabled:cursor-not-allowed text-gray-600 px-4 py-2 rounded-lg text-sm font-medium transition-colors"
        >
          Clear All
        </button>
      </div>
    </div>
  );
}
