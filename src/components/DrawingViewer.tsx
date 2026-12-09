import React, { useState, useEffect, useRef } from 'react';
import * as pdfjsLib from 'pdfjs-dist';
import {
  FileText,
  ZoomIn,
  ZoomOut,
  RotateCw,
  Ruler,
  Square,
  Hash,
  Crosshair,
  ChevronLeft,
  ChevronRight,
  Trash2,
  Check,
} from 'lucide-react';
import { ProjectDrawing } from '../types/takingOff';

pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
  'pdfjs-dist/build/pdf.worker.min.mjs',
  import.meta.url
).toString();

interface Point {
  x: number;
  y: number;
}

type MeasureTool = 'pan' | 'calibrate' | 'linear' | 'area' | 'count';

interface DrawingViewerProps {
  drawings: ProjectDrawing[];
  activeDrawingId?: string;
  onSelectDrawing?: (id: string) => void;
  onExtractDimension?: (dim: { length?: number; width?: number; height?: number; title: string }) => void;
}

export const DrawingViewer: React.FC<DrawingViewerProps> = ({
  drawings,
  activeDrawingId,
  onSelectDrawing,
  onExtractDimension,
}) => {
  const selectedDrawing = drawings.find((d) => d.id === activeDrawingId) || drawings[0];

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [pdfDoc, setPdfDoc] = useState<pdfjsLib.PDFDocumentProxy | null>(null);
  const [pageNumber, setPageNumber] = useState(1);
  const [numPages, setNumPages] = useState(1);
  const [zoomLevel, setZoomLevel] = useState(100);
  const [rotation, setRotation] = useState(0);
  const [canvasSize, setCanvasSize] = useState({ width: 800, height: 600 });
  const [loadError, setLoadError] = useState<string | null>(null);

  // Measurement & Calibration State
  const [tool, setTool] = useState<MeasureTool>('pan');
  const [points, setPoints] = useState<Point[]>([]);
  const [pixelsPerMeter, setPixelsPerMeter] = useState<number | null>(null);
  const [calibrationKnownM, setCalibrationKnownM] = useState('4.0');
  const [showCalibratePrompt, setShowCalibratePrompt] = useState(false);

  // Load PDF when drawing changes
  useEffect(() => {
    setPageNumber(1);
    setZoomLevel(100);
    setRotation(0);
    setPoints([]);
    setLoadError(null);

    if (!selectedDrawing?.fileUrl) {
      setPdfDoc(null);
      return;
    }

    let cancelled = false;
    const loadingTask = pdfjsLib.getDocument({ url: selectedDrawing.fileUrl });
    loadingTask.promise
      .then((doc) => {
        if (!cancelled) {
          setPdfDoc(doc);
          setNumPages(doc.numPages);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setLoadError('Unable to load PDF in canvas. Check CORS or file URL.');
        }
      });

    return () => {
      cancelled = true;
    };
  }, [selectedDrawing?.id, selectedDrawing?.fileUrl]);

  // Render current PDF page onto canvas
  useEffect(() => {
    if (!pdfDoc || !canvasRef.current) return;

    let cancelled = false;
    pdfDoc.getPage(pageNumber).then((page) => {
      if (cancelled || !canvasRef.current) return;
      const scale = zoomLevel / 100;
      const viewport = page.getViewport({ scale, rotation });
      const canvas = canvasRef.current;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      canvas.width = viewport.width;
      canvas.height = viewport.height;
      setCanvasSize({ width: viewport.width, height: viewport.height });

      page.render({ canvasContext: ctx, viewport, canvas }).promise.catch(() => {});
    });

    return () => {
      cancelled = true;
    };
  }, [pdfDoc, pageNumber, zoomLevel, rotation]);

  const handleOverlayClick = (e: React.MouseEvent<SVGSVGElement>) => {
    if (tool === 'pan') return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    if (tool === 'calibrate') {
      const next = [...points, { x, y }];
      if (next.length >= 2) {
        setPoints(next.slice(0, 2));
        setShowCalibratePrompt(true);
      } else {
        setPoints(next);
      }
      return;
    }

    setPoints((prev) => [...prev, { x, y }]);
  };

  const applyCalibration = () => {
    if (points.length < 2) return;
    const dx = points[1].x - points[0].x;
    const dy = points[1].y - points[0].y;
    const pxDist = Math.sqrt(dx * dx + dy * dy);
    const knownM = parseFloat(calibrationKnownM);
    if (pxDist > 0 && knownM > 0) {
      setPixelsPerMeter(pxDist / knownM);
    }
    setShowCalibratePrompt(false);
    setPoints([]);
    setTool('linear');
  };

  const computeLinearMeters = () => {
    if (!pixelsPerMeter || points.length < 2) return 0;
    let px = 0;
    for (let i = 0; i < points.length - 1; i++) {
      const dx = points[i + 1].x - points[i].x;
      const dy = points[i + 1].y - points[i].y;
      px += Math.sqrt(dx * dx + dy * dy);
    }
    return Number((px / pixelsPerMeter).toFixed(2));
  };

  const computeAreaM2 = () => {
    if (!pixelsPerMeter || points.length < 3) return 0;
    let sum = 0;
    for (let i = 0; i < points.length; i++) {
      const p1 = points[i];
      const p2 = points[(i + 1) % points.length];
      sum += p1.x * p2.y - p2.x * p1.y;
    }
    const pxArea = Math.abs(sum) / 2;
    return Number((pxArea / (pixelsPerMeter * pixelsPerMeter)).toFixed(2));
  };

  const handleSendToTakeOff = () => {
    if (!onExtractDimension) return;
    if (tool === 'linear') {
      const len = computeLinearMeters();
      if (len > 0) onExtractDimension({ length: len, title: `PDF Linear (${len}m)` });
    } else if (tool === 'area') {
      const area = computeAreaM2();
      if (area > 0) {
        const side = Number(Math.sqrt(area).toFixed(3));
        onExtractDimension({ length: side, width: side, title: `PDF Area (${area} m²)` });
      }
    } else if (tool === 'count') {
      if (points.length > 0) {
        onExtractDimension({ length: points.length, title: `PDF Count (${points.length} Nr)` });
      }
    }
    setPoints([]);
  };

  if (!selectedDrawing) {
    return (
      <div className="h-full flex flex-col items-center justify-center p-8 bg-slate-900 text-slate-400 rounded-3xl border border-slate-800 text-center space-y-4 font-sans">
        <FileText className="w-12 h-12 text-slate-600 animate-pulse" />
        <div>
          <h3 className="font-extrabold text-slate-200 text-sm">No PDF Drawings Uploaded Yet</h3>
          <p className="text-xs text-slate-500 max-w-xs mt-1">
            Upload architectural plans, structural slab layouts, or MEP blueprints to view side-by-side during quantity taking-off!
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col bg-slate-900 rounded-2xl border border-slate-800 overflow-hidden text-slate-200">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 bg-slate-950 border-b border-slate-800 text-xs">
        <div className="flex items-center gap-2">
          <select
            value={selectedDrawing.id}
            onChange={(e) => onSelectDrawing?.(e.target.value)}
            className="bg-slate-800 text-slate-200 border border-slate-700 rounded-lg px-2 py-1 text-xs"
          >
            {drawings.map((d) => (
              <option key={d.id} value={d.id}>
                {d.title}
              </option>
            ))}
          </select>

          <div className="flex items-center gap-1 bg-slate-800 rounded-lg px-1.5 py-0.5">
            <button
              type="button"
              onClick={() => setPageNumber((p) => Math.max(1, p - 1))}
              disabled={pageNumber <= 1}
              className="p-1 hover:text-white disabled:opacity-40"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>
            <span>
              {pageNumber}/{numPages}
            </span>
            <button
              type="button"
              onClick={() => setPageNumber((p) => Math.min(numPages, p + 1))}
              disabled={pageNumber >= numPages}
              className="p-1 hover:text-white disabled:opacity-40"
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Measurement Tools */}
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => {
              setTool('calibrate');
              setPoints([]);
              setShowCalibratePrompt(false);
            }}
            className={`inline-flex items-center gap-1 px-2 py-1 rounded-md ${
              tool === 'calibrate' ? 'bg-amber-600 text-white' : 'bg-slate-800 hover:bg-slate-700'
            }`}
            title="Calibrate 2-Point Scale"
          >
            <Crosshair className="w-3.5 h-3.5" />
            {pixelsPerMeter ? 'Recalibrate' : 'Calibrate'}
          </button>
          <button
            type="button"
            onClick={() => {
              setTool('linear');
              setPoints([]);
            }}
            disabled={!pixelsPerMeter}
            className={`inline-flex items-center gap-1 px-2 py-1 rounded-md disabled:opacity-40 ${
              tool === 'linear' ? 'bg-emerald-600 text-white' : 'bg-slate-800 hover:bg-slate-700'
            }`}
          >
            <Ruler className="w-3.5 h-3.5" /> LM
          </button>
          <button
            type="button"
            onClick={() => {
              setTool('area');
              setPoints([]);
            }}
            disabled={!pixelsPerMeter}
            className={`inline-flex items-center gap-1 px-2 py-1 rounded-md disabled:opacity-40 ${
              tool === 'area' ? 'bg-emerald-600 text-white' : 'bg-slate-800 hover:bg-slate-700'
            }`}
          >
            <Square className="w-3.5 h-3.5" /> m²
          </button>
          <button
            type="button"
            onClick={() => {
              setTool('count');
              setPoints([]);
            }}
            className={`inline-flex items-center gap-1 px-2 py-1 rounded-md ${
              tool === 'count' ? 'bg-emerald-600 text-white' : 'bg-slate-800 hover:bg-slate-700'
            }`}
          >
            <Hash className="w-3.5 h-3.5" /> Nr
          </button>
        </div>

        {/* Zoom & Rotate */}
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setZoomLevel((z) => Math.max(50, z - 25))}
            className="p-1 bg-slate-800 rounded hover:bg-slate-700"
          >
            <ZoomOut className="w-3.5 h-3.5" />
          </button>
          <span className="w-10 text-center">{zoomLevel}%</span>
          <button
            type="button"
            onClick={() => setZoomLevel((z) => Math.min(200, z + 25))}
            className="p-1 bg-slate-800 rounded hover:bg-slate-700"
          >
            <ZoomIn className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setRotation((r) => (r + 90) % 360)}
            className="p-1 bg-slate-800 rounded hover:bg-slate-700"
          >
            <RotateCw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Calibration / Live Readout Bar */}
      {(showCalibratePrompt || points.length > 0) && (
        <div className="flex items-center justify-between px-3 py-1.5 bg-slate-800 border-b border-slate-700 text-xs">
          {showCalibratePrompt ? (
            <div className="flex items-center gap-2">
              <span className="text-amber-400 font-medium">Known length between 2 points (m):</span>
              <input
                type="number"
                step="0.01"
                value={calibrationKnownM}
                onChange={(e) => setCalibrationKnownM(e.target.value)}
                className="w-20 px-2 py-0.5 rounded bg-slate-900 border border-slate-600 text-white"
              />
              <button
                type="button"
                onClick={applyCalibration}
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-amber-600 text-white"
              >
                <Check className="w-3 h-3" /> Set Scale
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-3">
              {tool === 'linear' && (
                <span>
                  Measured: <strong className="text-emerald-400">{computeLinearMeters()} LM</strong>
                </span>
              )}
              {tool === 'area' && (
                <span>
                  Measured: <strong className="text-emerald-400">{computeAreaM2()} m²</strong>
                </span>
              )}
              {tool === 'count' && (
                <span>
                  Counted: <strong className="text-emerald-400">{points.length} Nr</strong>
                </span>
              )}
              {tool !== 'calibrate' && (
                <button
                  type="button"
                  onClick={handleSendToTakeOff}
                  className="px-2 py-0.5 rounded bg-emerald-600 hover:bg-emerald-700 text-white font-medium"
                >
                  Send to Taking Off
                </button>
              )}
            </div>
          )}
          <button
            type="button"
            onClick={() => {
              setPoints([]);
              setShowCalibratePrompt(false);
            }}
            className="text-slate-400 hover:text-white inline-flex items-center gap-1"
          >
            <Trash2 className="w-3 h-3" /> Clear
          </button>
        </div>
      )}

      {/* PDF Canvas + SVG Overlay */}
      <div className="flex-1 overflow-auto p-4 flex items-start justify-center bg-slate-950/60">
        {loadError ? (
          <div className="text-amber-400 text-xs p-4">{loadError}</div>
        ) : (
          <div className="relative inline-block shadow-2xl">
            <canvas ref={canvasRef} className="block bg-white" />
            <svg
              width={canvasSize.width}
              height={canvasSize.height}
              onClick={handleOverlayClick}
              className={`absolute inset-0 ${tool === 'pan' ? 'pointer-events-none' : 'cursor-crosshair'}`}
            >
              {tool === 'area' && points.length >= 3 && (
                <polygon
                  points={points.map((p) => `${p.x},${p.y}`).join(' ')}
                  fill="rgba(16, 185, 129, 0.2)"
                  stroke="#10b981"
                  strokeWidth={2}
                />
              )}
              {(tool === 'linear' || tool === 'calibrate') && points.length >= 2 && (
                <polyline
                  points={points.map((p) => `${p.x},${p.y}`).join(' ')}
                  fill="none"
                  stroke={tool === 'calibrate' ? '#f59e0b' : '#10b981'}
                  strokeWidth={2.5}
                />
              )}
              {points.map((p, idx) => (
                <g key={idx}>
                  <circle
                    cx={p.x}
                    cy={p.y}
                    r={tool === 'count' ? 9 : 4}
                    fill={tool === 'calibrate' ? '#f59e0b' : '#10b981'}
                    stroke="#ffffff"
                    strokeWidth={1.5}
                  />
                  {tool === 'count' && (
                    <text x={p.x} y={p.y + 3.5} textAnchor="middle" fontSize="10" fill="#fff" fontWeight="bold">
                      {idx + 1}
                    </text>
                  )}
                </g>
              ))}
            </svg>
          </div>
        )}
      </div>
    </div>
  );
};
