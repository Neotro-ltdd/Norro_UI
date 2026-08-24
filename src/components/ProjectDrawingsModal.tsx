import React, { useState } from 'react';
import { X, Upload, FileText, Check, Plus, Layers, Trash2, Info, Sparkles, Loader2 } from 'lucide-react';
import { ProjectDrawing } from '../types/takingOff';
import { saveProjectDrawingsBatchApi, uploadProjectDrawingApi } from '../api/projectsApi';

interface ProjectDrawingsModalProps {
  projectId: string;
  projectName: string;
  existingDrawings: ProjectDrawing[];
  onSaveDrawings: (drawings: ProjectDrawing[]) => void;
  onClose: () => void;
}

export const ProjectDrawingsModal: React.FC<ProjectDrawingsModalProps> = ({
  projectId,
  projectName,
  existingDrawings,
  onSaveDrawings,
  onClose
}) => {
  const [drawingsList, setDrawingsList] = useState<ProjectDrawing[]>(existingDrawings || []);
  const [uploadNotification, setUploadNotification] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const [formData, setFormData] = useState({
    drawingNumber: '',
    title: '',
    category: 'Architectural' as ProjectDrawing['category'],
    scale: '1:100',
    fileName: '',
    fileUrl: ''
  });

  const handleAddDrawing = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.drawingNumber || !formData.title) return;

    const isPdf = formData.fileName.toLowerCase().endsWith('.pdf');

    const newDrawing: ProjectDrawing = {
      id: 'drw-' + Date.now(),
      projectId,
      drawingNumber: formData.drawingNumber,
      title: formData.title,
      category: formData.category,
      scale: formData.scale,
      fileName: formData.fileName || `${formData.drawingNumber}.pdf`,
      fileUrl: formData.fileUrl || 'https://res.cloudinary.com/crgvv0lt/image/upload/v1/samples/landscapes/architecture-sample.pdf',
      fileType: isPdf ? 'pdf' : 'image',
      uploadedAt: new Date().toISOString()
    };

    const updated = [newDrawing, ...drawingsList];
    setDrawingsList(updated);
    onSaveDrawings(updated);

    // Persist to backend database via API POST /api/projects/{id}/drawings
    const payloads = updated.map(d => ({
      fileName: d.fileName,
      sheetNumber: d.drawingNumber,
      title: d.title,
      drawingType: d.category || 'Architectural',
      fileUrl: d.fileUrl
    }));
    await saveProjectDrawingsBatchApi(projectId, payloads);

    setFormData({
      drawingNumber: '',
      title: '',
      category: 'Architectural',
      scale: '1:100',
      fileName: '',
      fileUrl: ''
    });
  };

  const handleMultipleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setIsLoading(true);
    setUploadNotification("Uploading files directly to Cloudinary storage...");

    try {
      const uploadedDrawings: ProjectDrawing[] = [];
      
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        const cleanName = file.name.replace(/\.[^/.]+$/, '');
        
        const isElec = cleanName.toLowerCase().includes('elec') || cleanName.toLowerCase().includes('mep');
        const isStruct = cleanName.toLowerCase().includes('struct') || cleanName.toLowerCase().includes('slab');
        const prefix = isElec ? 'ELE' : isStruct ? 'STR' : 'ARC';
        const drwNum = `${prefix}-${100 + drawingsList.length + i + 1}`;
        const category = isElec ? 'MEP Services' : isStruct ? 'Structural' : 'Architectural';

        // Call backend direct file upload
        const serverDrawing = await uploadProjectDrawingApi(projectId, file, drwNum, cleanName, category);
        uploadedDrawings.push(serverDrawing);
      }

      const updated = [...uploadedDrawings, ...drawingsList];
      setDrawingsList(updated);
      onSaveDrawings(updated);

      setUploadNotification(`Successfully saved & uploaded ${files.length} drawing blueprint(s) to Cloudinary!`);
    } catch (err) {
      console.error("Batch upload failed:", err);
      setUploadNotification("Error uploading one or more files to Cloudinary storage.");
    } finally {
      setIsLoading(false);
      setTimeout(() => setUploadNotification(null), 4000);
    }
  };

  const handleDeleteDrawing = async (id: string) => {
    const updated = drawingsList.filter(d => d.id !== id);
    setDrawingsList(updated);
    onSaveDrawings(updated);

    const payloads = updated.map(d => ({
      fileName: d.fileName,
      sheetNumber: d.drawingNumber,
      title: d.title,
      drawingType: d.category || 'Architectural',
      fileUrl: d.fileUrl
    }));
    await saveProjectDrawingsBatchApi(projectId, payloads);
  };

  return (
    <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md z-[100] flex items-center justify-center p-4">
      <div className="bg-surface-card rounded-3xl max-w-2xl w-full p-6 shadow-2xl space-y-5 border border-surface-edge/20 duration-150 max-h-[90vh] overflow-y-auto font-sans">
        
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-surface-edge/20 pb-3">
          <div className="flex items-center space-x-2.5">
            <div className="w-9 h-9 rounded-xl bg-brand-500/10 border border-brand-500/20 flex items-center justify-center text-brand-600">
              <Upload className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-black text-white text-base">Batch Upload PDF Drawings & Blueprints</h3>
              <p className="text-xs text-white/40 font-semibold">{projectName}</p>
            </div>
          </div>

          <button 
            onClick={onClose}
            className="p-1.5 text-white/30 hover:text-white/50 rounded-lg hover:bg-surface-dark/60"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Upload Notification Toast */}
        {uploadNotification && (
          <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 text-emerald-800 text-xs font-bold rounded-xl flex items-center space-x-2">
            <Check className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{uploadNotification}</span>
          </div>
        )}

        {/* BATCH MULTIPLE DRAWINGS FILE UPLOAD DROPZONE */}
        <div className="p-5 border-2 border-dashed border-brand-500/20 rounded-2xl bg-brand-500/5 text-center transition-all">
          {isLoading ? (
            <div className="flex flex-col items-center justify-center space-y-2 py-4">
              <Loader2 className="w-8 h-8 text-brand-600 animate-spin" />
              <h4 className="font-bold text-xs text-white">Uploading & Saving Blueprint Drawings...</h4>
              <p className="text-[10px] text-white/40">Storing files permanently in Cloudinary...</p>
            </div>
          ) : (
            <>
              <Upload className="w-8 h-8 text-brand-600 mx-auto mb-2 animate-bounce" />
              <h4 className="font-bold text-xs text-white">Select Multiple PDF Architectural / Structural Files</h4>
              <p className="text-[11px] text-white/40 mb-3">Upload multiple plans at once (.pdf, .png, .jpg up to 50MB per sheet)</p>
              
              <label className="inline-flex items-center space-x-2 px-4 py-2 bg-brand-600 hover:bg-brand-700 text-white rounded-xl font-bold text-xs cursor-pointer shadow-md shadow-brand-600/20 transition-all">
                <Plus className="w-4 h-4" />
                <span>Browse & Batch Upload PDF Files</span>
                <input 
                  type="file" 
                  accept=".pdf,.png,.jpg,.jpeg"
                  multiple
                  onChange={handleMultipleFileUpload}
                  className="hidden"
                />
              </label>
            </>
          )}
        </div>

        {/* MANUAL DRAWING DETAILS FORM */}
        <form onSubmit={handleAddDrawing} className="bg-surface-dark/40 p-4 rounded-2xl border border-surface-edge/30/80 space-y-3">
          <div className="flex items-center space-x-1.5 text-xs font-extrabold text-white/90">
            <Sparkles className="w-4 h-4 text-brand-600" />
            <span>Or Add Drawing Sheet Manually</span>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-bold text-white/70 mb-1">Sheet Number *</label>
              <input
                type="text"
                required
                value={formData.drawingNumber}
                onChange={(e) => setFormData({ ...formData, drawingNumber: e.target.value })}
                placeholder="e.g. ARC-101"
                className="w-full px-3 py-2 bg-surface-card border border-surface-edge/30 rounded-xl text-xs font-semibold focus:ring-2 focus:ring-brand-500 text-white"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-white/70 mb-1">Drawing Sheet Title *</label>
              <input
                type="text"
                required
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                placeholder="e.g. Ground Floor Architectural Plan"
                className="w-full px-3 py-2 bg-surface-card border border-surface-edge/30 rounded-xl text-xs font-semibold focus:ring-2 focus:ring-brand-500 text-white"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-[11px] font-bold text-white/70 mb-1">Category</label>
              <select
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value as any })}
                className="w-full px-2.5 py-2 bg-surface-card border border-surface-edge/30 rounded-xl text-xs font-semibold focus:ring-2 focus:ring-brand-500 text-white"
              >
                <option value="Architectural">Architectural</option>
                <option value="Structural">Structural</option>
                <option value="MEP Services">MEP Services</option>
                <option value="Civil / Site">Civil / Site</option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-white/70 mb-1">Scale</label>
              <input
                type="text"
                value={formData.scale}
                onChange={(e) => setFormData({ ...formData, scale: e.target.value })}
                placeholder="1:100"
                className="w-full px-3 py-2 bg-surface-card border border-surface-edge/30 rounded-xl text-xs font-semibold focus:ring-2 focus:ring-brand-500 text-white"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-white/70 mb-1">File Name</label>
              <input
                type="text"
                value={formData.fileName}
                onChange={(e) => setFormData({ ...formData, fileName: e.target.value })}
                placeholder="ground_floor.pdf"
                className="w-full px-3 py-2 bg-surface-card border border-surface-edge/30 rounded-xl text-xs font-semibold focus:ring-2 focus:ring-brand-500 text-white"
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-2.5 bg-surface-dark hover:bg-brand-600 text-white font-bold text-xs rounded-xl shadow-md transition-all flex items-center justify-center space-x-1.5"
          >
            <Plus className="w-4 h-4" />
            <span>Save Sheet Details & Attach</span>
          </button>
        </form>

        {/* ATTACHED DRAWINGS LIST */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs font-bold text-white/90">
            <span>Attached Drawings & Blueprints ({drawingsList.length})</span>
            <span className="text-[10px] text-white/30 font-normal">Active in Taking-Off Viewers</span>
          </div>

          <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
            {drawingsList.map(drawing => (
              <div 
                key={drawing.id}
                className="p-3 bg-surface-card rounded-xl border border-surface-edge/30 shadow-sm flex items-center justify-between hover:border-brand-300 transition-all"
              >
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 rounded-lg bg-teal-500/10 border border-teal-500/20 flex items-center justify-center text-teal-700 font-mono font-bold text-xs">
                    {drawing.drawingNumber}
                  </div>
                  <div>
                    <h5 className="font-bold text-xs text-white">{drawing.title}</h5>
                    <p className="text-[10px] text-white/40">
                      {drawing.category} • Scale {drawing.scale} • {drawing.fileName}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => handleDeleteDrawing(drawing.id)}
                  className="p-1.5 text-white/30 hover:text-rose-600 rounded-lg hover:bg-rose-50"
                  title="Remove Sheet"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Footer Actions */}
        <div className="pt-3 border-t border-surface-edge/20 flex items-center justify-end space-x-3">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 bg-brand-600 hover:bg-brand-700 text-white font-bold text-xs rounded-xl shadow-lg shadow-brand-600/20 transition-all"
          >
            Done & Return to Taking-Off
          </button>
        </div>

      </div>
    </div>
  );
};
