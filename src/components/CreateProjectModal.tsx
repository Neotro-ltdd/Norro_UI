import React, { useState } from 'react';
import { Building2, X, Plus, Calendar, DollarSign, MapPin, Check, Sparkles, AlertTriangle } from 'lucide-react';
import { Project } from '../types/takingOff';
import { User } from '../types/user';

interface CreateProjectModalProps {
  isOpen: boolean;
  currentUser: User;
  onAddProject: (newProject: Project) => Promise<void> | void;
  onClose: () => void;
}

export const CreateProjectModal: React.FC<CreateProjectModalProps> = ({
  isOpen,
  currentUser,
  onAddProject,
  onClose
}) => {
  const defaultCode = `PRJ-QS-${Math.floor(100 + Math.random() * 900)}`;
  
  const [projectCode, setProjectCode] = useState(defaultCode);
  const [name, setName] = useState('');
  const [clientName, setClientName] = useState('');
  const [location, setLocation] = useState('Victoria Island, Lagos');
  const [startDate, setStartDate] = useState(new Date().toISOString().split('T')[0]);
  const [completionDate, setCompletionDate] = useState('2027-12-31');
  const [budget, setBudget] = useState<number>(250000000);
  const [description, setDescription] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !clientName) return;

    setError(null);
    setIsSubmitting(true);

    try {
      const newProject: Project = {
        id: 'prj-' + Date.now(),
        projectCode: projectCode || defaultCode,
        name,
        clientName,
        location,
        startDate,
        completionDate,
        status: 'Active',
        budget: Number(budget) || 100000000,
        description: description || 'New commercial construction project taking-off & cost estimation workspace.',
        createdByUserId: currentUser.id,
        createdByUserName: currentUser.fullName,
        drawings: []
      };

      await onAddProject(newProject);
      onClose();
    } catch (err: any) {
      console.error('Create project submission error:', err);
      const msg = err.response?.data?.message || err.message || 'Failed to save project to server database. Please verify backend connection or credentials.';
      setError(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
      <div className="bg-surface-card rounded-3xl max-w-2xl w-full p-6 sm:p-8 shadow-2xl space-y-6 border border-surface-edge/20 duration-200 relative overflow-hidden">
        
        {/* Top Accent Line */}
        <div className="h-2 w-full bg-gradient-to-r from-brand-600 to-teal-400 absolute top-0 left-0"></div>

        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-surface-edge/20 pb-4">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-2xl bg-brand-500/10 text-brand-600 flex items-center justify-center border border-brand-500/20 shadow-sm">
              <Building2 className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-xl font-black text-white tracking-tight">Create New Quantity Surveying Project</h2>
              <p className="text-xs text-white/40 font-medium">Set up a fresh project workspace for drawings, taking-off & BOQ bill generation</p>
            </div>
          </div>

          <button onClick={onClose} className="p-1.5 text-white/30 hover:text-white/50 rounded-xl hover:bg-surface-dark/60">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Error Alert Banner */}
        {error && (
          <div className="p-4 bg-rose-50 border border-rose-200 text-rose-800 rounded-2xl text-xs font-bold flex items-start space-x-3">
            <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
            <div>
              <div className="font-extrabold text-rose-900">Project Save Error</div>
              <div>{error}</div>
            </div>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-bold text-white/70 mb-1">Project Code *</label>
              <input
                type="text"
                required
                value={projectCode}
                onChange={(e) => setProjectCode(e.target.value)}
                className="input-field text-xs font-mono font-bold"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-white/70 mb-1">Project Title / Name *</label>
              <input
                type="text"
                required
                placeholder="e.g. Atlantic Heights Commercial Tower"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="input-field text-xs font-bold"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-white/70 mb-1">Client / Employer Name *</label>
              <input
                type="text"
                required
                placeholder="e.g. Chevron Nigeria Staff Cooperative"
                value={clientName}
                onChange={(e) => setClientName(e.target.value)}
                className="input-field text-xs font-semibold"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-white/70 mb-1">Project Location</label>
              <div className="relative">
                <MapPin className="w-4 h-4 text-white/30 absolute left-3 top-3" />
                <input
                  type="text"
                  placeholder="e.g. Lekki Phase 1, Lagos"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="input-field pl-9 text-xs font-semibold"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-bold text-white/70 mb-1">Estimated Budget (NGN)</label>
              <input
                type="number"
                value={budget}
                onChange={(e) => setBudget(Number(e.target.value))}
                className="input-field text-xs font-mono font-bold"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-white/70 mb-1">Start Date</label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="input-field text-xs font-semibold"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-white/70 mb-1">Completion Date</label>
              <input
                type="date"
                value={completionDate}
                onChange={(e) => setCompletionDate(e.target.value)}
                className="input-field text-xs font-semibold"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-white/70 mb-1">Project Description & Scope</label>
            <textarea
              rows={3}
              placeholder="Provide a brief summary of the proposed development (e.g. 6 suspended floors, basement raft foundation, blockwork, structural steel roof frame)..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="input-field text-xs font-medium"
            />
          </div>

          <div className="pt-3 border-t border-surface-edge/20 flex items-center justify-between">
            <span className="text-[11px] text-white/40 font-medium">
              Owner: <strong className="text-white">{currentUser.fullName}</strong> ({currentUser.role})
            </span>

            <div className="flex items-center space-x-2">
              <button
                type="button"
                onClick={onClose}
                disabled={isSubmitting}
                className="px-4 py-2 bg-surface-dark/60 hover:bg-surface-edge/40 text-white/70 text-xs font-extrabold rounded-xl disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={isSubmitting}
                className="btn-primary text-xs flex items-center space-x-1.5 shadow-lg shadow-brand-600/20 disabled:opacity-50"
              >
                <Plus className="w-4 h-4" />
                <span>{isSubmitting ? 'Saving to Database...' : 'Create & Open Project Workspace'}</span>
              </button>
            </div>
          </div>

        </form>

      </div>
    </div>
  );
};
