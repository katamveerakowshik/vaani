import React from 'react';
import { Student, ClassRoom, Observation, Category } from '../../types';
import { Trophy, Award, Sparkles, CheckCircle2, Calendar, BookOpen, Compass, TrendingUp } from 'lucide-react';
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip, BarChart, Bar, XAxis, YAxis } from 'recharts';

interface StudentHomeProps {
  student: Student;
  classes: ClassRoom[];
  observations: Observation[];
  categories: Category[];
}

export const StudentHome: React.FC<StudentHomeProps> = ({
  student,
  classes,
  observations,
  categories
}) => {
  const studentClass = classes.find(c => c.id === student.classId);
  const studentObs = observations.filter(o => o.matchedStudentId === student.id && o.verificationState === 'Published');

  // Category distribution for PieChart
  const categoryCounts: { [key: string]: number } = {};
  studentObs.forEach(o => {
    categoryCounts[o.primaryCategory] = (categoryCounts[o.primaryCategory] || 0) + 1;
  });

  const pieData = Object.keys(categoryCounts).map(catName => ({
    name: catName,
    count: categoryCounts[catName]
  }));

  const COLORS = ['#4F46E5', '#8B5CF6', '#10B981', '#F59E0B', '#EC4899', '#06B6D4', '#6366F1'];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* Student Profile Header Banner */}
      <div className="bg-gradient-to-r from-indigo-900 via-indigo-800 to-violet-900 rounded-3xl p-6 sm:p-8 text-white shadow-xl relative overflow-hidden flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="flex items-center space-x-6 z-10">
          <img
            src={student.avatar}
            alt={student.name}
            className="w-24 h-24 rounded-2xl object-cover border-4 border-white/20 shadow-lg"
          />
          <div className="space-y-1.5">
            <div className="inline-flex items-center space-x-2 bg-indigo-500/30 text-indigo-200 px-3 py-1 rounded-full text-xs font-semibold border border-indigo-400/30">
              <Sparkles className="w-3.5 h-3.5 text-indigo-300" />
              <span>Roll: {student.rollNo} • {studentClass?.name} - {studentClass?.section}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">{student.name}</h1>
            <p className="text-xs text-indigo-200">Verified Personal Development & Talent Growth Journey</p>
          </div>
        </div>

        <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-4 flex items-center space-x-6 z-10">
          <div className="text-center">
            <div className="text-3xl font-extrabold text-white">{studentObs.length}</div>
            <div className="text-[11px] text-indigo-200 uppercase tracking-wider font-semibold">Verified Achievements</div>
          </div>
          <div className="w-px h-10 bg-white/20" />
          <div className="text-center">
            <div className="text-3xl font-extrabold text-amber-400">{Object.keys(categoryCounts).length}</div>
            <div className="text-[11px] text-indigo-200 uppercase tracking-wider font-semibold">Talent Domains</div>
          </div>
        </div>
      </div>

      {/* Charts & Analytics Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Category Distribution Chart */}
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-4">
          <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-indigo-600" />
            <span>Talent & Achievement Distribution</span>
          </h3>
          <p className="text-xs text-slate-500">Breakdown of verified observations across subject areas and skills.</p>
          
          <div className="h-64 flex items-center justify-center">
            {pieData.length === 0 ? (
              <p className="text-xs text-slate-400">No verified observations recorded yet.</p>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    dataKey="count"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    outerRadius={80}
                    innerRadius={40}
                    paddingAngle={4}
                    label
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Recognition Badges & Strengths */}
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-4">
          <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
            <Award className="w-5 h-5 text-amber-500" />
            <span>Evidence-Linked Recognition Badges</span>
          </h3>
          <p className="text-xs text-slate-500">Badges earned through consistent teacher-verified achievements.</p>

          <div className="grid grid-cols-2 gap-3 pt-2">
            {Object.keys(categoryCounts).map((catName, idx) => (
              <div key={catName} className="bg-indigo-50/60 border border-indigo-100 p-4 rounded-2xl flex items-center space-x-3">
                <div className="w-10 h-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center font-bold shadow-xs">
                  {categoryCounts[catName]}
                </div>
                <div>
                  <div className="text-xs font-bold text-slate-900 truncate">{catName}</div>
                  <div className="text-[10px] text-indigo-600 font-semibold">Mastery Milestone</div>
                </div>
              </div>
            ))}
            {Object.keys(categoryCounts).length === 0 && (
              <div className="col-span-2 text-center text-xs text-slate-400 py-8">
                Milestone badges will appear here once teachers publish verified observations.
              </div>
            )}
          </div>
        </div>

      </div>

      {/* Recent Verified Observations List */}
      <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-6">
        <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
          <CheckCircle2 className="w-5 h-5 text-emerald-600" />
          <span>My Verified Growth & Teacher Feedback</span>
        </h3>

        <div className="space-y-4">
          {studentObs.length === 0 ? (
            <div className="text-center py-12 text-slate-400">
              <Compass className="w-10 h-10 text-indigo-300 mx-auto mb-2" />
              <p className="text-sm font-semibold text-slate-700">Your development profile is ready for new observations.</p>
            </div>
          ) : (
            studentObs.map(obs => (
              <div key={obs.id} className="border border-slate-200 rounded-2xl p-5 hover:border-indigo-300 transition-all space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-600 bg-indigo-50 px-2.5 py-0.5 rounded-full border border-indigo-100">
                    {obs.primaryCategory}
                  </span>
                  <span className="text-xs text-slate-400">{new Date(obs.createdAt).toLocaleDateString()}</span>
                </div>
                <h4 className="font-bold text-slate-900 text-base">{obs.title}</h4>
                <p className="text-xs text-slate-600">{obs.description}</p>
                <div className="pt-2 text-[11px] text-slate-500 flex items-center gap-2">
                  <span className="font-semibold text-slate-700">Teacher Attribution:</span>
                  <span>{obs.teacherName}</span>
                  {obs.explicitMetrics && (
                    <>
                      <span>•</span>
                      <span className="text-emerald-600 font-semibold">{obs.explicitMetrics}</span>
                    </>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </div>

    </div>
  );
};
