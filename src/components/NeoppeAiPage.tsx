import React, { useState, useEffect } from 'react';
import {
  Bot,
  Upload,
  FileSpreadsheet,
  AlertTriangle,
  CheckCircle2,
  Search,
  Calculator,
  Loader2,
  X,
} from 'lucide-react';
import {
  uploadDxfTakeOffApi,
  getTakeOffJobApi,
  explainTakeOffFigureApi,
  downloadTakeOffExcelApi,
  getTakeOffTaxonomyApi,
  TakeOffJobDetail,
  ExplainFigureResponse,
  TakeOffSegmentDto,
} from '../api/neoppeAiApi';

export const NeoppeAiPage: React.FC = () => {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [floorLevel, setFloorLevel] = useState('Ground Floor');
  const [elementCategory, setElementCategory] = useState<
    'Wall' | 'Concrete' | 'Finish' | 'Opening' | 'Substructure' | 'Formwork' | 'Roofing' | 'MEP' | 'External'
  >('Wall');
  const [materialFilter, setMaterialFilter] = useState('225mm Sandcrete Blockwork');
  const [mixRatio, setMixRatio] = useState('1:2:4 (Grade 25)');
  const [defaultThicknessMm, setDefaultThicknessMm] = useState(225);
  const [clearHeightM, setClearHeightM] = useState(3.0);
  const [slabThicknessM, setSlabThicknessM] = useState(0.15);
  const [dbMixPresets, setDbMixPresets] = useState<Array<{ id: string; name: string; category: string }>>([]);

  useEffect(() => {
    getTakeOffTaxonomyApi()
      .then((tax) => {
        if (tax?.mixPresets?.length) setDbMixPresets(tax.mixPresets);
      })
      .catch(() => {});
  }, []);
  const [isUploading, setIsUploading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [jobDetail, setJobDetail] = useState<TakeOffJobDetail | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  // Explain / Review drawer state
  const [explainResult, setExplainResult] = useState<ExplainFigureResponse | null>(null);
  const [isExplaining, setIsExplaining] = useState(false);
  const [customQuestion, setCustomQuestion] = useState('');
  const [selectedSegment, setSelectedSegment] = useState<TakeOffSegmentDto | null>(null);

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFile) {
      setErrorMessage('Please select a .dxf drawing file first.');
      return;
    }

    setErrorMessage(null);
    setIsUploading(true);
    setExplainResult(null);

    try {
      const uploaded = await uploadDxfTakeOffApi(selectedFile, floorLevel, defaultThicknessMm, {
        clearHeightM,
        slabThicknessM,
        elementCategory,
        materialFilter,
        mixRatio: elementCategory === 'Concrete' ? mixRatio : undefined,
      });
      const detail = await getTakeOffJobApi(uploaded.id);
      setJobDetail(detail);
    } catch (err: any) {
      const msg =
        err?.response?.data?.message ||
        err?.message ||
        'Failed to parse drawing. Ensure it is a valid .dxf file.';
      setErrorMessage(msg);
    } finally {
      setIsUploading(false);
    }
  };

  const handleExplainSegment = async (seg: TakeOffSegmentDto, question?: string) => {
    if (!jobDetail) return;
    setSelectedSegment(seg);
    setIsExplaining(true);
    try {
      const res = await explainTakeOffFigureApi(jobDetail.id, {
        segmentId: seg.id,
        question: question || `How did you arrive at ${seg.netLm} LM for ${seg.wallType} (${seg.cadHandle})?`,
      });
      setExplainResult(res);
    } catch (err: any) {
      setErrorMessage(err?.response?.data?.message || 'Failed to retrieve calculation trace.');
    } finally {
      setIsExplaining(false);
    }
  };

  const filteredSegments = (jobDetail?.segments || []).filter((s) => {
    const q = searchTerm.toLowerCase();
    return (
      s.wallType.toLowerCase().includes(q) ||
      s.cadHandle.toLowerCase().includes(q) ||
      s.floorLevel.toLowerCase().includes(q) ||
      s.roomCode.toLowerCase().includes(q)
    );
  });

  const totalNetLm = filteredSegments.reduce((acc, s) => acc + s.netLm, 0);
  const flaggedCount = filteredSegments.filter((s) => Boolean(s.flaggedAmbiguity)).length;

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-b border-slate-200 pb-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-emerald-50 text-emerald-600 border border-emerald-200">
            <Bot className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white">Neoppe AI — CAD Take-Off</h1>
            <p className="text-sm text-slate-300">
              Deterministic .dxf geometry extraction with zero LLM guesswork and full calculation traceability.
            </p>
          </div>
        </div>

        {jobDetail && (
          <button
            type="button"
            aria-label="Download 3-Tab BOQ Excel Workbook"
            onClick={() => downloadTakeOffExcelApi(jobDetail.id, jobDetail.fileName)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-medium transition-colors"
          >
            <FileSpreadsheet className="w-4 h-4" />
            Download 3-Tab BOQ (.xlsx)
          </button>
        )}
      </div>

      {/* Upload Card */}
      <form
        onSubmit={handleUpload}
        className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-4"
      >
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="md:col-span-2">
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
              CAD Drawing (.dxf)
            </label>
            <input
              type="file"
              accept=".dxf"
              onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
              className="block w-full text-sm text-slate-600 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-slate-100 file:text-slate-700 hover:file:bg-slate-200"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
              Floor Level
            </label>
            <select
              value={floorLevel}
              onChange={(e) => setFloorLevel(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
            >
              <option value="Basement">Basement</option>
              <option value="Ground Floor">Ground Floor</option>
              <option value="First Floor">First Floor</option>
              <option value="Second Floor">Second Floor</option>
              <option value="Third Floor">Third Floor</option>
              <option value="Fourth Floor">Fourth Floor</option>
              <option value="Fifth Floor">Fifth Floor</option>
              <option value="Roof Level">Roof Level</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
              Element of Work
            </label>
            <select
              value={elementCategory}
              onChange={(e) => {
                const val = e.target.value as
                  | 'Wall'
                  | 'Concrete'
                  | 'Finish'
                  | 'Opening'
                  | 'Substructure'
                  | 'Formwork'
                  | 'Roofing'
                  | 'MEP'
                  | 'External';
                setElementCategory(val);
                if (val === 'Wall') {
                  setMaterialFilter('225mm Sandcrete Blockwork');
                  setDefaultThicknessMm(225);
                } else if (val === 'Concrete') {
                  setMaterialFilter('Slabs');
                } else if (val === 'Finish') {
                  setMaterialFilter('Floor Tiling');
                } else if (val === 'Substructure') {
                  setMaterialFilter('Foundation Trench Excavation');
                } else if (val === 'Formwork') {
                  setMaterialFilter('Slab Soffit Formwork');
                } else if (val === 'Roofing') {
                  setMaterialFilter('Longspan Aluminium Roofing');
                } else if (val === 'MEP') {
                  setMaterialFilter('Plumbing Pipework');
                } else if (val === 'External') {
                  setMaterialFilter('Interlocking Paving');
                } else {
                  setMaterialFilter('Doors & Windows');
                }
              }}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
            >
              <option value="Substructure">Substructure & Earthworks</option>
              <option value="Concrete">Concrete Works</option>
              <option value="Formwork">Formwork & Reinforcement</option>
              <option value="Wall">Walls & Partitions</option>
              <option value="Roofing">Roofing & Carpentry</option>
              <option value="Finish">Floor & Wall Finishes</option>
              <option value="Opening">Openings (Doors & Windows)</option>
              <option value="MEP">MEP Services (Plumbing & Electrical)</option>
              <option value="External">External Works (Paving, Fence, Drainage)</option>
            </select>
          </div>
        </div>

        {/* Cascading Material / Mix Ratio Row */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2 border-t border-slate-100">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
              {elementCategory === 'Concrete' ? 'Concrete Element' : 'Material / Category'}
            </label>
            <select
              value={materialFilter}
              onChange={(e) => {
                const mat = e.target.value;
                setMaterialFilter(mat);
                if (mat.includes('225mm')) setDefaultThicknessMm(225);
                else if (mat.includes('150mm')) setDefaultThicknessMm(150);
                else if (mat.includes('Gypsum') || mat.includes('Plasterboard')) setDefaultThicknessMm(100);
                else if (mat.includes('Glass')) setDefaultThicknessMm(12);
              }}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-slate-900 text-sm"
            >
              {elementCategory === 'Wall' && (
                <>
                  <option value="225mm Sandcrete Blockwork">225mm Sandcrete Blockwork</option>
                  <option value="150mm Sandcrete Blockwork">150mm Sandcrete Blockwork</option>
                  <option value="Gypsum Board Partition">Gypsum Board Partition (100mm)</option>
                  <option value="Plasterboard Partition">Plasterboard Partition (100mm)</option>
                  <option value="Glass Wall Partition">Glass Wall Partition (12mm)</option>
                </>
              )}
              {elementCategory === 'Concrete' && (
                <>
                  <option value="Slabs">Reinforced Concrete Slabs</option>
                  <option value="Beams">Reinforced Concrete Beams</option>
                  <option value="Columns">Reinforced Concrete Columns</option>
                  <option value="Foundations">Foundations / Bases</option>
                </>
              )}
              {elementCategory === 'Finish' && (
                <>
                  <option value="Floor Tiling">Floor Tiling</option>
                  <option value="Cement & Sand Screeding">Cement & Sand Screeding</option>
                  <option value="Wall Plastering">Wall Plastering</option>
                  <option value="Painting">Painting</option>
                </>
              )}
              {elementCategory === 'Opening' && (
                <>
                  <option value="Doors & Windows">Doors & Windows (Nr)</option>
                </>
              )}
              {elementCategory === 'Substructure' && (
                <>
                  <option value="Site Clearance">Site Clearance (m²)</option>
                  <option value="Foundation Trench Excavation">Foundation Trench Excavation (m³)</option>
                  <option value="Hardcore Filling">Hardcore / Earth Filling (m³)</option>
                  <option value="Damp Proof Membrane">Damp Proof Membrane — DPM (m²)</option>
                </>
              )}
              {elementCategory === 'Formwork' && (
                <>
                  <option value="Slab Soffit Formwork">Slab Soffit Formwork (m²)</option>
                  <option value="Beam Sides & Soffit Formwork">Beam Sides & Soffit Formwork (m²)</option>
                  <option value="Column Formwork">Column Formwork (m²)</option>
                  <option value="Steel Reinforcement">Steel Reinforcement (kg / t)</option>
                </>
              )}
              {elementCategory === 'Roofing' && (
                <>
                  <option value="Longspan Aluminium Roofing">Longspan Aluminium Roofing (m²)</option>
                  <option value="Roof Trusses & Purlins">Roof Trusses & Purlins (LM)</option>
                  <option value="Fascia & Eaves">Fascia & Eaves (LM)</option>
                </>
              )}
              {elementCategory === 'MEP' && (
                <>
                  <option value="Plumbing Pipework">Plumbing Pipework (LM)</option>
                  <option value="Electrical Conduits">Electrical Conduits (LM)</option>
                  <option value="Sanitaryware & Fittings">Sanitaryware & Fittings (Nr)</option>
                  <option value="Sockets, Switches & DBs">Sockets, Switches & DBs (Nr)</option>
                </>
              )}
              {elementCategory === 'External' && (
                <>
                  <option value="Interlocking Paving">Interlocking Paving (m²)</option>
                  <option value="Perimeter Fencing">Perimeter Fencing (LM)</option>
                  <option value="External Drainage">External Drainage (LM)</option>
                </>
              )}
            </select>
          </div>

          {elementCategory === 'Concrete' ? (
            <>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
                  Concrete Mix Ratio
                </label>
                <select
                  value={mixRatio}
                  onChange={(e) => setMixRatio(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-slate-900 text-sm"
                >
                  <option value="1:2:4 (Grade 25)">1:2:4 (Grade 25 — Structural)</option>
                  <option value="1:1.5:3 (Grade 30)">1:1.5:3 (Grade 30 — Heavy)</option>
                  <option value="1:3:6 (Grade 15)">1:3:6 (Grade 15 — Blinding)</option>
                  {dbMixPresets.map((m) => (
                    <option key={m.id} value={m.name}>
                      {m.name} (DB)
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
                  Slab / Element Depth (m)
                </label>
                <input
                  type="number"
                  step="0.01"
                  value={slabThicknessM}
                  onChange={(e) => setSlabThicknessM(Number(e.target.value) || 0.15)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-slate-900 text-sm"
                />
              </div>
            </>
          ) : (
            <>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
                  Wall Thickness (mm)
                </label>
                <input
                  type="number"
                  value={defaultThicknessMm}
                  onChange={(e) => setDefaultThicknessMm(Number(e.target.value) || 200)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-slate-900 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
                  Clear Height (m)
                </label>
                <input
                  type="number"
                  step="0.1"
                  value={clearHeightM}
                  onChange={(e) => setClearHeightM(Number(e.target.value) || 3.0)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-slate-900 text-sm"
                />
              </div>
            </>
          )}
        </div>

        {errorMessage && (
          <div role="alert" className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        <div className="flex items-center justify-between pt-2">
          <p className="text-xs text-slate-500">
            Standard: Closed wall polylines on wall layers (`A-WALL`, `A-WALL-PATT`). Unmapped layers are flagged, never guessed.
          </p>
          <button
            type="submit"
            disabled={isUploading}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-slate-900 hover:bg-slate-800 disabled:opacity-50 text-white text-sm font-medium transition-colors"
          >
            {isUploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
            {isUploading ? 'Parsing CAD Geometry...' : 'Run Deterministic Take-Off'}
          </button>
        </div>
      </form>

      {/* Results & Wall-by-Wall Audit Log */}
      {jobDetail && (
        <div className="space-y-4">
          {/* Summary Strip */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-white p-4 rounded-xl border border-slate-200">
              <div className="text-xs text-slate-500 uppercase font-semibold">Segments Extracted</div>
              <div className="text-2xl font-bold text-slate-900 mt-1">{filteredSegments.length}</div>
            </div>
            <div className="bg-white p-4 rounded-xl border border-slate-200">
              <div className="text-xs text-slate-500 uppercase font-semibold">Total Net Linear Metres</div>
              <div className="text-2xl font-bold text-emerald-600 mt-1">{totalNetLm.toFixed(2)} LM</div>
            </div>
            <div className="bg-white p-4 rounded-xl border border-slate-200">
              <div className="text-xs text-slate-500 uppercase font-semibold">Flagged Ambiguities</div>
              <div className={`text-2xl font-bold mt-1 ${flaggedCount > 0 ? 'text-amber-600' : 'text-emerald-600'}`}>
                {flaggedCount}
              </div>
            </div>
          </div>

          {/* Filter */}
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Filter by Wall Type, CAD Handle, Floor, or Room..."
              className="w-full pl-9 pr-4 py-2 rounded-lg border border-slate-200 text-sm bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          {/* Table */}
          <div className="bg-white rounded-xl border border-slate-200 overflow-x-auto shadow-sm">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-600">
                <tr>
                  <th className="px-4 py-3">CAD Handle</th>
                  <th className="px-4 py-3">Floor</th>
                  <th className="px-4 py-3">Wall Type</th>
                  <th className="px-4 py-3">Thickness</th>
                  <th className="px-4 py-3">Coords (X, Y)</th>
                  <th className="px-4 py-3 text-right">Net LM</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Review</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredSegments.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="px-4 py-8 text-center text-slate-500">
                      No wall segments found matching your filter.
                    </td>
                  </tr>
                ) : (
                  filteredSegments.map((seg) => (
                    <tr key={seg.id} className="hover:bg-slate-50">
                      <td className="px-4 py-3 font-mono text-xs text-slate-700">{seg.cadHandle}</td>
                      <td className="px-4 py-3">{seg.floorLevel}</td>
                      <td className="px-4 py-3 font-medium text-slate-900">{seg.wallType}</td>
                      <td className="px-4 py-3">{seg.thicknessMm} mm</td>
                      <td className="px-4 py-3 font-mono text-xs text-slate-500">{seg.gridRef}</td>
                      <td className="px-4 py-3 text-right font-semibold text-slate-900">
                        {seg.netLm.toFixed(2)}
                      </td>
                      <td className="px-4 py-3">
                        {seg.flaggedAmbiguity ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs bg-amber-50 text-amber-700 border border-amber-200">
                            <AlertTriangle className="w-3 h-3" /> Flagged
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs bg-emerald-50 text-emerald-700 border border-emerald-200">
                            <CheckCircle2 className="w-3 h-3" /> Verified
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button
                          type="button"
                          onClick={() => handleExplainSegment(seg)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium bg-slate-100 hover:bg-slate-200 text-slate-700"
                        >
                          <Calculator className="w-3.5 h-3.5" />
                          Explain
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Grounded Calculation Review Drawer */}
      {selectedSegment && (
        <div className="bg-slate-900 text-slate-100 rounded-xl p-6 space-y-4 border border-slate-700">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Calculator className="w-5 h-5 text-emerald-400" />
              <h2 className="text-lg font-semibold">
                Calculation Proof — Segment {selectedSegment.cadHandle} ({selectedSegment.wallType})
              </h2>
            </div>
            <button
              onClick={() => {
                setSelectedSegment(null);
                setExplainResult(null);
              }}
              className="p-1 rounded-lg hover:bg-slate-800 text-slate-400"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="flex gap-2">
            <input
              type="text"
              value={customQuestion}
              onChange={(e) => setCustomQuestion(e.target.value)}
              placeholder="Ask: How did you arrive at this figure?"
              className="flex-1 px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-sm text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
            <button
              type="button"
              onClick={() => handleExplainSegment(selectedSegment, customQuestion)}
              disabled={isExplaining}
              className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-sm font-medium text-white"
            >
              {isExplaining ? 'Verifying...' : 'Ask'}
            </button>
          </div>

          {explainResult && (
            <div className="bg-slate-800/80 rounded-lg p-4 space-y-2 text-sm font-mono">
              <div className="text-emerald-400 font-semibold">Formula: {explainResult.formula}</div>
              <div className="text-slate-300">
                Total Net LM: <span className="text-white font-bold">{explainResult.totalNetLm} LM</span>
              </div>
              <pre className="text-xs text-slate-300 overflow-x-auto pt-2 border-t border-slate-700">
                {JSON.stringify(explainResult.segments[0]?.calculationTrace, null, 2)}
              </pre>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
