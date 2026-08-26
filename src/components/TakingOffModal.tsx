import React, { useState } from 'react';
import { 
  X, 
  ChevronRight, 
  ChevronLeft, 
  Check, 
  Plus, 
  Trash2, 
  Calculator, 
  Layers, 
  FileText,
  Percent,
  Info,
  Sparkles
} from 'lucide-react';
import { 
  TakingOffItem, 
  ElementType, 
  MeasurementUnit, 
  DeductionItem,
  Project,
  BOQSection,
  BOQ_SECTION_LIST,
  PreliminariesSubCategory,
  PRELIMINARIES_SUB_CATEGORIES,
  PRELIMINARIES_PRESETS,
  PreliminaryPreset,
  SubstructureSubCategory,
  SUBSTRUCTURE_SUB_CATEGORIES,
  SUBSTRUCTURE_PRESETS,
  SubstructurePreset,
  SuperstructureSubCategory,
  SUPERSTRUCTURE_SUB_CATEGORIES,
  SUPERSTRUCTURE_PRESETS,
  SuperstructurePreset,
  FinishesSubCategory,
  FINISHES_SUB_CATEGORIES,
  FINISHES_PRESETS,
  FinishesPreset,
  FittingsSubCategory,
  FITTINGS_SUB_CATEGORIES,
  FITTINGS_PRESETS,
  FittingsPreset,
  ServicesSubCategory,
  SERVICES_SUB_CATEGORIES,
  SERVICES_PRESETS,
  ServicesPreset,
  ExternalSubCategory,
  EXTERNAL_SUB_CATEGORIES,
  EXTERNAL_PRESETS,
  ExternalPreset,
  ProvisionalSubCategory,
  PROVISIONAL_SUB_CATEGORIES,
  PROVISIONAL_PRESETS,
  ProvisionalPreset,
  ELEMENT_DEFAULT_UNITS,
  ELEMENT_DEFAULT_BOQ_SECTION,
  UNIT_NAMES,
  calculateGrossQuantity,
  calculateTotalDeductions,
  calculateNetQuantity,
  calculatePayableQuantity
} from '../types/takingOff';
import { REBAR_WEIGHTS_BS4466 } from './RateAnalysisPage';

interface TakingOffModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (item: TakingOffItem) => void;
  itemToEdit?: TakingOffItem | null;
  projects?: Project[];
  activeProjectId?: string;
  defaultProjectId?: string;
}

const ALL_ELEMENTS: ElementType[] = [
  'Blockwork',
  'Concrete',
  'Roofing',
  'Finishes',
  'Windows',
  'Doors',
  'Excavation',
  'Steelwork',
  'Plumbing',
  'Electrical',
  'Painting',
  'Flooring',
  'Other'
];

const ALL_UNITS: MeasurementUnit[] = ['m³', 'm²', 'm', 'nr', 'kg', 'ton', 'sum'];

export const TakingOffModal: React.FC<TakingOffModalProps> = ({
  isOpen,
  onClose,
  onSave,
  itemToEdit,
  projects = [],
  activeProjectId,
  defaultProjectId
}) => {
  const [currentStep, setCurrentStep] = useState<number>(1);
  
  const [formData, setFormData] = useState<TakingOffItem>(() => {
    if (itemToEdit) {
      return { 
        ...itemToEdit,
        projectId: itemToEdit.projectId || activeProjectId || (projects[0]?.id || ''),
        boqSection: itemToEdit.boqSection || ELEMENT_DEFAULT_BOQ_SECTION[itemToEdit.element] || 'Bill 4: Superstructure'
      };
    }
    return {
      id: '',
      projectId: activeProjectId || (projects[0]?.id || ''),
      boqSection: ELEMENT_DEFAULT_BOQ_SECTION['Blockwork'],
      itemReference: '',
      element: 'Blockwork',
      description: '',
      location: '',
      classificationCode: 'NRM2-10',
      unit: ELEMENT_DEFAULT_UNITS['Blockwork'],
      timesing: 1,
      length: 10,
      width: 0.225,
      height: 3,
      barDiameterMm: 16,
      massPerMeterKg: 1.579,
      deductions: [],
      wastePercentage: 5,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  if (!isOpen) return null;

  // Handle Element selection -> Auto-populate Unit & BOQ Section
  const handleSelectElement = (element: ElementType) => {
    const defaultUnit = ELEMENT_DEFAULT_UNITS[element];
    const defaultSection = ELEMENT_DEFAULT_BOQ_SECTION[element];

    setFormData(prev => ({
      ...prev,
      element,
      unit: defaultUnit,
      boqSection: defaultSection
    }));
  };

  const getRebarMass = (dia: number): number => {
    const found = REBAR_WEIGHTS_BS4466.find(w => w.diameter === dia);
    return found ? found.weight : 1.577;
  };

  const handleBarDiameterChange = (dia: number) => {
    const mass = getRebarMass(dia);
    setFormData(prev => ({
      ...prev,
      barDiameterMm: dia,
      massPerMeterKg: mass
    }));
  };

  const handleAddDeduction = () => {
    const newDed: DeductionItem = {
      id: 'ded-' + Date.now(),
      description: 'Opening Void',
      timesing: 1,
      length: 1.2,
      height: 1.5
    };
    setFormData(prev => ({
      ...prev,
      deductions: [...prev.deductions, newDed]
    }));
  };

  const handleRemoveDeduction = (id: string) => {
    setFormData(prev => ({
      ...prev,
      deductions: prev.deductions.filter(d => d.id !== id)
    }));
  };

  const handleUpdateDeduction = (id: string, field: keyof DeductionItem, value: any) => {
    setFormData(prev => ({
      ...prev,
      deductions: prev.deductions.map(d => d.id === id ? { ...d, [field]: value } : d)
    }));
  };

  // Validation state

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.description.trim()) {
      newErrors.description = 'Work description is required';
    }
    if (!formData.projectId) {
      newErrors.projectId = 'Please select a project';
    }
    if (formData.unit !== 'nr' && formData.unit !== 'sum') {
      if (!formData.length || formData.length <= 0) {
        newErrors.length = 'Length must be greater than 0';
      }
      if (formData.unit === 'm²' && (!formData.height || formData.height <= 0) && (!formData.width || formData.width <= 0)) {
        newErrors.height = 'Height or Width must be greater than 0';
      }
      if (formData.unit === 'm³') {
        if (!formData.width || formData.width <= 0) {
          newErrors.width = 'Width must be greater than 0';
        }
        if (!formData.height || formData.height <= 0) {
          newErrors.height = 'Height must be greater than 0';
        }
      }
    }
    if (formData.timesing < 1) {
      newErrors.timesing = 'Timesing must be at least 1';
    }
    if (formData.wastePercentage < 0 || formData.wastePercentage > 100) {
      newErrors.wastePercentage = 'Waste % must be between 0 and 100';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = () => {
    if (!validateForm()) return;

    const finalItem: TakingOffItem = {
      ...formData,
      id: formData.id || 'tak-' + Date.now(),
      itemReference: formData.itemReference || `TAK-${Math.floor(1000 + Math.random() * 9000)}`,
      updatedAt: new Date().toISOString()
    };
    onSave(finalItem);
    onClose();
  };

  const stepTitles = [
    'Element & Unit Selection',
    'Dynamic Measurement Calculator',
    'Waste & Quantity Allowances',
    'Dim Sheet Review & Finalize'
  ];

  const netQty = calculateNetQuantity(formData);
  const payableQty = calculatePayableQuantity(formData);

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6 transition-all duration-300">
      <div className="relative w-full max-w-4xl bg-surface-card rounded-3xl shadow-2xl overflow-hidden border border-surface-edge/20 flex flex-col max-h-[92vh]-95 duration-200">
        
        {/* Modal Header */}
        <div className="px-6 py-4 bg-surface-dark text-white flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center space-x-3">
            <div className="p-2.5 bg-brand-500/15 text-brand-400 rounded-xl border border-brand-500/30">
              <Calculator className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold tracking-tight text-white">
                {formData.id ? `Edit Take-Off — ${formData.itemReference}` : 'New Quantity Take-Off'}
              </h2>
              <p className="text-xs text-white/30">Step {currentStep} of 4 • {stepTitles[currentStep - 1]}</p>
            </div>
          </div>

          <button 
            onClick={onClose} 
            className="p-2 text-white/30 hover:text-white rounded-xl hover:bg-surface-dark/80 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Slide Progress Indicator Bar */}
        <div className="w-full bg-surface-dark/80 h-1.5 flex">
          <div 
            className="bg-gradient-to-r from-brand-500 via-teal-400 to-emerald-400 h-full transition-all duration-300 ease-out" 
            style={{ width: `${(currentStep / 4) * 100}%` }}
          />
        </div>

        {/* Wizard Slide Nav Pills */}
        <div className="px-6 py-3 bg-surface-dark/40 border-b border-surface-edge/30 flex items-center justify-between text-xs font-medium">
          {[1, 2, 3, 4].map((step) => {
            const isActive = currentStep === step;
            const isCompleted = currentStep > step;
            return (
              <React.Fragment key={step}>
                <button 
                  onClick={() => setCurrentStep(step)}
                  className={`flex items-center space-x-2 transition-all ${
                    isActive ? 'text-brand-600 font-bold' : isCompleted ? 'text-white/70' : 'text-white/30'
                  }`}
                >
                  <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs ${
                    isActive 
                      ? 'bg-brand-600 text-white font-bold shadow-md shadow-brand-500/30 ring-2 ring-brand-500/20' 
                      : isCompleted 
                      ? 'bg-brand-500/15 text-brand-400 font-bold' 
                      : 'bg-surface-edge/40 text-white/40'
                  }`}>
                    {isCompleted ? <Check className="w-3.5 h-3.5 stroke-[3]" /> : step}
                  </span>
                  <span className="hidden sm:inline">{stepTitles[step - 1]}</span>
                </button>
                {step < 4 && <div className="flex-1 h-0.5 mx-3 bg-surface-edge/40 hidden sm:block" />}
              </React.Fragment>
            );
          })}
        </div>

        {/* Slide Content Body */}
        <div className="p-6 overflow-y-auto flex-1 bg-surface-dark/40/50">
          
          {/* SLIDE 1: Element & Unit Selection */}
          {currentStep === 1 && (
            <div className="space-y-6">
              
              <div className="bg-surface-card p-5 rounded-2xl border border-surface-edge/30/80 shadow-sm space-y-4">
                <div>
                  <h3 className="text-xs font-bold text-white/90 uppercase tracking-wider flex items-center space-x-2">
                    <Layers className="w-4 h-4 text-brand-600" />
                    <span>1. Select Construction Element</span>
                  </h3>
                  <p className="text-xs text-white/40 mt-1">
                    Select a building element below. Its measurement unit will auto-populate automatically into the unit dropdown.
                  </p>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
                  {ALL_ELEMENTS.map((elem) => {
                    const isSelected = formData.element === elem;
                    const defaultUnit = ELEMENT_DEFAULT_UNITS[elem];
                    return (
                      <button
                        type="button"
                        key={elem}
                        onClick={() => handleSelectElement(elem)}
                        className={`p-3 text-left rounded-xl border transition-all flex flex-col justify-between group ${
                          isSelected 
                            ? 'border-brand-500 bg-brand-500/10/80 ring-2 ring-brand-500/20 shadow-sm' 
                            : 'border-surface-edge/30 hover:border-surface-edge/40 bg-surface-card hover:bg-surface-dark/40'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className={`text-xs font-bold ${isSelected ? 'text-brand-400' : 'text-white/70 group-hover:text-white'}`}>
                            {elem}
                          </span>
                          <span className={`px-2 py-0.5 text-[10px] font-extrabold rounded-md ${
                            isSelected ? 'bg-brand-500/15 text-brand-300' : 'bg-surface-dark/60 text-white/50'
                          }`}>
                            {defaultUnit}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-surface-card p-5 rounded-2xl border border-surface-edge/30/80 shadow-sm">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-white/70 mb-1">
                    Tied Construction Project *
                  </label>
                  <select 
                    value={formData.projectId || ''} 
                    onChange={(e) => setFormData({ ...formData, projectId: e.target.value })} 
                    className="input-field font-bold text-white bg-surface-dark/40 border-surface-edge/40"
                  >
                    <option value="">-- Select Project --</option>
                    {projects.map(p => (
                      <option key={p.id} value={p.id}>{p.name} [{p.projectCode}]</option>
                    ))}
                  </select>
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-white/70 mb-1">
                    BOQ Bill / Section Classification *
                  </label>
                  <select 
                    value={formData.boqSection || 'Bill 4: Superstructure'} 
                    onChange={(e) => setFormData({ ...formData, boqSection: e.target.value as BOQSection })} 
                    className="input-field font-bold text-indigo-400 bg-indigo-500/10 border-indigo-500/20"
                  >
                    {BOQ_SECTION_LIST.map(sec => (
                      <option key={sec} value={sec}>{sec}</option>
                    ))}
                  </select>
                </div>

                {/* DYNAMIC PRELIMINARIES SUB-CATEGORY & PRESETS SELECTOR */}
                {formData.boqSection === 'Bill 1: Preliminaries' && (
                  <div className="sm:col-span-2 bg-brand-500/5 p-4 rounded-2xl border border-brand-500/20 space-y-3">
                    <div>
                      <label className="block text-xs font-bold text-brand-400 mb-1 flex items-center space-x-1.5">
                        <Info className="w-4 h-4 text-brand-400" />
                        <span>Bill 1 Preliminaries Sub-Category *</span>
                      </label>
                      <select 
                        value={formData.preliminariesSubCategory || PRELIMINARIES_SUB_CATEGORIES[0]}
                        onChange={(e) => setFormData({ ...formData, preliminariesSubCategory: e.target.value as PreliminariesSubCategory })}
                        className="input-field font-bold text-brand-300 bg-surface-card border-brand-500/30 text-xs"
                      >
                        {PRELIMINARIES_SUB_CATEGORIES.map(cat => (
                          <option key={cat} value={cat}>{cat}</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <span className="text-[11px] font-bold text-brand-400 uppercase tracking-wider block mb-1.5">
                        Standard Preliminaries Preset Selector
                      </span>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-36 overflow-y-auto pr-1">
                        {PRELIMINARIES_PRESETS.map((preset) => (
                          <button
                            key={preset.code}
                            type="button"
                            onClick={() => {
                              setFormData({
                                ...formData,
                                preliminariesSubCategory: preset.subCategory,
                                classificationCode: preset.code,
                                description: preset.description,
                                unit: preset.defaultUnit,
                                element: 'Other'
                              });
                            }}
                            className="p-2 text-left bg-surface-card hover:bg-brand-500/15 border border-brand-500/20 rounded-xl transition-all text-[11px] space-y-0.5 group"
                          >
                            <div className="flex items-center justify-between">
                              <span className="font-mono font-bold text-brand-300 text-[10px]">{preset.code}</span>
                              <span className="font-bold text-indigo-300 text-[9px] uppercase px-1.5 py-0.2 bg-indigo-500/10 rounded">
                                {preset.defaultUnit}
                              </span>
                            </div>
                            <div className="font-extrabold text-white/90 group-hover:text-brand-300 truncate">{preset.title}</div>
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {/* DYNAMIC SUBSTRUCTURE SUB-CATEGORY & PRESETS SELECTOR */}
                {formData.boqSection === 'Bill 3: Substructure' && (
                  <div className="sm:col-span-2 bg-emerald-500/5 p-4 rounded-2xl border border-emerald-500/20 space-y-3">
                    <div>
                      <label className="block text-xs font-bold text-emerald-400 mb-1 flex items-center space-x-1.5">
                        <Info className="w-4 h-4 text-emerald-600" />
                        <span>Bill 3 Substructure Sub-Category *</span>
                      </label>
                      <select 
                        value={formData.substructureSubCategory || SUBSTRUCTURE_SUB_CATEGORIES[0]}
                        onChange={(e) => setFormData({ ...formData, substructureSubCategory: e.target.value as SubstructureSubCategory })}
                        className="input-field font-bold text-emerald-300 bg-surface-card border-emerald-500/30 text-xs"
                      >
                        {SUBSTRUCTURE_SUB_CATEGORIES.map(cat => (
                          <option key={cat} value={cat}>{cat}</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <span className="text-[11px] font-bold text-emerald-400 uppercase tracking-wider block mb-1.5">
                        Standard Substructure Preset Selector (BESMM4 / NRM2)
                      </span>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-36 overflow-y-auto pr-1">
                        {SUBSTRUCTURE_PRESETS.map((preset) => (
                          <button
                            key={preset.code}
                            type="button"
                            onClick={() => {
                              setFormData({
                                ...formData,
                                substructureSubCategory: preset.subCategory,
                                classificationCode: preset.code,
                                description: preset.description,
                                element: preset.defaultElement,
                                unit: preset.defaultUnit
                              });
                            }}
                            className="p-2 text-left bg-surface-card hover:bg-emerald-500/15 border border-emerald-500/20 rounded-xl transition-all text-[11px] space-y-0.5 group"
                          >
                            <div className="flex items-center justify-between">
                              <span className="font-mono font-bold text-emerald-800 text-[10px]">{preset.code}</span>
                              <span className="font-bold text-brand-300 text-[9px] uppercase px-1.5 py-0.2 bg-brand-500/10 rounded">
                                {preset.defaultUnit}
                              </span>
                            </div>
                            <div className="font-extrabold text-white/90 group-hover:text-emerald-300 truncate">{preset.title}</div>
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {/* DYNAMIC SUPERSTRUCTURE SUB-CATEGORY & PRESETS SELECTOR */}
                {formData.boqSection === 'Bill 4: Superstructure' && (
                  <div className="sm:col-span-2 bg-indigo-500/5 p-4 rounded-2xl border border-indigo-500/20 space-y-3">
                    <div>
                      <label className="block text-xs font-bold text-indigo-300 mb-1 flex items-center space-x-1.5">
                        <Info className="w-4 h-4 text-indigo-600" />
                        <span>Bill 4 Superstructure Sub-Category *</span>
                      </label>
                      <select 
                        value={formData.superstructureSubCategory || SUPERSTRUCTURE_SUB_CATEGORIES[0]}
                        onChange={(e) => setFormData({ ...formData, superstructureSubCategory: e.target.value as SuperstructureSubCategory })}
                        className="input-field font-bold text-indigo-300 bg-surface-card border-indigo-500/30 text-xs"
                      >
                        {SUPERSTRUCTURE_SUB_CATEGORIES.map(cat => (
                          <option key={cat} value={cat}>{cat}</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <span className="text-[11px] font-bold text-indigo-400 uppercase tracking-wider block mb-1.5">
                        Standard Superstructure Preset Selector (BESMM4 / NRM2)
                      </span>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-36 overflow-y-auto pr-1">
                        {SUPERSTRUCTURE_PRESETS.map((preset) => (
                          <button
                            key={preset.code}
                            type="button"
                            onClick={() => {
                              setFormData({
                                ...formData,
                                superstructureSubCategory: preset.subCategory,
                                classificationCode: preset.code,
                                description: preset.description,
                                element: preset.defaultElement,
                                unit: preset.defaultUnit
                              });
                            }}
                            className="p-2 text-left bg-surface-card hover:bg-indigo-500/15 border border-indigo-500/20 rounded-xl transition-all text-[11px] space-y-0.5 group"
                          >
                            <div className="flex items-center justify-between">
                              <span className="font-mono font-bold text-indigo-800 text-[10px]">{preset.code}</span>
                              <span className="font-bold text-brand-300 text-[9px] uppercase px-1.5 py-0.2 bg-brand-500/10 rounded">
                                {preset.defaultUnit}
                              </span>
                            </div>
                            <div className="font-extrabold text-white/90 group-hover:text-indigo-300 truncate">{preset.title}</div>
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {/* DYNAMIC FINISHES SUB-CATEGORY & PRESETS SELECTOR */}
                {formData.boqSection === 'Bill 5: Finishes' && (
                  <div className="sm:col-span-2 bg-teal-500/5 p-4 rounded-2xl border border-teal-500/20 space-y-3">
                    <div>
                      <label className="block text-xs font-bold text-teal-300 mb-1 flex items-center space-x-1.5">
                        <Info className="w-4 h-4 text-teal-600" />
                        <span>Bill 5 Finishes Sub-Category *</span>
                      </label>
                      <select 
                        value={formData.finishesSubCategory || FINISHES_SUB_CATEGORIES[0]}
                        onChange={(e) => setFormData({ ...formData, finishesSubCategory: e.target.value as FinishesSubCategory })}
                        className="input-field font-bold text-teal-300 bg-surface-card border-teal-300 text-xs"
                      >
                        {FINISHES_SUB_CATEGORIES.map(cat => (
                          <option key={cat} value={cat}>{cat}</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <span className="text-[11px] font-bold text-teal-400 uppercase tracking-wider block mb-1.5">
                        Standard Finishes Preset Selector (BESMM4 / NRM2)
                      </span>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-36 overflow-y-auto pr-1">
                        {FINISHES_PRESETS.map((preset) => (
                          <button
                            key={preset.code}
                            type="button"
                            onClick={() => {
                              setFormData({
                                ...formData,
                                finishesSubCategory: preset.subCategory,
                                classificationCode: preset.code,
                                description: preset.description,
                                element: preset.defaultElement,
                                unit: preset.defaultUnit
                              });
                            }}
                            className="p-2 text-left bg-surface-card hover:bg-teal-500/15 border border-teal-500/20 rounded-xl transition-all text-[11px] space-y-0.5 group"
                          >
                            <div className="flex items-center justify-between">
                              <span className="font-mono font-bold text-teal-800 text-[10px]">{preset.code}</span>
                              <span className="font-bold text-brand-300 text-[9px] uppercase px-1.5 py-0.2 bg-brand-500/10 rounded">
                                {preset.defaultUnit}
                              </span>
                            </div>
                            <div className="font-extrabold text-white/90 group-hover:text-teal-300 truncate">{preset.title}</div>
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {/* DYNAMIC FITTINGS & JOINERY SUB-CATEGORY & PRESETS SELECTOR */}
                {formData.boqSection === 'Bill 6: Fittings & Joinery' && (
                  <div className="sm:col-span-2 bg-purple-500/5 p-4 rounded-2xl border border-purple-500/20 space-y-3">
                    <div>
                      <label className="block text-xs font-bold text-purple-300 mb-1 flex items-center space-x-1.5">
                        <Info className="w-4 h-4 text-purple-600" />
                        <span>Bill 6 Fittings & Joinery Sub-Category *</span>
                      </label>
                      <select 
                        value={formData.fittingsSubCategory || FITTINGS_SUB_CATEGORIES[0]}
                        onChange={(e) => setFormData({ ...formData, fittingsSubCategory: e.target.value as FittingsSubCategory })}
                        className="input-field font-bold text-purple-300 bg-surface-card border-purple-300 text-xs"
                      >
                        {FITTINGS_SUB_CATEGORIES.map(cat => (
                          <option key={cat} value={cat}>{cat}</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <span className="text-[11px] font-bold text-purple-400 uppercase tracking-wider block mb-1.5">
                        Standard Fittings & Joinery Preset Selector (BESMM4 / NRM2)
                      </span>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-36 overflow-y-auto pr-1">
                        {FITTINGS_PRESETS.map((preset) => (
                          <button
                            key={preset.code}
                            type="button"
                            onClick={() => {
                              setFormData({
                                ...formData,
                                fittingsSubCategory: preset.subCategory,
                                classificationCode: preset.code,
                                description: preset.description,
                                element: preset.defaultElement,
                                unit: preset.defaultUnit
                              });
                            }}
                            className="p-2 text-left bg-surface-card hover:bg-purple-500/15 border border-purple-500/20 rounded-xl transition-all text-[11px] space-y-0.5 group"
                          >
                            <div className="flex items-center justify-between">
                              <span className="font-mono font-bold text-purple-800 text-[10px]">{preset.code}</span>
                              <span className="font-bold text-brand-300 text-[9px] uppercase px-1.5 py-0.2 bg-brand-500/10 rounded">
                                {preset.defaultUnit}
                              </span>
                            </div>
                            <div className="font-extrabold text-white/90 group-hover:text-purple-300 truncate">{preset.title}</div>
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {/* DYNAMIC SERVICES (MEP) SUB-CATEGORY & PRESETS SELECTOR */}
                {formData.boqSection === 'Bill 7: Services (MEP)' && (
                  <div className="sm:col-span-2 bg-cyan-500/5 p-4 rounded-2xl border border-cyan-500/20 space-y-3">
                    <div>
                      <label className="block text-xs font-bold text-cyan-300 mb-1 flex items-center space-x-1.5">
                        <Info className="w-4 h-4 text-cyan-600" />
                        <span>Bill 7 Services (MEP) Sub-Category *</span>
                      </label>
                      <select 
                        value={formData.servicesSubCategory || SERVICES_SUB_CATEGORIES[0]}
                        onChange={(e) => setFormData({ ...formData, servicesSubCategory: e.target.value as ServicesSubCategory })}
                        className="input-field font-bold text-cyan-300 bg-surface-card border-cyan-300 text-xs"
                      >
                        {SERVICES_SUB_CATEGORIES.map(cat => (
                          <option key={cat} value={cat}>{cat}</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <span className="text-[11px] font-bold text-cyan-400 uppercase tracking-wider block mb-1.5">
                        Standard Services (MEP) Preset Selector (NRM2 / BESMM4)
                      </span>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-36 overflow-y-auto pr-1">
                        {SERVICES_PRESETS.map((preset) => (
                          <button
                            key={preset.code}
                            type="button"
                            onClick={() => {
                              setFormData({
                                ...formData,
                                servicesSubCategory: preset.subCategory,
                                classificationCode: preset.code,
                                description: preset.description,
                                element: preset.defaultElement,
                                unit: preset.defaultUnit
                              });
                            }}
                            className="p-2 text-left bg-surface-card hover:bg-cyan-500/15 border border-cyan-500/20 rounded-xl transition-all text-[11px] space-y-0.5 group"
                          >
                            <div className="flex items-center justify-between">
                              <span className="font-mono font-bold text-cyan-800 text-[10px]">{preset.code}</span>
                              <span className="font-bold text-brand-300 text-[9px] uppercase px-1.5 py-0.2 bg-brand-500/10 rounded">
                                {preset.defaultUnit}
                              </span>
                            </div>
                            <div className="font-extrabold text-white/90 group-hover:text-cyan-300 truncate">{preset.title}</div>
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {/* DYNAMIC EXTERNAL WORKS SUB-CATEGORY & PRESETS SELECTOR */}
                {formData.boqSection === 'Bill 8: External Works' && (
                  <div className="sm:col-span-2 bg-emerald-950/10 p-4 rounded-2xl border border-emerald-500/30 space-y-3">
                    <div>
                      <label className="block text-xs font-bold text-emerald-300 mb-1 flex items-center space-x-1.5">
                        <Info className="w-4 h-4 text-emerald-300" />
                        <span>Bill 8 External Works Sub-Category *</span>
                      </label>
                      <select 
                        value={formData.externalSubCategory || EXTERNAL_SUB_CATEGORIES[0]}
                        onChange={(e) => setFormData({ ...formData, externalSubCategory: e.target.value as ExternalSubCategory })}
                        className="input-field font-bold text-emerald-300 bg-surface-card border-emerald-500/30 text-xs"
                      >
                        {EXTERNAL_SUB_CATEGORIES.map(cat => (
                          <option key={cat} value={cat}>{cat}</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <span className="text-[11px] font-bold text-emerald-400 uppercase tracking-wider block mb-1.5">
                        Standard External Works Preset Selector (BESMM4 / NRM2)
                      </span>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-36 overflow-y-auto pr-1">
                        {EXTERNAL_PRESETS.map((preset) => (
                          <button
                            key={preset.code}
                            type="button"
                            onClick={() => {
                              setFormData({
                                ...formData,
                                externalSubCategory: preset.subCategory,
                                classificationCode: preset.code,
                                description: preset.description,
                                element: preset.defaultElement,
                                unit: preset.defaultUnit
                              });
                            }}
                            className="p-2 text-left bg-surface-card hover:bg-emerald-500/15 border border-emerald-500/30 rounded-xl transition-all text-[11px] space-y-0.5 group"
                          >
                            <div className="flex items-center justify-between">
                              <span className="font-mono font-bold text-emerald-400 text-[10px]">{preset.code}</span>
                              <span className="font-bold text-brand-300 text-[9px] uppercase px-1.5 py-0.2 bg-brand-500/10 rounded">
                                {preset.defaultUnit}
                              </span>
                            </div>
                            <div className="font-extrabold text-white/90 group-hover:text-emerald-300 truncate">{preset.title}</div>
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {/* DYNAMIC PROVISIONAL / PC SUMS SUB-CATEGORY & PRESETS SELECTOR */}
                {formData.boqSection === 'Bill 9: Provisional / PC Sums' && (
                  <div className="sm:col-span-2 bg-brand-950/10 p-4 rounded-2xl border border-brand-500/30 space-y-3">
                    <div>
                      <label className="block text-xs font-bold text-brand-300 mb-1 flex items-center space-x-1.5">
                        <Info className="w-4 h-4 text-brand-300" />
                        <span>Bill 9 Provisional / PC Sums Sub-Category *</span>
                      </label>
                      <select 
                        value={formData.provisionalSubCategory || PROVISIONAL_SUB_CATEGORIES[0]}
                        onChange={(e) => setFormData({ ...formData, provisionalSubCategory: e.target.value as ProvisionalSubCategory })}
                        className="input-field font-bold text-brand-300 bg-surface-card border-brand-500/30 text-xs"
                      >
                        {PROVISIONAL_SUB_CATEGORIES.map(cat => (
                          <option key={cat} value={cat}>{cat}</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <span className="text-[11px] font-bold text-brand-400 uppercase tracking-wider block mb-1.5">
                        Standard Provisional & PC Sums Preset Selector (BESMM4 / NRM2)
                      </span>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-36 overflow-y-auto pr-1">
                        {PROVISIONAL_PRESETS.map((preset) => (
                          <button
                            key={preset.code}
                            type="button"
                            onClick={() => {
                              setFormData({
                                ...formData,
                                provisionalSubCategory: preset.subCategory,
                                classificationCode: preset.code,
                                description: preset.description,
                                element: preset.defaultElement,
                                unit: preset.defaultUnit
                              });
                            }}
                            className="p-2 text-left bg-surface-card hover:bg-brand-500/15 border border-brand-500/30 rounded-xl transition-all text-[11px] space-y-0.5 group"
                          >
                            <div className="flex items-center justify-between">
                              <span className="font-mono font-bold text-brand-400 text-[10px]">{preset.code}</span>
                              <span className="font-bold text-brand-300 text-[9px] uppercase px-1.5 py-0.2 bg-brand-500/10 rounded">
                                {preset.defaultUnit}
                              </span>
                            </div>
                            <div className="font-extrabold text-white/90 group-hover:text-brand-300 truncate">{preset.title}</div>
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                <div>
                  <label className="block text-xs font-bold text-white/70 mb-1">Element Selected</label>
                  <select 
                    value={formData.element} 
                    onChange={(e) => handleSelectElement(e.target.value as ElementType)} 
                    className="input-field font-semibold text-white/90"
                  >
                    {ALL_ELEMENTS.map(e => <option key={e} value={e}>{e}</option>)}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-white/70 mb-1">
                    Measurement Unit <span className="text-brand-600 font-normal">(Auto-Populated)</span>
                  </label>
                  <select 
                    value={formData.unit} 
                    onChange={(e) => setFormData({ ...formData, unit: e.target.value as MeasurementUnit })} 
                    className="input-field font-bold text-brand-300 bg-brand-500/10/40 border-brand-500/20"
                  >
                    {ALL_UNITS.map(u => (
                      <option key={u} value={u}>
                        {UNIT_NAMES[u]} [{u}]
                      </option>
                    ))}
                  </select>
                </div>

                <div className="sm:col-span-2">
                  <div className="flex items-center justify-between mb-1">
                    <label className="block text-xs font-bold text-white/70">Work Description *</label>
                    <button
                      type="button"
                      onClick={() => {
                        let activeSubCat = '';
                        if (formData.boqSection === 'Bill 1: Preliminaries') activeSubCat = formData.preliminariesSubCategory || '';
                        else if (formData.boqSection === 'Bill 3: Substructure') activeSubCat = formData.substructureSubCategory || '';
                        else if (formData.boqSection === 'Bill 4: Superstructure') activeSubCat = formData.superstructureSubCategory || '';
                        else if (formData.boqSection === 'Bill 5: Finishes') activeSubCat = formData.finishesSubCategory || '';
                        else if (formData.boqSection === 'Bill 6: Fittings & Joinery') activeSubCat = formData.fittingsSubCategory || '';
                        else if (formData.boqSection === 'Bill 7: Services (MEP)') activeSubCat = formData.servicesSubCategory || '';
                        else if (formData.boqSection === 'Bill 8: External Works') activeSubCat = formData.externalSubCategory || '';
                        else if (formData.boqSection === 'Bill 9: Provisional / PC Sums') activeSubCat = formData.provisionalSubCategory || '';

                        const autoDesc = `${formData.element} works under ${formData.boqSection}${activeSubCat ? ` (${activeSubCat})` : ''} measured in ${UNIT_NAMES[formData.unit]} [${formData.unit}], executed strictly to NRM2 / BESMM4 standard specifications including all labor, scaffolding, materials and equipment overheads.`;
                        setFormData({ ...formData, description: autoDesc });
                      }}
                      className="px-2.5 py-0.5 bg-brand-500/10 hover:bg-brand-500/15 text-brand-300 border border-brand-500/20 rounded-lg text-[10px] font-bold flex items-center space-x-1 transition-all"
                      title="Auto-compose standard trade description based on selected BOQ section and element"
                    >
                      <Sparkles className="w-3 h-3 text-brand-600" />
                      <span>Auto-Generate Description</span>
                    </button>
                  </div>
                  <textarea 
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    rows={2} 
                    placeholder="e.g., 225mm Thick Hollow Sandcrete Blockwork in 1:4 cement mortar with plasticizer (Click Auto-Generate or select presets above to populate instantly)..." 
                    className={`input-field text-xs font-medium ${errors.description ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-500/20' : ''}`}
                  />
                  {errors.description && (
                    <p className="text-[10px] text-rose-600 font-bold mt-1">{errors.description}</p>
                  )}
                  <p className="text-[10px] text-white/30 mt-1">
                    💡 Description is 100% editable. Click any preset card above or click "Auto-Generate Description" to auto-populate text without typing from scratch!
                  </p>
                </div>

                <div>
                  <label className="block text-xs font-bold text-white/70 mb-1">Location / Zone Reference</label>
                  <input 
                    type="text" 
                    value={formData.location}
                    onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                    placeholder="e.g. Ground Floor Perimeter Walls Grid A-D" 
                    className="input-field text-xs" 
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-white/70 mb-1">Classification Code (NRM2 / SMM7)</label>
                  <input 
                    type="text" 
                    value={formData.classificationCode}
                    onChange={(e) => setFormData({ ...formData, classificationCode: e.target.value })}
                    placeholder="e.g. F10/110" 
                    className="input-field text-xs font-mono" 
                  />
                </div>
              </div>

            </div>
          )}

          {/* SLIDE 2: Dynamic Measurement Calculator Screen */}
          {currentStep === 2 && (
            <div className="space-y-6">
              
              <div className="bg-surface-card p-5 rounded-2xl border border-surface-edge/30/80 shadow-sm space-y-4">
                
                <div className="flex items-center justify-between border-b border-surface-edge/20 pb-3">
                  <div>
                    <h3 className="text-xs font-bold text-white/90 uppercase tracking-wider flex items-center space-x-2">
                      <Calculator className="w-4 h-4 text-brand-600" />
                      <span>2. Calculator Screen — [{UNIT_NAMES[formData.unit]}]</span>
                    </h3>
                    <p className="text-xs text-white/40 mt-0.5">
                      Input dimension parameters for {formData.element} ({formData.unit})
                    </p>
                  </div>
                  <div className="px-4 py-2 bg-brand-500/10 border border-brand-500/20/80 rounded-xl text-right">
                    <span className="text-[10px] text-brand-600 block font-semibold uppercase tracking-wider">Net Computed Quantity</span>
                    <span className="text-lg font-black text-brand-300">{netQty.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} {formData.unit}</span>
                  </div>
                </div>

                <div className="bg-surface-dark/40 p-4 rounded-xl border border-surface-edge/30 flex items-center space-x-4">
                  <div>
                    <label className="block text-xs font-bold text-white/70 mb-1">Timesing / Count Multiplier</label>
                    <div className="flex items-center space-x-2">
                      <input 
                        type="number" 
                        min="1" 
                        step="1"
                        value={formData.timesing}
                        onChange={(e) => setFormData({ ...formData, timesing: parseFloat(e.target.value) || 1 })}
                        className="input-field w-28 text-center font-black text-white/90 text-sm" 
                      />
                      <span className="text-sm font-black text-white/30">×</span>
                    </div>
                  </div>
                  <span className="text-xs text-white/40 pt-5">
                    Multiply identical sections (e.g., 2 opposing walls or 4 identical beams).
                  </span>
                </div>

                {formData.unit === 'm³' && (
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div className="bg-blue-500/10/60 p-4 rounded-xl border border-blue-500/20">
                        <label className="block text-xs font-bold text-white/70 mb-1">Length (m)</label>
                        <input 
                          type="number" 
                          step="0.01" 
                          value={formData.length || ''}
                          onChange={(e) => setFormData({ ...formData, length: parseFloat(e.target.value) || 0 })}
                          placeholder="0.00" 
                          className="input-field font-bold text-white" 
                        />
                      </div>
                      <div className="bg-blue-500/10/60 p-4 rounded-xl border border-blue-500/20">
                        <label className="block text-xs font-bold text-white/70 mb-1">Width / Breadth (m)</label>
                        <input 
                          type="number" 
                          step="0.01" 
                          value={formData.width || ''}
                          onChange={(e) => setFormData({ ...formData, width: parseFloat(e.target.value) || 0 })}
                          placeholder="0.00" 
                          className="input-field font-bold text-white" 
                        />
                      </div>
                      <div className="bg-blue-500/10/60 p-4 rounded-xl border border-blue-500/20">
                        <label className="block text-xs font-bold text-white/70 mb-1">Height / Depth (m)</label>
                        <input 
                          type="number" 
                          step="0.01" 
                          value={formData.height || ''}
                          onChange={(e) => setFormData({ ...formData, height: parseFloat(e.target.value) || 0 })}
                          placeholder="0.00" 
                          className="input-field font-bold text-white" 
                        />
                      </div>
                    </div>
                    <div className="p-3 bg-surface-dark/60 rounded-xl text-xs text-white/50 flex items-center justify-between font-mono">
                      <span>Volume = Timesing × L × W × H</span>
                      <span className="font-bold text-white">Gross: {calculateGrossQuantity(formData).toFixed(3)} m³</span>
                    </div>
                  </div>
                )}

                {formData.unit === 'm²' && (
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="bg-emerald-500/10/60 p-4 rounded-xl border border-emerald-100">
                        <label className="block text-xs font-bold text-white/70 mb-1">Length (m)</label>
                        <input 
                          type="number" 
                          step="0.01" 
                          value={formData.length || ''}
                          onChange={(e) => setFormData({ ...formData, length: parseFloat(e.target.value) || 0 })}
                          placeholder="0.00" 
                          className="input-field font-bold text-white" 
                        />
                      </div>
                      <div className="bg-emerald-500/10/60 p-4 rounded-xl border border-emerald-100">
                        <label className="block text-xs font-bold text-white/70 mb-1">Height / Width (m)</label>
                        <input 
                          type="number" 
                          step="0.01" 
                          value={formData.height || ''}
                          onChange={(e) => setFormData({ ...formData, height: parseFloat(e.target.value) || 0 })}
                          placeholder="0.00" 
                          className="input-field font-bold text-white" 
                        />
                      </div>
                    </div>

                    <div className="border border-surface-edge/30 rounded-2xl overflow-hidden mt-4 bg-surface-card shadow-sm">
                      <div className="px-4 py-3 bg-surface-dark/60 flex items-center justify-between border-b border-surface-edge/30">
                        <span className="text-xs font-extrabold text-white/70 uppercase tracking-wider">Opening Voids & Deductions (Windows / Doors)</span>
                        <button 
                          type="button" 
                          onClick={handleAddDeduction}
                          className="px-3 py-1.5 text-xs font-bold bg-surface-card border border-surface-edge/40 hover:bg-surface-dark/40 text-brand-300 rounded-lg shadow-sm flex items-center space-x-1"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>Add Deduction Void</span>
                        </button>
                      </div>

                      {formData.deductions.length === 0 ? (
                        <div className="p-4 text-center text-xs text-white/30 italic">
                          No void deductions added. Click '+ Add Deduction Void' to deduct windows/doors.
                        </div>
                      ) : (
                        <div className="divide-y divide-surface-edge/20">
                          {formData.deductions.map((d) => (
                            <div key={d.id} className="p-3 grid grid-cols-12 gap-2 items-center text-xs bg-surface-dark/40/40">
                              <div className="col-span-4">
                                <input 
                                  type="text" 
                                  value={d.description}
                                  onChange={(e) => handleUpdateDeduction(d.id, 'description', e.target.value)}
                                  placeholder="Void description (e.g. Window W1)" 
                                  className="input-field text-xs" 
                                />
                              </div>
                              <div className="col-span-2">
                                <input 
                                  type="number" 
                                  step="1"
                                  min="1"
                                  value={d.timesing}
                                  onChange={(e) => handleUpdateDeduction(d.id, 'timesing', parseFloat(e.target.value) || 1)}
                                  placeholder="Times" 
                                  className="input-field text-xs text-center font-bold" 
                                />
                              </div>
                              <div className="col-span-2">
                                <input 
                                  type="number" 
                                  step="0.01"
                                  value={d.length}
                                  onChange={(e) => handleUpdateDeduction(d.id, 'length', parseFloat(e.target.value) || 0)}
                                  placeholder="L (m)" 
                                  className="input-field text-xs" 
                                />
                              </div>
                              <div className="col-span-2">
                                <input 
                                  type="number" 
                                  step="0.01"
                                  value={d.height}
                                  onChange={(e) => handleUpdateDeduction(d.id, 'height', parseFloat(e.target.value) || 0)}
                                  placeholder="H (m)" 
                                  className="input-field text-xs" 
                                />
                              </div>
                              <div className="col-span-2 flex items-center justify-end space-x-2">
                                <span className="font-mono font-bold text-rose-600 text-xs">
                                  -{(d.timesing * d.length * d.height).toFixed(2)} m²
                                </span>
                                <button 
                                  type="button" 
                                  onClick={() => handleRemoveDeduction(d.id)}
                                  className="p-1 text-white/30 hover:text-rose-600 rounded"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {formData.unit === 'm' && (
                  <div className="bg-indigo-500/10/60 p-4 rounded-xl border border-indigo-100">
                    <label className="block text-xs font-bold text-white/70 mb-1">Total Linear Length (m)</label>
                    <input 
                      type="number" 
                      step="0.01" 
                      value={formData.length || ''}
                      onChange={(e) => setFormData({ ...formData, length: parseFloat(e.target.value) || 0 })}
                      placeholder="0.00" 
                      className="input-field font-bold text-white" 
                    />
                  </div>
                )}

                {formData.unit === 'nr' && (
                  <div className="bg-brand-500/10/60 p-4 rounded-xl border border-brand-100 flex items-center justify-between">
                    <div>
                      <span className="text-xs font-bold text-brand-400 block">Itemized Item Count</span>
                      <span className="text-xs text-brand-300">Calculated directly using the Timesing count multiplier field above.</span>
                    </div>
                    <span className="text-2xl font-black text-brand-400">{calculateGrossQuantity(formData)} nr</span>
                  </div>
                )}

                {(formData.unit === 'kg' || formData.unit === 'ton') && (
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-white/70 mb-1">Bar Diameter</label>
                      <select 
                        value={formData.barDiameterMm || 16}
                        onChange={(e) => handleBarDiameterChange(parseInt(e.target.value))}
                        className="input-field font-bold text-white/90"
                      >
                        {REBAR_WEIGHTS_BS4466.map((w) => (
                          <option key={w.diameter} value={w.diameter}>
                            Y{w.diameter} ({w.weight} kg/m)
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-white/70 mb-1">Total Bar Length (m)</label>
                      <input 
                        type="number" 
                        step="0.01" 
                        value={formData.length || ''}
                        onChange={(e) => setFormData({ ...formData, length: parseFloat(e.target.value) || 0 })}
                        placeholder="0.00" 
                        className="input-field font-bold text-white" 
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-white/70 mb-1">Mass per Meter (kg/m)</label>
                      <input 
                        type="number" 
                        value={formData.massPerMeterKg || 1.579}
                        readOnly 
                        className="input-field bg-surface-dark/60 font-mono text-white/50" 
                      />
                    </div>
                  </div>
                )}

              </div>

            </div>
          )}

          {/* SLIDE 3: Waste & Physical Quantity Allowances */}
          {currentStep === 3 && (
            <div className="space-y-6">
              <div className="bg-surface-card p-6 rounded-2xl border border-surface-edge/30/80 shadow-sm space-y-6">
                
                <div>
                  <h3 className="text-xs font-bold text-white/90 uppercase tracking-wider flex items-center space-x-2">
                    <Percent className="w-4 h-4 text-brand-600" />
                    <span>3. Waste & Physical Quantity Margin</span>
                  </h3>
                  <p className="text-xs text-white/40 mt-1">
                    Specify waste allowances for cutting, breakage, and lap margins. Note: This inflates the payable quantity sent to BOQ. To avoid double-counting, coordinate with the Rate Analysis handling/spillage waste settings.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div className="bg-brand-500/5 p-5 rounded-2xl border border-brand-500/20 space-y-3">
                    <label className="block text-xs font-extrabold text-brand-400">
                      Waste & Cutting Allowance (%)
                    </label>
                    <div className="flex items-center space-x-3">
                      <input 
                        type="number" 
                        step="0.5" 
                        min="0" 
                        max="30"
                        value={formData.wastePercentage}
                        onChange={(e) => setFormData({ ...formData, wastePercentage: parseFloat(e.target.value) || 0 })}
                        className="input-field w-28 font-black text-brand-400 text-center text-sm" 
                      />
                      <span className="text-xs text-brand-300 font-bold">% Standard Waste</span>
                    </div>
                    <span className="text-[11px] text-brand-300 block">
                      Standard industry waste allowance for {formData.element} is typically 5.0% - 7.0%.
                    </span>
                  </div>

                  <div className="bg-emerald-500/5 p-5 rounded-2xl border border-emerald-500/20 flex flex-col justify-between">
                    <span className="text-xs font-extrabold text-emerald-400 uppercase tracking-wider">
                      Payable Quantity Summary
                    </span>
                    <div className="space-y-1">
                      <div className="text-xs text-emerald-300 flex justify-between">
                        <span>Net Quantity (from dimensions):</span>
                        <span className="font-mono font-bold">{netQty.toFixed(2)} {formData.unit}</span>
                      </div>
                      <div className="text-xs text-brand-300 flex justify-between">
                        <span>Waste Margin (+{formData.wastePercentage}%):</span>
                        <span className="font-mono font-bold">+{(payableQty - netQty).toFixed(2)} {formData.unit}</span>
                      </div>
                      <div className="text-sm font-black text-emerald-400 flex justify-between border-t border-emerald-500/20/80 pt-2">
                        <span>Total Payable Quantity:</span>
                        <span className="font-mono">{payableQty.toFixed(2)} {formData.unit}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Information Callout */}
                <div className="bg-surface-dark text-slate-300 p-4 rounded-xl text-xs flex items-start space-x-3">
                  <Info className="w-5 h-5 text-brand-400 flex-shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold text-white block">Rate Analysis & Billing Separation Note:</span>
                    <span>
                      Taking-Off concentrates strictly on physical quantity calculations. Composite rates, material build-ups, and unit rate analyses are handled in the separate <strong>Rate Analysis Module</strong> and automatically populated during Billing/BOQ compilation.
                    </span>
                  </div>
                </div>

              </div>
            </div>
          )}

          {/* SLIDE 4: Standard QS Dim Sheet Review */}
          {currentStep === 4 && (
            <div className="space-y-6">
              <div className="bg-surface-card p-5 rounded-2xl border border-surface-edge/30/80 shadow-sm space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-bold text-white/90 uppercase tracking-wider flex items-center space-x-2">
                    <FileText className="w-4 h-4 text-emerald-600" />
                    <span>4. Quantity Surveying Dim Sheet Preview</span>
                  </h3>
                  <span className="px-3 py-1 bg-emerald-500/15 text-emerald-800 rounded-full text-xs font-bold">
                    Ready to Save
                  </span>
                </div>

                <div className="font-mono border-2 border-brand-900/20 bg-brand-500/10/20 rounded-2xl overflow-hidden shadow-inner text-xs">
                  <div className="bg-brand-900 text-brand-50 px-4 py-2 flex items-center justify-between font-sans">
                    <span className="font-bold">DIMENSION PAPER SHEET — {formData.classificationCode}</span>
                    <span className="text-xs text-brand-200 font-mono">Ref: {formData.itemReference || 'NEW-ENTRY'}</span>
                  </div>

                  <div className="grid grid-cols-12 bg-brand-500/10 text-brand-400 font-extrabold border-b border-brand-500/20 p-2.5 text-center">
                    <div className="col-span-2 border-r border-brand-500/20">Timesing</div>
                    <div className="col-span-3 border-r border-brand-500/20">Dimension (m)</div>
                    <div className="col-span-3 border-r border-brand-500/20">Result ({formData.unit})</div>
                    <div className="col-span-4">Description & Location</div>
                  </div>

                  <div className="p-3 divide-y divide-brand-200/60 bg-surface-card/80">
                    <div className="grid grid-cols-12 py-2 items-center">
                      <div className="col-span-2 text-center font-bold text-white border-r border-brand-500/20">
                        {formData.timesing} /
                      </div>
                      <div className="col-span-3 text-center border-r border-brand-500/20">
                        {formData.unit === 'm³' && (
                          <>
                            <div>{formData.length?.toFixed(2)}</div>
                            <div>{formData.width?.toFixed(2)}</div>
                            <div>{formData.height?.toFixed(2)}</div>
                          </>
                        )}
                        {formData.unit === 'm²' && (
                          <>
                            <div>{formData.length?.toFixed(2)}</div>
                            <div>{formData.height?.toFixed(2)}</div>
                          </>
                        )}
                        {formData.unit === 'm' && <div>{formData.length?.toFixed(2)}</div>}
                        {formData.unit === 'nr' && <div>1.00</div>}
                        {(formData.unit === 'kg' || formData.unit === 'ton') && (
                          <>
                            <div>{formData.length?.toFixed(2)}m</div>
                            <div className="text-[10px] text-white/40">Y{formData.barDiameterMm}</div>
                          </>
                        )}
                      </div>
                      <div className="col-span-3 text-center font-bold text-white border-r border-brand-500/20">
                        {calculateGrossQuantity(formData).toFixed(2)}
                      </div>
                      <div className="col-span-4 pl-3 font-sans text-white/70">
                        <div className="font-bold text-white">{formData.element} — {formData.description}</div>
                        <div className="text-[10px] text-white/40">Zone: {formData.location}</div>
                      </div>
                    </div>

                    {/* Deductions */}
                    {formData.deductions.map((d) => (
                      <div key={d.id} className="grid grid-cols-12 py-2 items-center text-rose-800 bg-rose-50/50">
                        <div className="col-span-2 text-center font-bold border-r border-brand-500/20">
                          DDT {d.timesing} /
                        </div>
                        <div className="col-span-3 text-center border-r border-brand-500/20">
                          <div>{d.length.toFixed(2)}</div>
                          <div>{d.height.toFixed(2)}</div>
                        </div>
                        <div className="col-span-3 text-center font-bold border-r border-brand-500/20">
                          -{(d.timesing * d.length * d.height).toFixed(2)}
                        </div>
                        <div className="col-span-4 pl-3 font-sans text-xs">
                          Deduct: {d.description}
                        </div>
                      </div>
                    ))}

                    {/* Summary Row */}
                    <div className="grid grid-cols-12 pt-3 font-sans text-xs border-t-2 border-slate-900">
                      <div className="col-span-8 pr-4 text-right font-bold text-white/70">Net Quantity:</div>
                      <div className="col-span-4 font-bold text-white">{netQty.toFixed(2)} {formData.unit}</div>

                      <div className="col-span-8 pr-4 text-right font-bold text-white/70">Waste Margin ({formData.wastePercentage}%):</div>
                      <div className="col-span-4 font-bold text-brand-300">+{(payableQty - netQty).toFixed(2)} {formData.unit}</div>

                      <div className="col-span-8 pr-4 text-right font-black text-white text-sm">Payable Quantity:</div>
                      <div className="col-span-4 font-black text-brand-300 text-sm">{payableQty.toFixed(2)} {formData.unit}</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

        </div>

        {/* Modal Footer Controls */}
        <div className="px-6 py-4 bg-surface-dark/60 border-t border-surface-edge/30 flex items-center justify-between">
          <div>
            {currentStep > 1 && (
              <button 
                type="button" 
                onClick={() => setCurrentStep(prev => prev - 1)}
                className="px-4 py-2 bg-surface-card border border-surface-edge/40 text-white/70 font-bold text-xs rounded-xl shadow-sm hover:bg-surface-dark/40 transition-colors flex items-center space-x-1"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>Previous Slide</span>
              </button>
            )}
          </div>

          <div className="flex items-center space-x-3">
            <button 
              type="button" 
              onClick={onClose} 
              className="px-4 py-2 text-white/50 hover:text-white font-bold text-xs transition-colors"
            >
              Cancel
            </button>

            {currentStep < 4 ? (
              <button 
                type="button" 
                onClick={() => setCurrentStep(prev => prev + 1)}
                className="px-5 py-2.5 bg-brand-600 hover:bg-brand-700 text-white font-bold text-xs rounded-xl shadow-md transition-all flex items-center space-x-2"
              >
                <span>Next Slide</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            ) : (
              <button 
                type="button" 
                onClick={handleSave}
                className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs rounded-xl shadow-lg transition-all flex items-center space-x-2"
              >
                <Check className="w-4 h-4 stroke-[3]" />
                <span>Save Take-Off Item</span>
              </button>
            )}
          </div>

          {/* Validation Error Summary */}
          {Object.keys(errors).length > 0 && (
            <div className="mt-2 px-4 py-2 bg-rose-50 border border-rose-200 rounded-xl">
              <p className="text-[10px] font-bold text-rose-700">
                Please fix {Object.keys(errors).length} validation error{Object.keys(errors).length > 1 ? 's' : ''} before saving:
              </p>
              <ul className="mt-1 space-y-0.5">
                {Object.entries(errors).map(([field, msg]) => (
                  <li key={field} className="text-[10px] text-rose-600">• {msg}</li>
                ))}
              </ul>
            </div>
          )}
        </div>

      </div>
    </div>
  );
};
