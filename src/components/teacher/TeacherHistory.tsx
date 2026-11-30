import React, { useState } from 'react';
import { Observation, Student, ClassRoom, Category } from '../../types';
import { Search, BookOpen, Trash2, CheckCircle2, RotateCcw, Filter, Calendar } from 'lucide-react';

interface TeacherHistoryProps {
  observations: Observation[];
  students: Student[];
  classes: ClassRoom[];
  categories: Category[];
  onUpdateObservationState: (obsId: string, newState: 'Published' | 'Retracted') => void;
}

export const TeacherHistory: React.FC<TeacherHistoryProps> = ({
  observations,
  students,
  classes,
  categories,
  onUpdateObservationState
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');

  const filteredObservations = observations.filter(o => {
    const student = students.find(s => s.id === o.matchedStudentId);
    const matchesSearch = o.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          o.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          (student && student.name.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesCategory = selectedCategory === 'all' || o.primaryCategory === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Observation History & Audit</h1>
          <p className="text-sm text-slate-500">Search, filter, and manage all verified and published student records.</p>
        </div>

        <div className="flex items-center space-x-3 w-full sm:w-auto">
          <div className="relative flex-1 sm:w-64">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
            <input
              type="text"
              placeholder="Search title, student..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-white border border-slate-300 rounded-xl pl-10 pr-4 py-2 text-sm text-slate-800 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
            />
          </div>

          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="bg-white border border-slate-300 rounded-xl px-3 py-2 text-sm font-medium text-slate-800 focus:ring-2 focus:ring-indigo-500"
          >
            <option value="all">All Categories</option>
            {categories.map(c => (
              <option key={c.id} value={c.name}>{c.name}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Observations Table / List */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-xs font-bold text-slate-500 uppercase tracking-wider">
                <th className="py-3.5 px-6">Student</th>
                <th className="py-3.5 px-6">Observation Title & Category</th>
                <th className="py-3.5 px-6">Type & Metrics</th>
                <th className="py-3.5 px-6">Status</th>
                <th className="py-3.5 px-6 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {filteredObservations.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-12 text-center text-slate-500">
                    No observations found matching your search.
                  </td>
                </tr>
              ) : (
                filteredObservations.map((obs) => {
                  const student = students.find(s => s.id === obs.matchedStudentId);
                  const cls = classes.find(c => c.id === obs.classId);

                  return (
                    <tr key={obs.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-4 px-6">
                        <div className="flex items-center space-x-3">
                          <img src={student?.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150'} alt="" className="w-10 h-10 rounded-full object-cover" />
                          <div>
                            <div className="font-bold text-slate-900">{student?.name || obs.studentMention}</div>
                            <div className="text-xs text-slate-500">{cls ? `${cls.name}-${cls.section}` : ''}</div>
                          </div>
                        </div>
                      </td>

                      <td className="py-4 px-6 max-w-xs">
                        <div className="font-semibold text-slate-900">{obs.title}</div>
                        <div className="text-xs text-slate-600 truncate">{obs.description}</div>
                        <span className="inline-block mt-1 text-[10px] bg-indigo-50 text-indigo-700 font-semibold px-2 py-0.5 rounded border border-indigo-100">
                          {obs.primaryCategory}
                        </span>
                      </td>

                      <td className="py-4 px-6">
                        <div className="font-medium text-slate-800 text-xs">{obs.observationType}</div>
                        {obs.explicitMetrics && (
                          <div className="text-[11px] text-emerald-600 font-semibold mt-0.5">{obs.explicitMetrics}</div>
                        )}
                        <div className="text-[10px] text-slate-400 mt-1">{new Date(obs.createdAt).toLocaleDateString()}</div>
                      </td>

                      <td className="py-4 px-6">
                        <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold ${
                          obs.verificationState === 'Published' 
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' 
                            : 'bg-amber-50 text-amber-700 border border-amber-200'
                        }`}>
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>{obs.verificationState}</span>
                        </span>
                      </td>

                      <td className="py-4 px-6 text-right">
                        {obs.verificationState === 'Published' ? (
                          <button
                            onClick={() => onUpdateObservationState(obs.id, 'Retracted')}
                            className="text-xs font-semibold text-rose-600 hover:text-rose-800 bg-rose-50 hover:bg-rose-100 px-3 py-1.5 rounded-lg transition-colors"
                          >
                            Retract
                          </button>
                        ) : (
                          <button
                            onClick={() => onUpdateObservationState(obs.id, 'Published')}
                            className="text-xs font-semibold text-emerald-600 hover:text-emerald-800 bg-emerald-50 hover:bg-emerald-100 px-3 py-1.5 rounded-lg transition-colors"
                          >
                            Publish
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
};
