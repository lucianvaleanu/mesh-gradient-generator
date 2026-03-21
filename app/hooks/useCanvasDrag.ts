import { useState, useCallback, RefObject } from 'react';
import { ColorBlob } from '../types';

export function useCanvasDrag(
  canvasRef: RefObject<HTMLCanvasElement | null>,
  colorBlobs: ColorBlob[],
  updateBlobPosition: (index: number, x: number, y: number) => void,
  removeBlob?: (index: number) => void
) {
  const [draggingIndex, setDraggingIndex] = useState<number | null>(null);

  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    const x = (e.clientX - rect.left) * scaleX;
    const y = (e.clientY - rect.top) * scaleY;

    // Check if clicking on any blob handle (check in reverse order for top-most)
    for (let i = colorBlobs.length - 1; i >= 0; i--) {
      const blob = colorBlobs[i];
      const distance = Math.sqrt((x - blob.x) ** 2 + (y - blob.y) ** 2);
      if (distance <= blob.size) {
        setDraggingIndex(i);
        break;
      }
    }
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (draggingIndex === null) return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    const x = (e.clientX - rect.left) * scaleX;
    const y = (e.clientY - rect.top) * scaleY;

    updateBlobPosition(draggingIndex, x, y);
  };

  const handleMouseUp = () => {
    setDraggingIndex(null);
  };

  const handleContextMenu = useCallback((e: React.MouseEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    if (!removeBlob) return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    const x = (e.clientX - rect.left) * scaleX;
    const y = (e.clientY - rect.top) * scaleY;

    // Find the top-most blob under the cursor
    for (let i = colorBlobs.length - 1; i >= 0; i--) {
      const blob = colorBlobs[i];
      const distance = Math.sqrt((x - blob.x) ** 2 + (y - blob.y) ** 2);
      if (distance <= blob.size) {
        removeBlob(i);
        break;
      }
    }
  }, [canvasRef, colorBlobs, removeBlob]);

  return {
    draggingIndex,
    handleMouseDown,
    handleMouseMove,
    handleMouseUp,
    handleContextMenu,
  };
}
