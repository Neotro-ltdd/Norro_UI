import React, { useState, useEffect } from 'react';
import { 
  FileText, 
  ZoomIn, 
  ZoomOut, 
  RotateCw, 
  Maximize2, 
  Ruler, 
  Layers
} from 'lucide-react';
import { ProjectDrawing } from '../types/takingOff';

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
  onExtractDimension
}) => {
  const selectedDrawing = drawings.find(d => d.id === activeDrawingId) || drawings[0];
  const [zoomLevel, setZoomLevel] = useState<number>(100);
  const [rotation, setRotation] = useState<number>(0);

  // Reset zoom and rotation whenever active drawing changes
  useEffect(() => {
    setZoomLevel(100);
    setRotation(0);
  }, [activeDrawingId, selectedDrawing?.id]);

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

  const isPdf = selectedDrawing.fileType === 'pdf' || (selectedDrawing.fileName && selectedDrawing.fileName.toLowerCase().endsWith('.pdf'));

  // Resolve file URL: prefix relative paths with API base URL
  const getFullUrl = (url: string): string => {
    if (!url) return '';
    if (url.startsWith('http://') || url.startsWith('https://') || url.startsWith('blob:') || url.startsWith('data:')) return url;
    // Relative path — prepend the API base URL
    const baseUrl = import.meta.env.VITE_STORAGE_BASE_URL || 'https://localhost:7195';
    return url.startsWith('/') ? `${baseUrl}${url}` : `${baseUrl}/${url}`;
  };

  const resolvedUrl = getFullUrl(selectedDrawing.fileUrl);

  // Open parameters to hide left PDF thumbnail list navigation pane and fit page to full width
  const pdfUrlWithParams = resolvedUrl
    ? (resolvedUrl.includes('#') ? resolvedUrl : `${resolvedUrl}#toolbar=0&navpanes=0&scrollbar=1&view=FitH`)
    : '';

  return (
    <div key={selectedDrawing.id} className="h-full flex flex-col bg-slate-950 rounded-3xl border border-slate-800 shadow-2xl overflow-hidden select-none duration-200 font-sans">
      
      {/* Viewer Header / Toolbar */}
      <div className="p-3.5 bg-slate-900 border-b border-slate-800 flex items-center justify-between gap-2 flex-wrap">
        
        {/* Drawing Selector Dropdown */}
        <div className="flex items-center space-x-2">
          <div className="w-7 h-7 rounded-lg bg-brand-600/20 border border-brand-500/30 flex items-center justify-center text-brand-400">
            <Layers className="w-4 h-4" />
          </div>
          <select
            value={selectedDrawing.id}
            onChange={(e) => {
              const newId = e.target.value;
              if (onSelectDrawing) onSelectDrawing(newId);
            }}
            className="bg-slate-800 text-white font-bold text-xs px-2.5 py-1.5 rounded-xl border border-slate-700 focus:outline-none focus:ring-2 focus:ring-brand-500 max-w-[240px] truncate cursor-pointer"
          >
            {drawings.map(d => (
              <option key={d.id} value={d.id}>
                [{d.drawingNumber}] {d.title}
              </option>
            ))}
          </select>
          <span className="text-[10px] font-bold px-2 py-0.5 bg-slate-800 text-teal-400 rounded border border-slate-700">
            Scale {selectedDrawing.scale}
          </span>
        </div>

        {/* Zoom & Rotation Controls */}
        <div className="flex items-center space-x-1 bg-slate-950 p-1 rounded-xl border border-slate-800 text-slate-300">
          <button
            onClick={() => setZoomLevel(prev => Math.max(50, prev - 20))}
            className="p-1 hover:bg-slate-800 rounded-lg text-slate-300 transition-all"
            title="Zoom Out"
          >
            <ZoomOut className="w-3.5 h-3.5" />
          </button>

          <span className="text-[10px] font-mono font-bold w-10 text-center text-amber-400">
            {zoomLevel}%
          </span>

          <button
            onClick={() => setZoomLevel(prev => Math.min(250, prev + 20))}
            className="p-1 hover:bg-slate-800 rounded-lg text-slate-300 transition-all"
            title="Zoom In"
          >
            <ZoomIn className="w-3.5 h-3.5" />
          </button>

          <button
            onClick={() => setRotation(prev => (prev + 90) % 360)}
            className="p-1 hover:bg-slate-800 rounded-lg text-slate-300 transition-all border-l border-slate-800 pl-1.5"
            title="Rotate Clockwise 90°"
          >
            <RotateCw className="w-3.5 h-3.5" />
          </button>

          <button
            onClick={() => { setZoomLevel(100); setRotation(0); }}
            className="p-1 hover:bg-slate-800 rounded-lg text-slate-300 transition-all"
            title="Reset Zoom"
          >
            <Maximize2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Main Canvas Viewport */}
      <div className="flex-1 bg-slate-900/80 relative overflow-auto flex items-center justify-center p-2 min-h-[400px]">
        {/* Drawing Container */}
        <div 
          key={selectedDrawing.id}
          className="w-full h-full min-h-[650px] transition-all duration-200 shadow-2xl relative border border-slate-700 rounded-xl overflow-hidden bg-slate-950 flex flex-col"
          style={{
            transform: `scale(${zoomLevel / 100}) rotate(${rotation}deg)`,
            transformOrigin: 'center center'
          }}
        >
          {isPdf ? (
            <div className="w-full h-full flex-1 bg-slate-950 flex flex-col p-2 text-slate-300 space-y-2">
              <div className="w-full bg-slate-900 px-4 py-1.5 rounded-lg flex items-center justify-between border border-slate-800 shrink-0">
                <div className="text-left truncate">
                  <h4 className="font-extrabold text-xs text-white truncate">{selectedDrawing.fileName || selectedDrawing.title}</h4>
                  <p className="text-[10px] text-slate-400">PDF Drawing Sheet • Scale {selectedDrawing.scale}</p>
                </div>
                <span className="px-2 py-0.5 bg-emerald-500/20 text-emerald-400 font-mono text-[10px] rounded border border-emerald-500/30 shrink-0">
                  {selectedDrawing.drawingNumber}
                </span>
              </div>
              {pdfUrlWithParams ? (
                <iframe 
                  key={selectedDrawing.id + '-' + pdfUrlWithParams}
                  src={pdfUrlWithParams} 
                  className="w-full flex-1 h-[680px] border-none rounded-lg bg-white shadow-inner"
                  title={selectedDrawing.title}
                />
              ) : (
                <div className="w-full flex-1 h-[680px] flex flex-col items-center justify-center bg-slate-900 rounded-lg border border-slate-700 border-dashed space-y-3">
                  <FileText className="w-12 h-12 text-slate-600" />
                  <div className="text-center">
                    <p className="text-sm font-bold text-slate-300">PDF File Not Available</p>
                    <p className="text-[10px] text-slate-500 mt-1 max-w-xs">
                      The file for "{selectedDrawing.fileName || selectedDrawing.title}" could not be loaded. Re-upload the drawing via the Project Drawings manager.
                    </p>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="w-full h-full flex items-center justify-center p-2 bg-slate-950">
              {resolvedUrl ? (
                <img 
                  key={selectedDrawing.id + '-' + resolvedUrl}
                  src={resolvedUrl} 
                  alt={selectedDrawing.title}
                  className="max-w-full max-h-[750px] object-contain rounded-lg shadow-xl"
                  onError={(e) => {
                    (e.target as HTMLImageElement).style.display = 'none';
                  }}
                />
              ) : (
                <div className="flex flex-col items-center justify-center space-y-3">
                  <FileText className="w-12 h-12 text-slate-600" />
                  <p className="text-sm font-bold text-slate-300">Image File Not Available</p>
                </div>
              )}
            </div>
          )}

          {/* Blueprint Overlay Watermark Badge */}
          <div className="absolute bottom-3 right-3 bg-slate-950/90 backdrop-blur-md px-3 py-1.5 rounded-lg border border-slate-700/80 text-[10px] font-mono text-emerald-400 flex items-center space-x-1.5 shadow-lg pointer-events-none z-10">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
            <span className="font-bold">ACTIVE SHEET: [{selectedDrawing.drawingNumber}] {selectedDrawing.title}</span>
          </div>
        </div>
      </div>

      {/* Uploaded Project Drawings List Bar */}
      <div className="p-3 bg-slate-900 border-t border-slate-800 space-y-2">
        <div className="flex items-center justify-between text-[11px] font-bold text-slate-300">
          <span className="flex items-center space-x-1.5 text-teal-400">
            <FileText className="w-3.5 h-3.5" />
            <span>Uploaded Project Drawings ({drawings.length})</span>
          </span>
          <span className="text-[10px] text-slate-500 font-normal">Click any drawing card below to switch sheet on canvas</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-28 overflow-y-auto">
          {drawings.map(d => {
            const isActive = d.id === selectedDrawing.id;
            return (
              <button
                key={d.id}
                type="button"
                onClick={() => onSelectDrawing && onSelectDrawing(d.id)}
                className={`p-2 rounded-xl transition-all text-left flex items-center justify-between group border ${
                  isActive 
                    ? 'bg-brand-950/80 border-brand-500 ring-1 ring-brand-500/50 shadow-md' 
                    : 'bg-slate-800/80 hover:bg-slate-800 border-slate-700/80 hover:border-slate-600'
                }`}
              >
                <div className="flex items-center space-x-2.5 truncate pr-2">
                  <span className={`font-mono font-black text-[10px] px-2 py-0.5 rounded-lg shrink-0 ${
                    isActive ? 'bg-brand-500 text-white' : 'bg-slate-950 text-teal-400 border border-slate-700'
                  }`}>
                    {d.drawingNumber}
                  </span>
                  <div className="truncate">
                    <div className={`font-bold text-[11px] truncate ${isActive ? 'text-white' : 'text-slate-200 group-hover:text-white'}`}>
                      {d.title}
                    </div>
                    <div className="text-[10px] font-medium text-slate-400 truncate">
                      {d.category || 'Architectural'} • Scale {d.scale || '1:100'}
                    </div>
                  </div>
                </div>

                <span className={`px-2 py-0.5 font-bold text-[9px] rounded-md shrink-0 transition-all ${
                  isActive 
                    ? 'bg-emerald-500 text-white' 
                    : 'bg-slate-700 text-slate-300 group-hover:bg-brand-600 group-hover:text-white'
                }`}>
                  {isActive ? 'Active Sheet' : 'View Sheet'}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
