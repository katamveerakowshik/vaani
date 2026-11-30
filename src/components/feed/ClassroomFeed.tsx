import React, { useState } from 'react';
import { ClassPost, Category } from '../../types';
import { Trophy, ThumbsUp, Star, Sparkles, Filter, CheckCircle2 } from 'lucide-react';

interface ClassroomFeedProps {
  posts: ClassPost[];
  categories: Category[];
  onReactPost: (postId: string, reactionType: 'applaud' | 'inspire' | 'star') => void;
}

export const ClassroomFeed: React.FC<ClassroomFeedProps> = ({
  posts,
  categories,
  onReactPost
}) => {
  const [selectedCategory, setSelectedCategory] = useState('all');

  const filteredPosts = posts.filter(p => {
    return selectedCategory === 'all' || p.primaryCategory === selectedCategory;
  });

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      
      {/* Header */}
      <div className="bg-gradient-to-r from-indigo-900 via-indigo-800 to-violet-900 rounded-3xl p-6 sm:p-8 text-white shadow-xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <div className="inline-flex items-center space-x-2 bg-indigo-500/30 text-indigo-200 px-3 py-1 rounded-full text-xs font-semibold mb-1 border border-indigo-400/30">
            <Trophy className="w-3.5 h-3.5 text-amber-400" />
            <span>Classroom Achievement Feed</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">Celebrating Student Excellence</h1>
          <p className="text-xs text-indigo-200">Private, school-controlled feed inspiring students through verified peer achievements.</p>
        </div>

        <div className="w-full sm:w-auto">
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="bg-white/10 border border-white/25 text-white rounded-xl px-4 py-2.5 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-400 backdrop-blur-md w-full sm:w-56"
          >
            <option value="all" className="bg-slate-900 text-white">All Categories</option>
            {categories.map(c => (
              <option key={c.id} value={c.name} className="bg-slate-900 text-white">{c.name}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Feed Posts List */}
      <div className="space-y-6">
        {filteredPosts.length === 0 ? (
          <div className="bg-white rounded-3xl p-12 text-center border border-slate-200 text-slate-500">
            <Trophy className="w-12 h-12 text-amber-400 mx-auto mb-3" />
            <p className="font-semibold text-slate-700">No achievements posted in this category yet.</p>
          </div>
        ) : (
          filteredPosts.map((post) => (
            <div key={post.id} className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-xs hover:border-indigo-300 transition-all space-y-4">
              
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold">
                    {post.studentName.charAt(0)}
                  </div>
                  <div>
                    <h3 className="font-extrabold text-slate-900 text-base">{post.studentName}</h3>
                    <div className="text-xs text-slate-500 flex items-center gap-1.5">
                      <span>Verified by {post.teacherName}</span>
                      <span>•</span>
                      <span>{new Date(post.createdAt).toLocaleDateString()}</span>
                    </div>
                  </div>
                </div>

                <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-600 bg-indigo-50 px-3 py-1 rounded-full border border-indigo-100">
                  {post.primaryCategory}
                </span>
              </div>

              <div className="space-y-1.5">
                <h4 className="font-bold text-slate-900 text-lg">{post.title}</h4>
                <p className="text-sm text-slate-600 leading-relaxed">{post.description}</p>
              </div>

              {/* Reactions Bar */}
              <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <button
                    onClick={() => onReactPost(post.id, 'applaud')}
                    className="flex items-center space-x-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 px-3 py-1.5 rounded-xl text-xs font-bold transition-colors"
                  >
                    <span>👏</span>
                    <span>Applaud ({post.reactions.applaud})</span>
                  </button>

                  <button
                    onClick={() => onReactPost(post.id, 'inspire')}
                    className="flex items-center space-x-1.5 bg-amber-50 hover:bg-amber-100 text-amber-700 px-3 py-1.5 rounded-xl text-xs font-bold transition-colors"
                  >
                    <span>⭐</span>
                    <span>Inspiring ({post.reactions.inspire})</span>
                  </button>
                </div>

                <div className="text-xs text-slate-400 flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                  <span>Teacher Verified Post</span>
                </div>
              </div>

            </div>
          ))
        )}
      </div>

    </div>
  );
};
