'use client';

import { useState } from 'react';
import { ColorBlob } from '../types';

interface ColorListProps {
  colorBlobs: ColorBlob[];
  onUpdateColorGroup: (oldColor: string, newColor: string) => void;
  onRemoveGroup: (color: string) => void;
  onRemoveBlob: (index: number) => void;
}

export function ColorList({
  colorBlobs,
  onUpdateColorGroup,
  onRemoveGroup,
  onRemoveBlob,
}: ColorListProps) {
  const [expandedColor, setExpandedColor] = useState<string | null>(null);

  // Group blobs by color with their original indices
  const colorGroups = colorBlobs.reduce((acc, blob, index) => {
    if (!acc[blob.color]) {
      acc[blob.color] = [];
    }
    acc[blob.color].push({ blob, index });
    return acc;
  }, {} as Record<string, { blob: ColorBlob; index: number }[]>);

  const uniqueColors = Object.keys(colorGroups);

  return (
    <div className="bg-white p-4 rounded-lg shadow-sm">
      <h3 className="text-sm font-medium text-gray-700 mb-3">
        Colors <span className="text-gray-400 font-normal">({uniqueColors.length})</span>
      </h3>

      <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
        {uniqueColors.map((color) => {
          const isExpanded = expandedColor === color;
          const blobs = colorGroups[color];
          
          return (
            <div key={color} className="rounded-lg border border-gray-100 overflow-hidden">
              {/* Color header */}
              <div
                className="flex items-center gap-3 p-2 bg-gray-50 hover:bg-gray-100 transition-colors group cursor-pointer"
                onClick={() => setExpandedColor(isExpanded ? null : color)}
              >
                <div
                  className="w-8 h-8 rounded-lg shadow-sm border border-white flex-shrink-0"
                  style={{ backgroundColor: color }}
                />
                <div className="flex-1 min-w-0">
                  <span className="text-xs font-mono text-gray-600 block truncate">
                    {color}
                  </span>
                  <span className="text-xs text-gray-400">
                    {blobs.length} point{blobs.length !== 1 ? 's' : ''}
                  </span>
                </div>
                <div className="flex items-center gap-1">
                  <input
                    type="color"
                    value={color}
                    onChange={(e) => {
                      e.stopPropagation();
                      onUpdateColorGroup(color, e.target.value);
                    }}
                    onClick={(e) => e.stopPropagation()}
                    className="w-6 h-6 rounded cursor-pointer border-0 opacity-0 group-hover:opacity-100 transition-opacity"
                    title="Change color"
                  />
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onRemoveGroup(color);
                    }}
                    className="opacity-0 group-hover:opacity-100 text-gray-400 hover:text-red-500 p-1 rounded transition-all"
                    title="Remove all"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  </button>
                  <svg
                    className={`w-4 h-4 text-gray-400 transition-transform ${isExpanded ? 'rotate-180' : ''}`}
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </div>
              </div>

              {/* Expanded blob list */}
              {isExpanded && (
                <div className="bg-white border-t border-gray-100">
                  {blobs.map(({ blob, index }, i) => (
                    <div
                      key={index}
                      className="flex items-center gap-2 px-3 py-2 hover:bg-gray-50 group/item border-b border-gray-50 last:border-b-0"
                    >
                      <div
                        className="w-3 h-3 rounded-full flex-shrink-0"
                        style={{ backgroundColor: color }}
                      />
                      <span className="text-xs text-gray-500 flex-1">
                        Point {i + 1}
                      </span>
                      <span className="text-xs text-gray-400 font-mono">
                        {Math.round(blob.x)}, {Math.round(blob.y)}
                      </span>
                      <button
                        onClick={() => onRemoveBlob(index)}
                        className="opacity-0 group-hover/item:opacity-100 text-gray-400 hover:text-red-500 p-0.5 rounded transition-all"
                        title="Remove point"
                      >
                        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}

        {uniqueColors.length === 0 && (
          <div className="text-center py-6">
            <p className="text-gray-400 text-xs">
              No colors yet.<br />
              Add a color to start!
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
