import React, { useState } from 'react';
import { X, Check, Filter, Layers, Info } from 'lucide-react';
import { BOQSection, BOQ_SECTION_LIST } from '../types/takingOff';

interface ActiveCategoriesModalProps {
  projectName: string;
  activeSections: BOQSection[];
  onSaveActiveSections: (sections: BOQSection[]) => void;
  onClose: () => void;
}

export const ActiveCategoriesModal: React.FC<ActiveCategoriesModalProps> = ({
  projectName,
  activeSections,
  onSaveActiveSections,
  onClose
}) => {
  const [selectedSections, setSelectedSections] = useState<BOQSection[]>(activeSections || BOQ_SECTION_LIST);

  const toggleSection = (sec: BOQSection) => {
    if (selectedSections.includes(sec)) {
      if (selectedSections.length === 1) return; // Must keep at least 1
      setSelectedSections(selectedSections.filter(s => s !== sec));
    } else {
      setSelectedSections([...selectedSections, sec]);
    }
  };

  const handleSelectAll = () => {
    setSelectedSections(BOQ_SECTION_LIST);
  };

  const handleSelectMeasuredOnly = () => {
    // Select default active core bills (Substructure, Superstructure, Finishes, Services)
    setSelectedSections([
      'Bill 1: Preliminaries',
      'Bill 3: Substructure',
      'Bill 4: Superstructure',
      'Bill 5: Finishes',
      'Bill 7: Services (MEP)',
      'Bill 10: Grand Summary'
    ]);
  };

  return (
    <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-surface-card rounded-3xl max-w-xl w-full p-6 shadow-2xl space-y-5 border border-surface-edge/20 duration-150">
        
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-surface-edge/20 pb-3">
          <div className="flex items-center space-x-2.5">
            <div className="w-9 h-9 rounded-xl bg-brand-500/10 border border-brand-500/20 flex items-center justify-center text-brand-600">
              <Filter className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-black text-white text-base">Active BOQ Categories Configuration</h3>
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

        <div className="p-3 bg-amber-500/10 rounded-2xl border border-amber-500/20 flex items-start space-x-2.5">
          <Info className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
          <p className="text-xs text-amber-400 font-medium">
            Uncheck any BOQ Bill Section or trade category not required for this project. Ignored categories will be omitted from the final Bill of Quantities, Grand Summary, and Material/Procurement Schedules.
          </p>
        </div>

        {/* Action Preset Buttons */}
        <div className="flex items-center space-x-2 text-xs">
          <button
            type="button"
            onClick={handleSelectAll}
            className="px-3 py-1.5 bg-surface-dark/60 hover:bg-surface-edge/40 text-white/70 font-bold rounded-xl"
          >
            Select All 10 Bills
          </button>
          <button
            type="button"
            onClick={handleSelectMeasuredOnly}
            className="px-3 py-1.5 bg-brand-500/10 hover:bg-brand-500/15 text-brand-300 font-bold rounded-xl"
          >
            Standard Building Preset (6 Core Bills)
          </button>
        </div>

        {/* Bill Checkbox List */}
        <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
          {BOQ_SECTION_LIST.map((sec) => {
            const isChecked = selectedSections.includes(sec);

            return (
              <div
                key={sec}
                onClick={() => toggleSection(sec)}
                className={`p-3 rounded-2xl border cursor-pointer flex items-center justify-between transition-all ${
                  isChecked
                    ? 'bg-surface-card border-brand-500 shadow-sm'
                    : 'bg-surface-dark/40 border-surface-edge/30 opacity-60'
                }`}
              >
                <div className="flex items-center space-x-3">
                  <div className={`w-5 h-5 rounded-md flex items-center justify-center border transition-all ${
                    isChecked ? 'bg-brand-600 border-brand-600 text-white' : 'border-surface-edge/40 bg-surface-card'
                  }`}>
                    {isChecked && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                  </div>
                  <span className={`text-xs font-extrabold ${isChecked ? 'text-white' : 'text-white/40 line-through'}`}>
                    {sec}
                  </span>
                </div>

                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                  isChecked ? 'bg-emerald-500/15 text-emerald-800' : 'bg-surface-edge/40 text-white/50'
                }`}>
                  {isChecked ? 'ACTIVE IN BOQ' : 'IGNORED'}
                </span>
              </div>
            );
          })}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between pt-3 border-t border-surface-edge/20">
          <span className="text-xs font-bold text-white/50">
            {selectedSections.length} of {BOQ_SECTION_LIST.length} Bills Selected
          </span>
          <button
            onClick={() => {
              onSaveActiveSections(selectedSections);
              onClose();
            }}
            className="btn-primary text-xs"
          >
            Save & Apply to BOQ
          </button>
        </div>

      </div>
    </div>
  );
};
