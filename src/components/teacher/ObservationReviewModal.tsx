import React, { useState } from 'react';
import { Student, Category, Observation } from '../../types';
import { Sparkles, CheckCircle2, AlertTriangle, UserCheck, Trash2, Edit3, X, Check } from 'lucide-react';

interface ObservationReviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  extractedData: {
    transcript: string;
    detectedLanguage: string;
    observations: any[];
  };
  students: Student[];
  categories: Category[];
  onConfirmPublish: (approvedObservations: Observation[]) => void;
  classId: string;
  teacherId: string;
  teacherName: string;
}

export const ObservationReviewModal: React.FC<ObservationReviewModalProps> = ({
  isOpen,
  onClose,
  extractedData,
  students,
  categories,
  onConfirmPublish,
  classId,
  teacherId,
  teacherName
}) => {
  const [editableObservations, setEditableObservations] = useState<any[]>(
    (extractedData?.observations || []).map((obs, idx) => ({
      ...obs,
      id: `extracted-${Date.now()}-${idx}`,
      selected: true,
      editing: false
    }))
  );

  if (!isOpen) return null;

  const handleToggleSelect = (index: number) => {
    const updated = [...editableObservations];
    updated[index].selected = !updated[index].selected;
    setEditableObservations(updated);
  };

  const handleChangeField = (index: number, field: string, value: any) => {
    const updated = [...editableObservations];
    updated[index][field] = value;
    setEditableObservations(updated);
  };

  const handlePublishAll = () => {
    const approved: Observation[] = editableObservations
      .filter((obs) => obs.selected)
      .map((obs) => ({
        id: `obs-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
        classId,
        teacherId,
        teacherName,
        transcriptSegment: extractedData.transcript,
        studentMention: obs.studentMention,
        matchedStudentId: obs.matchedStudentId || students[0]?.id || null,
        title: obs.title,
        description: obs.description,
        originalEvidenceExcerpt: obs.originalEvidenceExcerpt || obs.description,
        primaryCategory: obs.primaryCategory,
        secondaryCategories: obs.secondaryCategories || [],
        activityType: obs.activityType || 'Classroom Activity',
        observationType: obs.observationType || 'Achievement',
        explicitMetrics: obs.explicitMetrics || null,
        needsReview: false,
        verificationState: 'Published',
        createdAt: new Date().toISOString()
      }));

    onConfirmPublish(approved);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] flex flex-col overflow-hidden border border-slate-100 animate-in fade-in zoom-in duration-200">
        
        {/* Header */}
        <div className="bg-gradient-to-r from-indigo-600 to-violet-600 px-6 py-4 text-white flex items-center justify-between shrink-0">
          <div className="flex items-center space-x-2.5">
            <div className="bg-white/20 p-2 rounded-xl">
              <Sparkles className="w-5 h-5 text-white animate-spin" />
            </div>
            <div>
              <h3 className="font-bold text-lg">AI Extraction & Teacher Verification</h3>
              <p className="text-xs text-indigo-100">
                Detected Language: <span className="font-semibold">{extractedData.detectedLanguage || 'English'}</span> | {editableObservations.length} Records Extracted
              </p>
            </div>
          </div>
          <button onClick={onClose} className="text-indigo-200 hover:text-white p-1 rounded-lg hover:bg-white/10">
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Transcript Box */}
        <div className="bg-slate-50 border-b border-slate-200 px-6 py-3 text-xs text-slate-600 shrink-0">
          <span className="font-bold text-slate-700">Original Transcript:</span> "{extractedData.transcript}"
        </div>

        {/* Observations List */}
        <div className="p-6 overflow-y-auto space-y-4 flex-1">
          <div className="flex items-center justify-between mb-2">
            <h4 className="font-bold text-sm text-slate-800">Review & Edit Extracted Student Records</h4>
            <span className="text-xs bg-indigo-50 text-indigo-700 px-2.5 py-1 rounded-full font-medium">
              {editableObservations.filter(o => o.selected).length} of {editableObservations.length} selected for publishing
            </span>
          </div>

          {editableObservations.map((obs, idx) => (
            <div 
              key={obs.id}
              className={`border rounded-2xl p-4 transition-all ${
                obs.selected ? 'border-indigo-300 bg-indigo-50/20 shadow-xs' : 'border-slate-200 bg-slate-50/50 opacity-60'
              }`}
            >
              <div className="flex items-start justify-between gap-4 mb-3">
                <div className="flex items-center space-x-3">
                  <input
                    type="checkbox"
                    checked={obs.selected}
                    onChange={() => handleToggleSelect(idx)}
                    className="w-5 h-5 text-indigo-600 rounded border-slate-300 focus:ring-indigo-500"
                  />
                  <div>
                    <span className="text-xs font-bold uppercase tracking-wider text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded">
                      {obs.observationType || 'Achievement'}
                    </span>
                    <h5 className="font-bold text-base text-slate-900 mt-1">{obs.title}</h5>
                  </div>
                </div>

                <div className="flex items-center space-x-2">
                  <select
                    value={obs.matchedStudentId || ''}
                    onChange={(e) => handleChangeField(idx, 'matchedStudentId', e.target.value)}
                    className="bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-slate-800 focus:ring-2 focus:ring-indigo-500"
                  >
                    {students.map((st) => (
                      <option key={st.id} value={st.id}>
                        Student: {st.name} ({st.rollNo})
                      </option>
                    ))}
                  </select>

                  <button
                    onClick={() => {
                      const updated = [...editableObservations];
                      updated.splice(idx, 1);
                      setEditableObservations(updated);
                    }}
                    className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 transition-colors"
                    title="Remove observation"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Ambiguity Warning */}
              {obs.needsReview && (
                <div className="bg-amber-50 border border-amber-200 text-amber-800 p-2.5 rounded-xl text-xs mb-3 flex items-center space-x-2">
                  <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                  <span>{obs.ambiguityReason || 'Student name mention was ambiguous. Please confirm matched student.'}</span>
                </div>
              )}

              {/* Editable Fields Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-2">
                <div>
                  <label className="block text-[11px] font-bold text-slate-500 mb-1">Title</label>
                  <input
                    type="text"
                    value={obs.title}
                    onChange={(e) => handleChangeField(idx, 'title', e.target.value)}
                    className="w-full bg-white border border-slate-300 rounded-lg px-3 py-1.5 text-xs font-medium text-slate-800"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-500 mb-1">Category</label>
                  <select
                    value={obs.primaryCategory}
                    onChange={(e) => handleChangeField(idx, 'primaryCategory', e.target.value)}
                    className="w-full bg-white border border-slate-300 rounded-lg px-3 py-1.5 text-xs font-medium text-slate-800"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.name}>{c.name}</option>
                    ))}
                  </select>
                </div>

                <div className="md:col-span-2">
                  <label className="block text-[11px] font-bold text-slate-500 mb-1">Detailed Description</label>
                  <textarea
                    rows={2}
                    value={obs.description}
                    onChange={(e) => handleChangeField(idx, 'description', e.target.value)}
                    className="w-full bg-white border border-slate-300 rounded-lg px-3 py-1.5 text-xs text-slate-800"
                  />
                </div>
              </div>

              <div className="mt-2 text-[11px] text-slate-500 italic">
                Excerpt: "{obs.originalEvidenceExcerpt}"
              </div>
            </div>
          ))}
        </div>

        {/* Footer */}
        <div className="bg-slate-50 border-t border-slate-200 px-6 py-4 flex items-center justify-between shrink-0">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl border border-slate-300 text-slate-700 text-sm font-medium hover:bg-slate-100"
          >
            Cancel Draft
          </button>
          <button
            onClick={handlePublishAll}
            disabled={editableObservations.filter(o => o.selected).length === 0}
            className="bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white px-6 py-2.5 rounded-xl text-sm font-semibold shadow-md shadow-emerald-200 flex items-center space-x-2 disabled:opacity-50"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>Verify & Publish {editableObservations.filter(o => o.selected).length} Records</span>
          </button>
        </div>

      </div>
    </div>
  );
};
