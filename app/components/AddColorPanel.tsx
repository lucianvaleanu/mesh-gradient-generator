'use client';

const PRESET_COLORS = [
  '#ff6bcb', // Pink
  '#ffd93d', // Yellow
  '#6b9bff', // Blue
  '#4ade80', // Green
  '#a855f7', // Purple
  '#fb923c', // Orange
  '#f43f5e', // Rose
  '#22d3d1', // Cyan
];

interface AddColorPanelProps {
  currentColor: string;
  setCurrentColor: (color: string) => void;
  blobSize: number;
  setBlobSize: (size: number) => void;
  onAddColor: () => void;
}

export function AddColorPanel({
  currentColor,
  setCurrentColor,
  blobSize,
  setBlobSize,
  onAddColor,
}: AddColorPanelProps) {
  return (
    <div className="bg-white p-4 rounded-lg shadow-sm space-y-4">
      <h3 className="text-sm font-medium text-gray-700">Add Color</h3>

      {/* Preset colors */}
      <div className="flex flex-wrap gap-2">
        {PRESET_COLORS.map((color) => (
          <button
            key={color}
            onClick={() => setCurrentColor(color)}
            className="w-8 h-8 rounded-full transition-all hover:scale-110 ring-offset-2"
            style={{
              backgroundColor: color,
              boxShadow: currentColor === color 
                ? `0 0 0 2px white, 0 0 0 4px ${color}` 
                : '0 2px 4px rgba(0,0,0,0.1)',
            }}
            title={color}
          />
        ))}
      </div>

      {/* Custom color picker */}
      <div className="flex items-center gap-3">
        <label
          className="relative w-10 h-10 rounded-full cursor-pointer shrink-0 shadow-sm border-2 border-gray-200 hover:border-gray-300 transition-colors"
          style={{ backgroundColor: currentColor }}
        >
          <input
            type="color"
            value={currentColor}
            onChange={(e) => setCurrentColor(e.target.value)}
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
          />
        </label>
        <div className="flex-1 flex items-center bg-gray-50 border border-gray-200 rounded-lg focus-within:ring-2 focus-within:ring-blue-500 focus-within:border-transparent overflow-hidden">
          <span className="pl-3 text-sm text-gray-400 select-none">#</span>
          <input
            type="text"
            value={currentColor.replace('#', '')}
            onChange={(e) => {
              const val = e.target.value.replace(/[^0-9a-fA-F]/g, '').slice(0, 6);
              setCurrentColor(`#${val}`);
            }}
            className="flex-1 px-1 py-2 bg-transparent text-sm font-mono text-gray-700 focus:outline-none"
            maxLength={6}
            spellCheck={false}
          />
        </div>
      </div>

      {/* Size slider */}
      <div className="space-y-1">
        <div className="flex justify-between text-xs">
          <span className="text-gray-600">Blob Size</span>
          <span className="text-gray-500 font-mono">{blobSize}px</span>
        </div>
        <input
          type="range"
          min="80"
          max="400"
          value={blobSize}
          onChange={(e) => setBlobSize(Number(e.target.value))}
          className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-blue-500"
        />
      </div>

      <button
        onClick={onAddColor}
        className="w-full bg-blue-600 hover:bg-blue-700 text-white px-4 py-3 rounded-lg font-medium text-sm transition-colors flex items-center justify-center gap-2"
      >
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
        </svg>
        Add Color
      </button>
    </div>
  );
}
