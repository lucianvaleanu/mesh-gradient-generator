import { useEffect, RefObject } from 'react';
import { ColorBlob } from '../types';

// Parse hex color to RGB values
function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return result
    ? {
        r: parseInt(result[1], 16),
        g: parseInt(result[2], 16),
        b: parseInt(result[3], 16),
      }
    : { r: 255, g: 107, b: 203 };
}

function drawBlob(
  ctx: CanvasRenderingContext2D,
  blob: ColorBlob,
  canvasWidth: number,
  canvasHeight: number,
  srcWidth: number = canvasWidth,
  srcHeight: number = canvasHeight
) {
  const { r, g, b } = hexToRgb(blob.color);

  const scaleX = canvasWidth / srcWidth;
  const scaleY = canvasHeight / srcHeight;

  const centerX = blob.x * scaleX;
  const centerY = blob.y * scaleY;
  const gradientRadius = blob.size * Math.max(scaleX, scaleY);

  // Create radial gradient centered on blob position
  const gradient = ctx.createRadialGradient(
    centerX,
    centerY,
    0,
    centerX,
    centerY,
    gradientRadius
  );

  // Soft gradient stops for smooth mesh blending
  gradient.addColorStop(0, `rgba(${r}, ${g}, ${b}, 0.85)`);
  gradient.addColorStop(0.2, `rgba(${r}, ${g}, ${b}, 0.6)`);
  gradient.addColorStop(0.4, `rgba(${r}, ${g}, ${b}, 0.35)`);
  gradient.addColorStop(0.7, `rgba(${r}, ${g}, ${b}, 0.1)`);
  gradient.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`);

  // Draw the gradient as a full rectangle covering the canvas
  // This ensures proper blending without clipping
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, canvasWidth, canvasHeight);
}

function drawHandle(ctx: CanvasRenderingContext2D, blob: ColorBlob) {
  // Draw handle circle
  ctx.beginPath();
  ctx.arc(blob.x, blob.y, 12, 0, Math.PI * 2);
  ctx.fillStyle = blob.color;
  ctx.fill();
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.strokeStyle = '#333333';
  ctx.lineWidth = 1;
  ctx.stroke();

  // Draw move icon
  ctx.beginPath();
  ctx.moveTo(blob.x - 5, blob.y);
  ctx.lineTo(blob.x + 5, blob.y);
  ctx.moveTo(blob.x, blob.y - 5);
  ctx.lineTo(blob.x, blob.y + 5);
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 2;
  ctx.stroke();
}

export function useCanvasDrawing(
  canvasRef: RefObject<HTMLCanvasElement | null>,
  colorBlobs: ColorBlob[],
  showHandles: boolean,
  backgroundColor: string = '#ffffff'
) {
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Clear canvas with background color
    ctx.fillStyle = backgroundColor;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    if (colorBlobs.length === 0) return;

    // Draw each color blob with canvas dimensions (no scaling)
    colorBlobs.forEach((blob) => drawBlob(ctx, blob, canvas.width, canvas.height));

    // Draw handles if enabled
    if (showHandles) {
      colorBlobs.forEach((blob) => drawHandle(ctx, blob));
    }
  }, [canvasRef, colorBlobs, showHandles, backgroundColor]);
}

export function drawBlobsWithoutHandles(
  canvas: HTMLCanvasElement,
  colorBlobs: ColorBlob[],
  backgroundColor: string = '#ffffff',
  srcWidth: number = canvas.width,
  srcHeight: number = canvas.height
) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  ctx.fillStyle = backgroundColor;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  colorBlobs.forEach((blob) =>
    drawBlob(ctx, blob, canvas.width, canvas.height, srcWidth, srcHeight)
  );
}

export function redrawHandles(
  canvas: HTMLCanvasElement,
  colorBlobs: ColorBlob[]
) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  colorBlobs.forEach((blob) => drawHandle(ctx, blob));
}
