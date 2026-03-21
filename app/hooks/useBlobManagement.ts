import { useState, RefObject } from 'react';
import { ColorBlob } from '../types';

export function useBlobManagement(canvasRef: RefObject<HTMLCanvasElement | null>) {
  const [colorBlobs, setColorBlobs] = useState<ColorBlob[]>([]);
  const [currentColor, setCurrentColor] = useState('#ff6bcb');
  const [blobSize, setBlobSize] = useState(150);

  const addColor = () => {
    const canvas = canvasRef.current;
    const canvasWidth = canvas ? canvas.width : 800;
    const canvasHeight = canvas ? canvas.height : 600;

    // Create multiple blobs of the same color to fill the canvas
    const newBlobs: ColorBlob[] = [];
    const blobCount = 3 + Math.floor(Math.random() * 3); // 3-5 blobs per color

    for (let i = 0; i < blobCount; i++) {
      // Distribute blobs across the canvas with some randomness
      const padding = blobSize * 0.5;
      const x = padding + Math.random() * (canvasWidth - padding * 2);
      const y = padding + Math.random() * (canvasHeight - padding * 2);

      // Vary the size slightly for each blob
      const sizeVariation = 0.6 + Math.random() * 0.8; // 60% to 140% of base size
      const size = blobSize * sizeVariation;

      // Generate random shape variants for this blob
      const shapeVariants = Array.from({ length: 12 }, () => Math.random());

      newBlobs.push({ color: currentColor, x, y, size, shapeVariants });
    }

    setColorBlobs([...colorBlobs, ...newBlobs]);
  };

  const removeColor = (index: number) => {
    setColorBlobs(colorBlobs.filter((_, i) => i !== index));
  };

  const removeColorGroup = (color: string) => {
    setColorBlobs(colorBlobs.filter((blob) => blob.color !== color));
  };

  const updateBlobColor = (index: number, newColor: string) => {
    const updated = [...colorBlobs];
    updated[index] = { ...updated[index], color: newColor };
    setColorBlobs(updated);
  };

  const updateColorGroup = (oldColor: string, newColor: string) => {
    setColorBlobs(
      colorBlobs.map((blob) =>
        blob.color === oldColor ? { ...blob, color: newColor } : blob
      )
    );
  };

  const updateBlobSize = (index: number, newSize: number) => {
    const updated = [...colorBlobs];
    updated[index] = { ...updated[index], size: newSize };
    setColorBlobs(updated);
  };

  const updateBlobPosition = (index: number, x: number, y: number) => {
    const updated = [...colorBlobs];
    updated[index] = { ...updated[index], x, y };
    setColorBlobs(updated);
  };

  const clearAll = () => {
    setColorBlobs([]);
  };

  const randomizePositions = () => {
    const canvas = canvasRef.current;
    const canvasWidth = canvas ? canvas.width : 800;
    const canvasHeight = canvas ? canvas.height : 600;

    setColorBlobs(
      colorBlobs.map((blob) => {
        const padding = blob.size * 0.3;
        const x = padding + Math.random() * (canvasWidth - padding * 2);
        const y = padding + Math.random() * (canvasHeight - padding * 2);
        const shapeVariants = Array.from({ length: 12 }, () => Math.random());
        return { ...blob, x, y, shapeVariants };
      })
    );
  };

  return {
    colorBlobs,
    currentColor,
    setCurrentColor,
    blobSize,
    setBlobSize,
    addColor,
    removeColor,
    removeColorGroup,
    updateBlobColor,
    updateColorGroup,
    updateBlobSize,
    updateBlobPosition,
    clearAll,
    randomizePositions,
  };
}
