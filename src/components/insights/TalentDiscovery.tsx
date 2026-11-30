import React from 'react';
import { Student, Observation, Category } from '../../types';
import { Compass, Sparkles, Trophy, Lightbulb, ArrowUpRight } from 'lucide-react';

interface TalentDiscoveryProps {
  students: Student[];
  observations: Observation[];
  categories: Category[];
  onSelectStudent: (id: string) => void;
}

export const TalentDiscovery: React.FC<TalentDiscoveryProps> = ({
  students,
  observations,
  categories,
  onSelectStudent
}) => {
  const publishedObs = observations.filter(o => o.verificationState === 'Published');

  // Compute top strengths per student
  const studentStrengths = students.map(student => {
    const stObs = publishedObs.filter(o => o.matchedStudentId === student.id);
    const catMap: { [key: string]: number } = {};
    stObs.forEach(o => {
      catMap[o.primaryCategory] = (catMap[o.primaryCategory] || 0) + 1;
    });
    const sortedCats = Object.keys(catMap).sort((a, b) => catMap[b] - catMap[a]);
    return {
      student,
      total: stObs.length,
      topCategory: sortedCats[0] || 'General Growth',
      count: sortedCats[0] ? catMap[sortedCats[0]] : 0
    };
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* Header */}
      <div className="bg-gradient-to-r from-indigo-900 via-indigo-800 to-violet-900 rounded-3xl p-6 sm:p-8 text-white shadow-xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <div className="inline-flex items-center space-x-2 bg-indigo-500/30 text-indigo-200 px-3 py-1 rounded-full text-xs font-semibold mb-1 border border-indigo-400/30">
            <Compass className="w-3.5 h-3.5 text-indigo-300" />
            <span>Talent Discovery & Guidance Engine</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">Unlocking Individual Strengths</h1>
          <p className="text-xs text-indigo-200">Analyzing repeated verified observations to recommend advanced learning pathways and growth activities.</p>
        </div>
      </div>

      {/* Insights Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {studentStrengths.map(({ student, total, topCategory, count }) => (
          <div
            key={student.id}
            onClick={() => onSelectStudent(student.id)}
            className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs hover:border-indigo-300 hover:shadow-md transition-all cursor-pointer flex flex-col justify-between group space-y-4"
          >
            <div className="flex items-start space-x-4">
              <img src={student.avatar} alt={student.name} className="w-14 h-14 rounded-2xl object-cover border-2 border-indigo-100" />
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded">
                  Roll: {student.rollNo}
                </span>
                <h3 className="font-bold text-slate-900 text-base mt-1 group-hover:text-indigo-600 transition-colors">
                  {student.name}
                </h3>
                <p className="text-xs text-slate-500">{total} Verified Observations</p>
              </div>
            </div>

            <div className="bg-indigo-50/60 border border-indigo-100 rounded-2xl p-4 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold text-indigo-900 uppercase">Primary Strength</span>
                <Sparkles className="w-4 h-4 text-indigo-600" />
              </div>
              <div className="text-sm font-extrabold text-indigo-950">{topCategory}</div>
              <p className="text-xs text-indigo-700/80">
                Demonstrated consistent excellence across {count} verified records. Recommended for advanced workshops and peer leadership.
              </p>
            </div>

            <div className="pt-2 flex items-center justify-between text-xs font-bold text-indigo-600 group-hover:underline">
              <span>Inspect Development Profile</span>
              <ArrowUpRight className="w-4 h-4" />
            </div>
          </div>
        ))}
      </div>

    </div>
  );
};
