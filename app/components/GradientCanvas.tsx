'use client';

import { forwardRef } from 'react';
import { FilterSettings, getFilterString } from '../types';

interface GradientCanvasProps {
  width: number;
  height: number;
  isDragging: boolean;
  filters: FilterSettings;
  onMouseDown: (e: React.MouseEvent<HTMLCanvasElement>) => void;
  onMouseMove: (e: React.MouseEvent<HTMLCanvasElement>) => void;
  onMouseUp: () => void;
  onContextMenu?: (e: React.MouseEvent<HTMLCanvasElement>) => void;
}

export const GradientCanvas = forwardRef<HTMLCanvasElement, GradientCanvasProps>(
  function GradientCanvas(
    { width, height, isDragging, filters, onMouseDown, onMouseMove, onMouseUp, onContextMenu },
    ref
  ) {
    const cssFilter = getFilterString(filters);

    return (
      <div className="relative rounded-lg overflow-hidden shadow-2xl">
        <canvas
          ref={ref}
          width={width}
          height={height}
          className="block"
          style={{
            cursor: isDragging ? 'grabbing' : 'grab',
            filter: cssFilter,
          }}
          onMouseDown={onMouseDown}
          onMouseMove={onMouseMove}
          onMouseUp={onMouseUp}
          onMouseLeave={onMouseUp}
          onContextMenu={onContextMenu}
        />
        {/* Noise/Grain overlay */}
        {filters.grain > 0 && (
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)'/%3E%3C/svg%3E")`,
              backgroundRepeat: 'repeat',
              backgroundSize: '128px 128px',
              mixBlendMode: 'overlay',
              opacity: filters.grain / 100,
            }}
          />
        )}
      </div>
    );
  }
);
