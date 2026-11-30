import React from 'react';
import { UserRole, Student, Teacher } from '../types';
import { Shield, BookOpen, GraduationCap, Users, UserCheck, Sparkles } from 'lucide-react';

interface RoleSwitcherProps {
  currentRole: UserRole;
  onSelectRole: (role: UserRole) => void;
  currentStudentId: string;
  onSelectStudentId: (id: string) => void;
  students: Student[];
  currentTeacherId: string;
  onSelectTeacherId: (id: string) => void;
  teachers: Teacher[];
}

export const RoleSwitcher: React.FC<RoleSwitcherProps> = ({
  currentRole,
  onSelectRole,
  currentStudentId,
  onSelectStudentId,
  students,
  currentTeacherId,
  onSelectTeacherId,
  teachers,
}) => {
  return (
    <div className="bg-gradient-to-r from-indigo-900 via-indigo-800 to-purple-900 text-white px-4 py-2.5 shadow-lg flex flex-wrap items-center justify-between gap-3 text-sm">
      <div className="flex items-center space-x-2">
        <div className="bg-indigo-500/30 p-1.5 rounded-lg border border-indigo-400/35">
          <Sparkles className="w-5 h-5 text-indigo-300 animate-pulse" />
        </div>
        <div>
          <span className="font-bold tracking-tight text-white flex items-center gap-1.5">
            Vaani Preview Sandbox
            <span className="text-xs bg-indigo-500/40 text-indigo-200 px-2 py-0.5 rounded-full font-normal border border-indigo-400/30">
              Role Simulator
            </span>
          </span>
          <p className="text-xs text-indigo-200/80 hidden sm:block">Switch roles instantly to preview administrator, teacher, student, and parent views.</p>
        </div>
      </div>

      <div className="flex items-center flex-wrap gap-2">
        <div className="inline-flex bg-white/10 p-1 rounded-xl backdrop-blur-md border border-white/15">
          <button
            onClick={() => onSelectRole('subject_teacher')}
            className={`px-3 py-1.5 rounded-lg font-medium transition-all flex items-center space-x-1.5 ${
              currentRole === 'subject_teacher' || currentRole === 'class_teacher'
                ? 'bg-indigo-600 text-white shadow'
                : 'text-indigo-200 hover:text-white hover:bg-white/5'
            }`}
          >
            <BookOpen className="w-4 h-4" />
            <span>Teacher</span>
          </button>

          <button
            onClick={() => onSelectRole('student')}
            className={`px-3 py-1.5 rounded-lg font-medium transition-all flex items-center space-x-1.5 ${
              currentRole === 'student'
                ? 'bg-indigo-600 text-white shadow'
                : 'text-indigo-200 hover:text-white hover:bg-white/5'
            }`}
          >
            <GraduationCap className="w-4 h-4" />
            <span>Student</span>
          </button>

          <button
            onClick={() => onSelectRole('parent')}
            className={`px-3 py-1.5 rounded-lg font-medium transition-all flex items-center space-x-1.5 ${
              currentRole === 'parent'
                ? 'bg-indigo-600 text-white shadow'
                : 'text-indigo-200 hover:text-white hover:bg-white/5'
            }`}
          >
            <Users className="w-4 h-4" />
            <span>Parent</span>
          </button>

          <button
            onClick={() => onSelectRole('admin')}
            className={`px-3 py-1.5 rounded-lg font-medium transition-all flex items-center space-x-1.5 ${
              currentRole === 'admin'
                ? 'bg-indigo-600 text-white shadow'
                : 'text-indigo-200 hover:text-white hover:bg-white/5'
            }`}
          >
            <Shield className="w-4 h-4" />
            <span>Admin</span>
          </button>
        </div>

        {/* Sub-selectors */}
        {currentRole === 'student' && (
          <select
            value={currentStudentId}
            onChange={(e) => onSelectStudentId(e.target.value)}
            className="bg-white/15 text-white border border-white/20 rounded-lg px-2.5 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-400"
          >
            {students.map((s) => (
              <option key={s.id} value={s.id} className="bg-slate-900 text-white">
                Student: {s.name} ({s.rollNo})
              </option>
            ))}
          </select>
        )}

        {currentRole === 'parent' && (
          <select
            value={currentStudentId}
            onChange={(e) => onSelectStudentId(e.target.value)}
            className="bg-white/15 text-white border border-white/20 rounded-lg px-2.5 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-400"
          >
            {students.map((s) => (
              <option key={s.id} value={s.id} className="bg-slate-900 text-white">
                Parent of: {s.name}
              </option>
            ))}
          </select>
        )}

        {(currentRole === 'subject_teacher' || currentRole === 'class_teacher') && (
          <select
            value={currentTeacherId}
            onChange={(e) => onSelectTeacherId(e.target.value)}
            className="bg-white/15 text-white border border-white/20 rounded-lg px-2.5 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-400"
          >
            {teachers.map((t) => (
              <option key={t.id} value={t.id} className="bg-slate-900 text-white">
                {t.name} ({t.subject})
              </option>
            ))}
          </select>
        )}
      </div>
    </div>
  );
};
