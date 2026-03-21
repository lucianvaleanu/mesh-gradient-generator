'use client';

import { useState, useRef } from 'react';
import { AddColorPanel, ColorList, SettingsPanel, GradientCanvas } from './components';
import {
  useCanvasDrawing,
  useBlobManagement,
  useCanvasDrag,
  drawBlobsWithoutHandles,
  redrawHandles,
} from './hooks';
import { FilterSettings, DEFAULT_FILTERS, getFilterString } from './types';

export default function Home() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [showHandles, setShowHandles] = useState(true);
  const [backgroundColor, setBackgroundColor] = useState('#fefefe');
  const [filters, setFilters] = useState<FilterSettings>(DEFAULT_FILTERS);
  const [isPanelOpen, setIsPanelOpen] = useState(false);
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);
  const [exportWidth, setExportWidth] = useState(1920);
  const [exportHeight, setExportHeight] = useState(1080);
  const [exportDpr, setExportDpr] = useState(2);
  const [isExporting, setIsExporting] = useState(false);

  const togglePanel = (open: boolean) => {
    if (typeof document !== 'undefined') {
      const doc = document as unknown as {
        startViewTransition?: (callback: () => void) => void;
      };

      if (doc.startViewTransition) {
        doc.startViewTransition(() => setIsPanelOpen(open));
        return;
      }
    }

    setIsPanelOpen(open);
  };

  const {
    colorBlobs,
    currentColor,
    setCurrentColor,
    blobSize,
    setBlobSize,
    addColor,
    removeColor,
    removeColorGroup,
    updateColorGroup,
    updateBlobPosition,
    clearAll,
    randomizePositions,
  } = useBlobManagement(canvasRef);

  const { draggingIndex, handleMouseDown, handleMouseMove, handleMouseUp, handleContextMenu } =
    useCanvasDrag(canvasRef, colorBlobs, updateBlobPosition, removeColor);

  useCanvasDrawing(canvasRef, colorBlobs, showHandles, backgroundColor);

  const panelClass = isPanelOpen
    ? 'controls-panel fixed inset-4 z-50 m-auto w-[min(95vw,460px)] h-[min(90vh,760px)] bg-white p-5 flex flex-col gap-4 overflow-y-auto border border-gray-300 rounded-2xl shadow-xl'
    : 'controls-panel w-80 bg-gray-50 p-5 flex flex-col gap-4 overflow-y-auto border-r border-gray-200';

  const exportToDataURL = (
    width: number,
    height: number,
    dpr: number
  ): string | null => {
    const canvas = canvasRef.current;
    if (!canvas) return null;

    const sourceWidth = canvas.width;
    const sourceHeight = canvas.height;

    const workingCanvas = document.createElement('canvas');
    workingCanvas.width = Math.max(1, Math.round(width * dpr));
    workingCanvas.height = Math.max(1, Math.round(height * dpr));
    const workingCtx = workingCanvas.getContext('2d');
    if (!workingCtx) return null;

    // High-quality render from blob data to target resolution (unfiltered)
    drawBlobsWithoutHandles(
      workingCanvas,
      colorBlobs,
      backgroundColor,
      sourceWidth,
      sourceHeight
    );

    // Final output canvas with filters applied
    const finalCanvas = document.createElement('canvas');
    finalCanvas.width = workingCanvas.width;
    finalCanvas.height = workingCanvas.height;
    const finalCtx = finalCanvas.getContext('2d');
    if (!finalCtx) return null;

    finalCtx.filter = getFilterString(filters);
    finalCtx.drawImage(workingCanvas, 0, 0, finalCanvas.width, finalCanvas.height);

    if (filters.grain > 0) {
      const noiseCanvas = document.createElement('canvas');
      noiseCanvas.width = finalCanvas.width;
      noiseCanvas.height = finalCanvas.height;
      const noiseCtx = noiseCanvas.getContext('2d');
      if (noiseCtx) {
        const imageData = noiseCtx.createImageData(noiseCanvas.width, noiseCanvas.height);
        const data = imageData.data;
        for (let i = 0; i < data.length; i += 4) {
          const value = Math.random() * 255;
          data[i] = value;
          data[i + 1] = value;
          data[i + 2] = value;
          data[i + 3] = 255;
        }
        noiseCtx.putImageData(imageData, 0, 0);

        finalCtx.globalAlpha = filters.grain / 100;
        finalCtx.globalCompositeOperation = 'overlay';
        finalCtx.drawImage(noiseCanvas, 0, 0);
        finalCtx.globalCompositeOperation = 'source-over';
        finalCtx.globalAlpha = 1;
      }
    }

    return finalCanvas.toDataURL('image/png');
  };

  const handleConfirmExport = () => {
    setIsExporting(true);
    const dataURL = exportToDataURL(exportWidth, exportHeight, exportDpr);
    if (dataURL) {
      const link = document.createElement('a');
      link.download = `mesh-gradient-${exportWidth}x${exportHeight}@${exportDpr}x.png`;
      link.href = dataURL;
      link.click();
    }
    setIsExporting(false);
    setIsExportModalOpen(false);

    const canvas = canvasRef.current;
    if (canvas && showHandles) {
      redrawHandles(canvas, colorBlobs);
    }
  };


  return (
    <div className="flex h-screen bg-gray-100">
      {isPanelOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/30"
          onClick={() => togglePanel(false)}
          aria-hidden="true"
        />
      )}

      {/* Left side - Controls */}
      <div className={panelClass} style={{ viewTransitionName: 'controls-panel' }}>
        {isPanelOpen && (
          <button
            onClick={() => togglePanel(false)}
            className="self-end bg-gray-100 hover:bg-gray-200 text-gray-700 px-3 py-1 rounded-md text-xs font-medium transition-colors"
          >
            Close
          </button>
        )}

        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gray-800 flex items-center justify-center">
            <span className="text-white text-lg">M</span>
          </div>
          <div>
            <h1 className="text-2xl font-bold leading-tight">Mesh Gradient</h1>
            <p className="lead">Generator</p>
          </div>
        </div>

        <AddColorPanel
          currentColor={currentColor}
          setCurrentColor={setCurrentColor}
          blobSize={blobSize}
          setBlobSize={setBlobSize}
          onAddColor={addColor}
        />

        <ColorList
          colorBlobs={colorBlobs}
          onUpdateColorGroup={updateColorGroup}
          onRemoveGroup={removeColorGroup}
          onRemoveBlob={removeColor}
        />

        <SettingsPanel
          showHandles={showHandles}
          setShowHandles={setShowHandles}
          backgroundColor={backgroundColor}
          setBackgroundColor={setBackgroundColor}
          filters={filters}
          setFilters={setFilters}
          onExport={() => setIsExportModalOpen(true)}
          onClear={clearAll}
          canExport={colorBlobs.length > 0}
        />
      </div>

      {/* Right side - Canvas */}
      <div className="relative flex-1 flex flex-col items-center justify-center bg-gray-200 p-8 gap-4">
        {!isPanelOpen && (
          <button
            onClick={() => togglePanel(true)}
            className="absolute top-4 right-4 z-30 bg-blue-600 hover:bg-blue-700 text-white px-3 py-2 rounded-lg text-sm font-medium transition-transform transform hover:-translate-y-0.5"
          >
            Open Controls
          </button>
        )}
        <GradientCanvas
          ref={canvasRef}
          width={800}
          height={600}
          isDragging={draggingIndex !== null}
          filters={filters}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onContextMenu={handleContextMenu}
        />
        
        {colorBlobs.length > 0 && (
          <button
            onClick={randomizePositions}
            className="flex items-center gap-2 px-4 py-2 bg-white hover:bg-gray-50 text-gray-700 rounded-lg shadow-sm transition-colors border border-gray-200 text-sm font-medium"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            Randomize
          </button>
        )}

        {isExportModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div
              className="absolute inset-0 bg-black/40"
              onClick={() => setIsExportModalOpen(false)}
              aria-hidden="true"
            />
            <div className="relative w-full max-w-md rounded-2xl bg-white p-5 shadow-2xl ring-1 ring-black/10">
              <h2 className="text-lg font-semibold text-gray-900 mb-3">Export settings</h2>

              <div className="space-y-4">
                <label className="block text-sm font-medium text-gray-700">
                  Width (px)
                  <input
                    type="number"
                    value={exportWidth}
                    onChange={(e) => setExportWidth(Math.max(1, Number(e.target.value)))}
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                    min={1}
                  />
                </label>

                <label className="block text-sm font-medium text-gray-700">
                  Height (px)
                  <input
                    type="number"
                    value={exportHeight}
                    onChange={(e) => setExportHeight(Math.max(1, Number(e.target.value)))}
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                    min={1}
                  />
                </label>

                <label className="block text-sm font-medium text-gray-700">
                  Pixel density (DPR)
                  <select
                    value={exportDpr}
                    onChange={(e) => setExportDpr(Number(e.target.value))}
                    className="mt-1 block w-full rounded-md border-gray-300 bg-white text-gray-900 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                  >
                    <option value={1}>1x</option>
                    <option value={2}>2x</option>
                    <option value={3}>3x</option>
                  </select>
                </label>

                <p className="text-xs text-gray-500">High DPR increases file size and quality for large prints.</p>
              </div>

              <div className="mt-5 flex justify-end gap-2">
                <button
                  onClick={() => setIsExportModalOpen(false)}
                  className="rounded-lg border border-gray-300 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
                  disabled={isExporting}
                >
                  Cancel
                </button>
                <button
                  onClick={handleConfirmExport}
                  className="rounded-lg bg-blue-600 px-3 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
                  disabled={isExporting}
                >
                  {isExporting ? 'Exporting...' : 'Export PNG'}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
