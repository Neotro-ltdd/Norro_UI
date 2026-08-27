import React, { useState, useEffect, useMemo } from 'react';
import { fetchItemCatalogApi } from '../api/itemCatalogApi';
import { uploadProjectDrawingApi } from '../api/projectsApi';
import { ItemCatalogEntry } from '../types/itemCatalog';
import { 
  FileText, 
  Calculator, 
  Layers, 
  Maximize2, 
  Minimize2, 
  Upload, 
  Plus, 
  Check, 
  Sparkles, 
  Info,
  ChevronRight,
  ArrowRightLeft,
  X,
  Loader2
} from 'lucide-react';
import { Project, TakingOffItem, ProjectDrawing, ElementType, MeasurementUnit, BOQSection, BOQ_SECTION_LIST, UNIT_NAMES } from '../types/takingOff';
import { DrawingViewer } from './DrawingViewer';

interface SplitScreenTakingOffProps {
  project: Project;
  items: TakingOffItem[];
  onSaveItem: (item: TakingOffItem) => void;
  onOpenUploadDrawings: () => void;
  onCloseSplitScreen: () => void;
  onUpdateProjectDrawings?: (projectId: string, drawings: ProjectDrawing[]) => void;
}

export const SplitScreenTakingOff: React.FC<SplitScreenTakingOffProps> = ({
  project,
  items,
  onSaveItem,
  onOpenUploadDrawings,
  onCloseSplitScreen,
  onUpdateProjectDrawings
}) => {
  const drawings = project.drawings || [];
  const [activeDrawingId, setActiveDrawingId] = useState<string>(drawings[0]?.id || '');
  const [splitRatio, setSplitRatio] = useState<'50-50' | '60-40' | '70-30' | '40-60'>('50-50');

  // Direct PDF File Upload States
  const [isUploading, setIsUploading] = useState(false);
  const [uploadNotification, setUploadNotification] = useState<string | null>(null);

  const handleDirectFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setIsUploading(true);
    setUploadNotification("Uploading PDF blueprint to server database...");

    try {
      const newUploadedDrawings: ProjectDrawing[] = [];

      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        const cleanName = file.name.replace(/\.[^/.]+$/, '');
        
        const isElec = cleanName.toLowerCase().includes('elec') || cleanName.toLowerCase().includes('mep');
        const isStruct = cleanName.toLowerCase().includes('struct') || cleanName.toLowerCase().includes('slab');
        const prefix = isElec ? 'ELE' : isStruct ? 'STR' : 'ARC';
        const drwNum = `${prefix}-${100 + drawings.length + i + 1}`;
        const category = isElec ? 'MEP Services' : isStruct ? 'Structural' : 'Architectural';

        // Direct API POST /api/projects/{id}/drawings/upload
        const serverDrawing = await uploadProjectDrawingApi(project.id, file, drwNum, cleanName, category);
        newUploadedDrawings.push(serverDrawing);
      }

      const updatedDrawings = [...newUploadedDrawings, ...drawings];
      
      if (newUploadedDrawings.length > 0) {
        setActiveDrawingId(newUploadedDrawings[0].id);
      }

      if (onUpdateProjectDrawings) {
        onUpdateProjectDrawings(project.id, updatedDrawings);
      }

      setUploadNotification(`Successfully uploaded ${files.length} drawing blueprint(s)!`);
    } catch (err: any) {
      console.error("Direct drawing upload failed:", err);
      const msg = err.response?.data?.message || err.message || "Failed to upload drawing. Please check backend API.";
      setUploadNotification(`Upload error: ${msg}`);
    } finally {
      setIsUploading(false);
      setTimeout(() => setUploadNotification(null), 4000);
    }
  };

  // Load catalog items from C# backend
  const [catalogItems, setCatalogItems] = useState<ItemCatalogEntry[]>([]);
  const [selectedCatalogItemId, setSelectedCatalogItemId] = useState<string>('');

  useEffect(() => {
    const loadCatalog = async () => {
      try {
        const dbItems = await fetchItemCatalogApi();
        setCatalogItems(dbItems);
      } catch (err) {
        console.error("Failed to fetch catalog items in SplitScreen:", err);
      }
    };
    loadCatalog();
  }, []);

  // Quick Form State for Right Side Taking Off
  const [formData, setFormData] = useState({
    boqSection: 'Bill 4: Superstructure' as BOQSection,
    element: 'Blockwork' as ElementType,
    classificationCode: 'F10/210',
    description: '225mm Thick Hollow Sandcrete Blockwork in 1:4 cement mortar with plasticizer laid in stretcher bond',
    location: 'Ground Floor External Walls Grid A-D',
    unit: 'm²' as MeasurementUnit,
    timesing: 1,
    length: 12.50,
    width: 0,
    height: 3.20,
    wastePercentage: 5
  });

  // Filter presets dynamically by selected BOQ Section
  const filteredCatalogItems = useMemo(() => {
    return catalogItems.filter(item => item.boqSection === formData.boqSection);
  }, [catalogItems, formData.boqSection]);

  const [savedSuccess, setSavedSuccess] = useState(false);

  const handleExtractedDimension = (dim: { length?: number; width?: number; height?: number; title: string }) => {
    setFormData(prev => ({
      ...prev,
      length: dim.length ?? prev.length,
      width: dim.width ?? prev.width,
      height: dim.height ?? prev.height,
      location: dim.title || prev.location
    }));
  };

  const handleSaveEntry = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.description) return;

    const newItem: TakingOffItem = {
      id: 'tak-split-' + Date.now(),
      projectId: project.id,
      boqSection: formData.boqSection,
      superstructureSubCategory: formData.boqSection === 'Bill 4: Superstructure' ? '3. Vertical Enclosures (Blockwork & Brickwork)' : undefined,
      itemReference: `TAK-${Math.floor(1000 + Math.random() * 9000)}`,
      element: formData.element,
      description: formData.description,
      location: formData.location,
      classificationCode: formData.classificationCode || 'TAK-101',
      unit: formData.unit,
      timesing: formData.timesing,
      length: formData.length,
      width: formData.width,
      height: formData.height,
      deductions: [],
      wastePercentage: formData.wastePercentage,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    onSaveItem(newItem);
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 2500);
  };

  return (
    <div className="fixed inset-0 top-16 bg-slate-950/90 backdrop-blur-md z-50 flex flex-col overflow-hidden font-sans">
      
      {/* Top Header Controls Bar */}
      <div className="h-14 px-6 bg-surface-dark border-b border-slate-800 flex items-center justify-between text-white shrink-0">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-brand-600 to-teal-400 flex items-center justify-center font-bold text-white shadow-md">
            <ArrowRightLeft className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <span className="font-extrabold text-sm text-white">Dual Split-Screen Workspace</span>
              <span className="text-[10px] font-bold px-2 py-0.5 bg-brand-500/15 text-brand-300 rounded border border-brand-500/30">
                {project.projectCode} • {project.name}
              </span>
            </div>
          </div>
        </div>

        {/* Toolbar Controls */}
        <div className="flex items-center space-x-3">
          {uploadNotification && (
            <div className="px-3 py-1 bg-brand-500/15 border border-brand-500/30 text-brand-300 text-xs font-bold rounded-xl flex items-center space-x-1.5 animate-pulse">
              <span>{uploadNotification}</span>
            </div>
          )}

          <label className="px-3 py-1.5 bg-brand-600 hover:bg-brand-500 text-white font-bold text-xs rounded-xl flex items-center space-x-1.5 transition-all cursor-pointer shadow-glow">
            {isUploading ? (
              <Loader2 className="w-3.5 h-3.5 text-white animate-spin" />
            ) : (
              <Upload className="w-3.5 h-3.5 text-white" />
            )}
            <span>{isUploading ? 'Uploading PDF...' : 'Upload PDF Drawings'}</span>
            <input
              type="file"
              accept=".pdf,.png,.jpg,.jpeg"
              multiple
              disabled={isUploading}
              onChange={handleDirectFileUpload}
              className="hidden"
            />
          </label>

          <button
            type="button"
            onClick={onOpenUploadDrawings}
            className="px-3 py-1.5 bg-surface-dark/80 hover:bg-slate-700 text-slate-200 border border-slate-700 font-bold text-xs rounded-xl flex items-center space-x-1.5 transition-all"
            title="Manage & View Drawings"
          >
            <Layers className="w-3.5 h-3.5 text-teal-400" />
            <span>Manage Sheets ({drawings.length})</span>
          </button>

          {/* Split Ratio Switcher */}
          <div className="flex items-center space-x-1 bg-slate-950 p-1 rounded-xl border border-slate-800 text-[11px] font-bold">
            <button
              onClick={() => setSplitRatio('50-50')}
              className={`px-2 py-0.5 rounded-lg transition-all ${splitRatio === '50-50' ? 'bg-brand-600 text-white' : 'text-white/30 hover:text-white'}`}
            >
              50 : 50
            </button>
            <button
              onClick={() => setSplitRatio('60-40')}
              className={`px-2 py-0.5 rounded-lg transition-all ${splitRatio === '60-40' ? 'bg-brand-600 text-white' : 'text-white/30 hover:text-white'}`}
            >
              60 : 40 (Drawing Large)
            </button>
            <button
              onClick={() => setSplitRatio('70-30')}
              className={`px-2 py-0.5 rounded-lg transition-all ${splitRatio === '70-30' ? 'bg-brand-600 text-white' : 'text-white/30 hover:text-white'}`}
            >
              70 : 30 (Drawing XL)
            </button>
            <button
              onClick={() => setSplitRatio('40-60')}
              className={`px-2 py-0.5 rounded-lg transition-all ${splitRatio === '40-60' ? 'bg-brand-600 text-white' : 'text-white/30 hover:text-white'}`}
            >
              40 : 60 (Takeoff Large)
            </button>
          </div>

          <button
            onClick={onCloseSplitScreen}
            className="p-1.5 hover:bg-surface-dark/80 text-white/30 hover:text-white rounded-xl transition-all"
            title="Exit Split-Screen Mode"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Main Dual-Pane Body Container */}
      <div className="flex-1 flex overflow-hidden p-3 gap-3">
        
        {/* LEFT PANE: PDF DRAWING VIEWER */}
        <div className={`h-full ${
          splitRatio === '50-50' ? 'w-1/2' :
          splitRatio === '60-40' ? 'w-[60%]' :
          splitRatio === '70-30' ? 'w-[70%]' : 'w-[40%]'
        } transition-all duration-300`}>
          <DrawingViewer
            drawings={drawings}
            activeDrawingId={activeDrawingId}
            onSelectDrawing={(id) => setActiveDrawingId(id)}
            onExtractDimension={handleExtractedDimension}
          />
        </div>

        {/* RIGHT PANE: REAL-TIME TAKING OFF SHEET */}
        <div className={`h-full ${
          splitRatio === '50-50' ? 'w-1/2' :
          splitRatio === '60-40' ? 'w-[40%]' :
          splitRatio === '70-30' ? 'w-[30%]' : 'w-[60%]'
        } bg-surface-card rounded-3xl p-5 border border-surface-edge/30 shadow-2xl flex flex-col justify-between overflow-y-auto transition-all duration-300`}>
          
          <div>
            {/* Right Pane Header */}
            <div className="flex items-center justify-between pb-3 border-b border-surface-edge/20 mb-4">
              <div className="flex items-center space-x-2">
                <div className="w-7 h-7 rounded-lg bg-teal-500/10 text-teal-700 flex items-center justify-center font-bold">
                  <Calculator className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-extrabold text-white text-sm">Dimension Taking-Off Sheet</h3>
                  <p className="text-[10px] text-white/40">Read PDF plan on left panel and record measurements live</p>
                </div>
              </div>

              {savedSuccess && (
                <div className="px-3 py-1 bg-emerald-500/15 border border-emerald-500/30 text-emerald-800 font-extrabold text-xs rounded-xl flex items-center space-x-1">
                  <Check className="w-3.5 h-3.5" />
                  <span>Entry Saved to BOQ!</span>
                </div>
              )}
            </div>

            {/* Taking Off Entry Form */}
            <form onSubmit={handleSaveEntry} className="space-y-4">
              
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-white/70 mb-1">BOQ Section *</label>
                  <select
                    value={formData.boqSection}
                    onChange={(e) => {
                      const newSec = e.target.value as BOQSection;
                      setFormData({ ...formData, boqSection: newSec });
                      setSelectedCatalogItemId('');
                    }}
                    className="input-field text-xs font-bold"
                  >
                    {BOQ_SECTION_LIST.map(sec => (
                      <option key={sec} value={sec}>{sec}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-white/70 mb-1">Work Item Preset</label>
                  <select
                    value={selectedCatalogItemId}
                    onChange={(e) => {
                      const id = e.target.value;
                      setSelectedCatalogItemId(id);
                      const selected = filteredCatalogItems.find(item => item.id === id);
                      if (selected) {
                        setFormData({
                          ...formData,
                          description: selected.standardDescription,
                          classificationCode: selected.code,
                          element: selected.element,
                          unit: selected.defaultUnit
                        });
                      }
                    }}
                    className="input-field text-xs font-bold bg-brand-500/10 border-brand-500/20 text-brand-300"
                  >
                    <option value="">-- Custom / Select Preset --</option>
                    {filteredCatalogItems.map(item => (
                      <option key={item.id} value={item.id}>
                        [{item.code}] {item.title || item.standardDescription.slice(0, 30)}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-xs font-bold text-white/70">Work Description *</label>
                  <button
                    type="button"
                    onClick={() => {
                      const autoDesc = `${formData.element} works under ${formData.boqSection} measured in ${UNIT_NAMES[formData.unit]} [${formData.unit}], executed strictly to NRM2 / BESMM4 specifications.`;
                      setFormData({ ...formData, description: autoDesc });
                    }}
                    className="px-2 py-0.5 bg-brand-500/10 hover:bg-brand-500/15 text-brand-300 border border-brand-500/20 rounded text-[9px] font-bold flex items-center space-x-1"
                  >
                    <Sparkles className="w-2.5 h-2.5 text-brand-600" />
                    <span>Auto-Compose</span>
                  </button>
                </div>
                <textarea
                  required
                  rows={2}
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="input-field text-xs font-medium"
                />
              </div>

              {/* Physical Dimension Inputs */}
              <div className="bg-surface-dark/40 p-4 rounded-2xl border border-surface-edge/30 space-y-3">
                <span className="text-[11px] font-extrabold text-white uppercase tracking-wider block">
                  Dim Paper Physical Dimensions (From PDF Blueprint)
                </span>

                <div className="grid grid-cols-4 gap-2">
                  <div>
                    <label className="block text-[10px] font-bold text-white/50 mb-1">Timesing</label>
                    <input
                      type="number"
                      min={1}
                      value={formData.timesing}
                      onChange={(e) => setFormData({ ...formData, timesing: Number(e.target.value) })}
                      className="input-field font-mono font-bold text-center text-xs"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-white/50 mb-1">Length (L) m</label>
                    <input
                      type="number"
                      step="0.01"
                      value={formData.length}
                      onChange={(e) => setFormData({ ...formData, length: Number(e.target.value) })}
                      className="input-field font-mono font-bold text-center text-xs text-brand-300 bg-brand-500/10/30"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-white/50 mb-1">Width (W) m</label>
                    <input
                      type="number"
                      step="0.01"
                      value={formData.width}
                      onChange={(e) => setFormData({ ...formData, width: Number(e.target.value) })}
                      className="input-field font-mono font-bold text-center text-xs"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-white/50 mb-1">Height (H) m</label>
                    <input
                      type="number"
                      step="0.01"
                      value={formData.height}
                      onChange={(e) => setFormData({ ...formData, height: Number(e.target.value) })}
                      className="input-field font-mono font-bold text-center text-xs text-brand-300 bg-brand-500/10/30"
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between pt-1 text-xs">
                  <span className="font-bold text-white/50">Calculated Net Area/Volume:</span>
                  <span className="font-mono font-black text-white text-sm">
                    {(formData.timesing * (formData.length || 1) * (formData.height || formData.width || 1)).toFixed(2)} {formData.unit}
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-end space-x-2 pt-2">
                <button
                  type="submit"
                  className="btn-primary w-full py-2.5 text-xs flex items-center justify-center space-x-2 shadow-lg shadow-brand-600/30"
                >
                  <Check className="w-4 h-4" />
                  <span>Save Take-Off Entry to Project BOQ</span>
                </button>
              </div>
            </form>
          </div>

          {/* Quick Listed Project Items Summary */}
          <div className="pt-4 border-t border-surface-edge/20">
            <div className="flex items-center justify-between text-xs font-bold text-white/70 mb-2">
              <span>Saved Items in {project.name}</span>
              <span className="text-brand-600">{items.filter(i => i.projectId === project.id).length} Entries</span>
            </div>

            <div className="max-h-24 overflow-y-auto space-y-1.5 pr-1">
              {items.filter(i => i.projectId === project.id).slice(0, 3).map(item => (
                <div key={item.id} className="p-2 bg-surface-dark/40 border border-surface-edge/30 rounded-xl text-[11px] flex items-center justify-between">
                  <div className="truncate pr-2">
                    <span className="font-mono font-bold text-white">{item.classificationCode}</span> • <span className="font-medium text-white/70">{item.description}</span>
                  </div>
                  <span className="font-mono font-bold text-brand-300 shrink-0">
                    {item.length && item.height ? (item.timesing * item.length * item.height).toFixed(2) : '1.00'} {item.unit}
                  </span>
                </div>
              ))}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};
