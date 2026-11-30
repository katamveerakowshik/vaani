import React, { useState } from 'react';
import { Teacher, ClassRoom, Student, Observation, Category } from '../../types';
import { Mic, Sparkles, CheckCircle2, Clock, Users, Trophy, ChevronRight, AlertCircle, Calendar } from 'lucide-react';

interface TeacherHomeProps {
  teacher: Teacher;
  classes: ClassRoom[];
  students: Student[];
  observations: Observation[];
  categories: Category[];
  onOpenRecord: () => void;
  onNavigateTab: (tab: string) => void;
  onSelectStudent: (studentId: string) => void;
}

export const TeacherHome: React.FC<TeacherHomeProps> = ({
  teacher,
  classes,
  students,
  observations,
  categories,
  onOpenRecord,
  onNavigateTab,
  onSelectStudent
}) => {
  const [selectedClassId, setSelectedClassId] = useState(classes[0]?.id || '');
  
  const classStudents = students.filter(s => s.classId === selectedClassId);
  const classObservations = observations.filter(o => o.classId === selectedClassId && o.verificationState === 'Published');

  // Identify students with limited observation coverage
  const studentsWithCounts = classStudents.map(st => {
    const count = classObservations.filter(o => o.matchedStudentId === st.id).length;
    return { ...st, observationCount: count };
  });

  const studentsNeedingAttention = studentsWithCounts.filter(s => s.observationCount === 0);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-indigo-900 via-indigo-800 to-violet-900 rounded-3xl p-6 sm:p-8 text-white shadow-xl relative overflow-hidden flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div className="absolute -right-10 -bottom-10 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
        
        <div className="space-y-2 z-10">
          <div className="inline-flex items-center space-x-2 bg-indigo-500/30 text-indigo-200 px-3 py-1 rounded-full text-xs font-semibold border border-indigo-400/30">
            <Sparkles className="w-3.5 h-3.5 text-indigo-300" />
            <span>{teacher.role} • {teacher.subject}</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Welcome back, {teacher.name}
          </h1>
          <p className="text-sm text-indigo-200/90 max-w-xl">
            Capture everyday achievements, problem-solving moments, and creative milestones with a simple 2-minute voice note.
          </p>
        </div>

        <div className="z-10 flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full md:w-auto">
          <select
            value={selectedClassId}
            onChange={(e) => setSelectedClassId(e.target.value)}
            className="bg-white/10 border border-white/20 text-white rounded-xl px-4 py-3 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-400 backdrop-blur-md"
          >
            {classes.map(c => (
              <option key={c.id} value={c.id} className="bg-slate-900 text-white">
                {c.name} - Section {c.section}
              </option>
            ))}
          </select>

          <button
            onClick={onOpenRecord}
            className="bg-white text-indigo-900 hover:bg-indigo-50 font-bold px-6 py-3 rounded-xl shadow-lg flex items-center justify-center space-x-2 transition-all transform active:scale-95"
          >
            <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping" />
            <Mic className="w-4 h-4 text-indigo-600" />
            <span>Record Voice Note</span>
          </button>
        </div>
      </div>

      {/* Quick Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex items-center space-x-4">
          <div className="w-12 h-12 bg-indigo-50 rounded-2xl flex items-center justify-center text-indigo-600">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Class Roster</span>
            <div className="text-2xl font-extrabold text-slate-900">{classStudents.length} Students</div>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex items-center space-x-4">
          <div className="w-12 h-12 bg-emerald-50 rounded-2xl flex items-center justify-center text-emerald-600">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Verified Records</span>
            <div className="text-2xl font-extrabold text-slate-900">{classObservations.length}</div>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex items-center space-x-4">
          <div className="w-12 h-12 bg-amber-50 rounded-2xl flex items-center justify-center text-amber-600">
            <Clock className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Pending Review</span>
            <div className="text-2xl font-extrabold text-slate-900">0</div>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex items-center space-x-4">
          <div className="w-12 h-12 bg-violet-50 rounded-2xl flex items-center justify-center text-violet-600">
            <Trophy className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Categories Active</span>
            <div className="text-2xl font-extrabold text-slate-900">{categories.length}</div>
          </div>
        </div>
      </div>

      {/* Main Grid: Recent Observations & Reminders */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left 2 Cols: Recent Verified Observations */}
        <div className="lg:col-span-2 space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-extrabold text-slate-900 flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-indigo-600" />
              <span>Recently Verified Observations</span>
            </h2>
            <button
              onClick={() => onNavigateTab('history')}
              className="text-xs font-semibold text-indigo-600 hover:text-indigo-800 flex items-center gap-1"
            >
              <span>View All</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <div className="space-y-4">
            {classObservations.length === 0 ? (
              <div className="bg-white rounded-2xl p-12 text-center border border-slate-200 text-slate-500">
                <Mic className="w-12 h-12 text-indigo-300 mx-auto mb-3 animate-bounce" />
                <p className="font-semibold text-slate-700">No verified observations for this class yet.</p>
                <p className="text-xs text-slate-500 mt-1">Tap 'Record Voice Note' above to capture achievements instantly.</p>
              </div>
            ) : (
              classObservations.slice(0, 5).map((obs) => {
                const student = students.find(s => s.id === obs.matchedStudentId);
                return (
                  <div key={obs.id} className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs hover:border-indigo-300 transition-all flex items-start justify-between gap-4">
                    <div className="flex items-start space-x-4">
                      <img 
                        src={student?.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150'} 
                        alt={student?.name}
                        className="w-12 h-12 rounded-full object-cover border-2 border-indigo-100"
                      />
                      <div className="space-y-1">
                        <div className="flex items-center space-x-2">
                          <span className="font-bold text-sm text-slate-900">{student?.name || obs.studentMention}</span>
                          <span className="text-[10px] bg-indigo-50 text-indigo-700 font-semibold px-2 py-0.5 rounded-full border border-indigo-100">
                            {obs.primaryCategory}
                          </span>
                        </div>
                        <h4 className="font-semibold text-slate-800 text-sm">{obs.title}</h4>
                        <p className="text-xs text-slate-600">{obs.description}</p>
                        <div className="text-[11px] text-slate-400 pt-1 flex items-center gap-2">
                          <span>Verified by {obs.teacherName}</span>
                          <span>•</span>
                          <span>{new Date(obs.createdAt).toLocaleDateString()}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Right Col: Reminder / Attention Roster */}
        <div className="space-y-6">
          <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-amber-500" />
                <span>Observation Coverage Reminder</span>
              </h3>
            </div>
            <p className="text-xs text-slate-500">
              The following students have limited or no observations recorded this term. Consider highlighting their participation during upcoming activities.
            </p>

            <div className="space-y-3 pt-2">
              {studentsNeedingAttention.length === 0 ? (
                <div className="text-xs text-emerald-600 font-medium bg-emerald-50 p-3 rounded-xl border border-emerald-100 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>All students in this class have recorded observations!</span>
                </div>
              ) : (
                studentsNeedingAttention.map((st) => (
                  <div key={st.id} className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-100">
                    <div className="flex items-center space-x-3">
                      <img src={st.avatar} alt={st.name} className="w-8 h-8 rounded-full object-cover" />
                      <div>
                        <div className="text-xs font-bold text-slate-800">{st.name}</div>
                        <div className="text-[10px] text-slate-500">Roll: {st.rollNo} • 0 Observations</div>
                      </div>
                    </div>
                    <button
                      onClick={onOpenRecord}
                      className="text-xs font-semibold bg-indigo-50 text-indigo-700 px-2.5 py-1 rounded-lg hover:bg-indigo-100 transition-colors"
                    >
                      Record
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

      </div>

    </div>
  );
};
