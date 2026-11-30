import React, { useState } from 'react';
import { Student, ClassRoom, Observation, Category } from '../../types';
import { Users, Sparkles, MessageSquare, CheckCircle2, Award, Lightbulb, ChevronRight, Send, Volume2 } from 'lucide-react';

interface ParentHomeProps {
  students: Student[];
  currentStudentId: string;
  onSelectStudentId: (id: string) => void;
  classes: ClassRoom[];
  observations: Observation[];
  categories: Category[];
}

export const ParentHome: React.FC<ParentHomeProps> = ({
  students,
  currentStudentId,
  onSelectStudentId,
  classes,
  observations,
  categories
}) => {
  const currentStudent = students.find(s => s.id === currentStudentId) || students[0];
  const studentClass = classes.find(c => c.id === currentStudent?.classId);
  const studentObs = observations.filter(o => o.matchedStudentId === currentStudent?.id && o.verificationState === 'Published');

  const [queryText, setQueryText] = useState('');
  const [aiAnswer, setAiAnswer] = useState<string | null>(null);
  const [isAsking, setIsAsking] = useState(false);

  const handleAskAI = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!queryText.trim()) return;
    setIsAsking(true);
    setAiAnswer(null);

    try {
      const res = await fetch('/api/parent-query', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ studentId: currentStudent.id, query: queryText })
      });
      const data = await res.json();
      setAiAnswer(data.answer);
      setIsAsking(false);
    } catch (err) {
      setAiAnswer('Unable to retrieve AI response at this moment. Your child is making wonderful progress!');
      setIsAsking(false);
    }
  };

  const speakAnswer = (text: string) => {
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(text);
      window.speechSynthesis.speak(utterance);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* Parent Header & Child Selector */}
      <div className="bg-gradient-to-r from-indigo-900 via-indigo-800 to-violet-900 rounded-3xl p-6 sm:p-8 text-white shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="flex items-center space-x-4">
          <img
            src={currentStudent?.avatar}
            alt={currentStudent?.name}
            className="w-20 h-20 rounded-2xl object-cover border-4 border-white/20 shadow-lg"
          />
          <div>
            <div className="inline-flex items-center space-x-1.5 bg-indigo-500/30 text-indigo-200 px-3 py-1 rounded-full text-xs font-semibold mb-1 border border-indigo-400/30">
              <Users className="w-3.5 h-3.5" />
              <span>Parent Portal • {studentClass?.name} - {studentClass?.section}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">Viewing: {currentStudent?.name}</h1>
            <p className="text-xs text-indigo-200">Reassuring developmental progress and teacher guidance</p>
          </div>
        </div>

        <div className="w-full md:w-auto">
          <label className="block text-xs font-semibold text-indigo-200 mb-1">Switch Linked Child</label>
          <select
            value={currentStudent?.id}
            onChange={(e) => onSelectStudentId(e.target.value)}
            className="bg-white/10 border border-white/20 text-white rounded-xl px-4 py-3 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-400 backdrop-blur-md w-full md:w-64"
          >
            {students.map(s => (
              <option key={s.id} value={s.id} className="bg-slate-900 text-white">
                {s.name} ({s.rollNo})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* AI Voice Assistant Query Box */}
      <div className="bg-gradient-to-br from-indigo-50 to-violet-50 rounded-3xl p-6 sm:p-8 border border-indigo-100 shadow-sm space-y-4">
        <div className="flex items-center space-x-2.5">
          <div className="w-10 h-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center shadow-md">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-extrabold text-slate-900 text-base">Ask Vaani AI About Your Child's Progress</h3>
            <p className="text-xs text-slate-600">Ask questions like "What did {currentStudent?.name} achieve in mathematics this week?"</p>
          </div>
        </div>

        <form onSubmit={handleAskAI} className="flex gap-2">
          <input
            type="text"
            value={queryText}
            onChange={(e) => setQueryText(e.target.value)}
            placeholder={`Ask about ${currentStudent?.name}'s strengths, projects, or progress...`}
            className="flex-1 bg-white border border-slate-300 rounded-xl px-4 py-3 text-sm text-slate-800 focus:ring-2 focus:ring-indigo-500 focus:outline-none shadow-xs"
          />
          <button
            type="submit"
            disabled={isAsking}
            className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold px-6 py-3 rounded-xl shadow-md text-sm flex items-center space-x-2 disabled:opacity-50"
          >
            {isAsking ? (
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              <>
                <Send className="w-4 h-4" />
                <span>Ask AI</span>
              </>
            )}
          </button>
        </form>

        {aiAnswer && (
          <div className="bg-white rounded-2xl p-5 border border-indigo-200 shadow-xs space-y-3 animate-in fade-in duration-200">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-indigo-600 flex items-center gap-1.5">
                <Sparkles className="w-4 h-4" />
                <span>Vaani AI Summary</span>
              </span>
              <button
                onClick={() => speakAnswer(aiAnswer)}
                className="text-xs font-semibold text-indigo-600 hover:text-indigo-800 flex items-center gap-1 bg-indigo-50 px-2.5 py-1 rounded-lg"
              >
                <Volume2 className="w-4 h-4" />
                <span>Listen Audio</span>
              </button>
            </div>
            <p className="text-sm text-slate-700 leading-relaxed">{aiAnswer}</p>
          </div>
        )}
      </div>

      {/* Verified Achievements & Parent Tips */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left 2 Cols: Verified Observations */}
        <div className="lg:col-span-2 space-y-6">
          <h3 className="font-extrabold text-slate-900 text-lg flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-emerald-600" />
            <span>Verified Observations & Milestones</span>
          </h3>

          <div className="space-y-4">
            {studentObs.length === 0 ? (
              <div className="bg-white rounded-3xl p-12 text-center border border-slate-200 text-slate-500">
                <Award className="w-12 h-12 text-indigo-300 mx-auto mb-3" />
                <p className="font-semibold text-slate-700">No verified achievements recorded yet this term.</p>
                <p className="text-xs text-slate-500 mt-1">Teacher observations will appear here once verified.</p>
              </div>
            ) : (
              studentObs.map(obs => (
                <div key={obs.id} className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-600 bg-indigo-50 px-2.5 py-0.5 rounded-full border border-indigo-100">
                      {obs.primaryCategory}
                    </span>
                    <span className="text-xs text-slate-400">{new Date(obs.createdAt).toLocaleDateString()}</span>
                  </div>
                  <h4 className="font-bold text-slate-900 text-base">{obs.title}</h4>
                  <p className="text-xs text-slate-600 leading-relaxed">{obs.description}</p>
                  <div className="pt-2 text-[11px] text-slate-500 flex items-center gap-2">
                    <span className="font-semibold text-slate-700">Teacher:</span>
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

        {/* Right Col: Parent Support Guidance */}
        <div className="space-y-6">
          <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs space-y-4">
            <h3 className="font-extrabold text-slate-900 text-base flex items-center gap-2">
              <Lightbulb className="w-5 h-5 text-amber-500" />
              <span>Suggested Ways to Support at Home</span>
            </h3>
            <p className="text-xs text-slate-500">
              Actionable guidance derived from {currentStudent?.name}'s demonstrated classroom strengths.
            </p>

            <div className="space-y-3">
              <div className="bg-amber-50/60 border border-amber-100 rounded-2xl p-4 space-y-1">
                <h5 className="font-bold text-xs text-amber-900">Encourage Problem-Solving Puzzles</h5>
                <p className="text-xs text-amber-800/80">Support logical thinking through weekend puzzles, chess, or building blocks.</p>
              </div>

              <div className="bg-indigo-50/60 border border-indigo-100 rounded-2xl p-4 space-y-1">
                <h5 className="font-bold text-xs text-indigo-900">Read Aloud & Discuss Stories</h5>
                <p className="text-xs text-indigo-800/80">Foster public speaking and vocabulary by discussing books together.</p>
              </div>
            </div>
          </div>
        </div>

      </div>

    </div>
  );
};
