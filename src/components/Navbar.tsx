import React from 'react';
import { UserRole } from '../types';
import { 
  Home, Mic, Users, BookOpen, Shield, Bell, Trophy, 
  BarChart3, Sparkles, MessageSquare, Compass
} from 'lucide-react';

interface NavbarProps {
  currentRole: UserRole;
  activeTab: string;
  onTabChange: (tab: string) => void;
  unreadCount: number;
  onOpenRecord: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentRole,
  activeTab,
  onTabChange,
  unreadCount,
  onOpenRecord
}) => {
  const getNavItems = () => {
    switch (currentRole) {
      case 'subject_teacher':
      case 'class_teacher':
        return [
          { id: 'home', label: 'Overview', icon: Home },
          { id: 'students', label: 'Student Roster', icon: Users },
          { id: 'history', label: 'Observations', icon: BookOpen },
          { id: 'insights', label: 'Talent Insights', icon: Sparkles }
        ];
      case 'student':
        return [
          { id: 'home', label: 'My Growth', icon: Home },
          { id: 'feed', label: 'Class Feed', icon: Trophy },
          { id: 'insights', label: 'Talent Journey', icon: Compass }
        ];
      case 'parent':
        return [
          { id: 'home', label: 'Progress', icon: BarChart3 },
          { id: 'ask', label: 'AI Voice Ask', icon: MessageSquare },
          { id: 'feed', label: 'Feed', icon: Trophy }
        ];
      case 'admin':
        return [
          { id: 'home', label: 'Admin Dashboard', icon: Shield },
          { id: 'students', label: 'All Students', icon: Users },
          { id: 'history', label: 'All Observations', icon: BookOpen },
          { id: 'audit', label: 'Audit Logs', icon: Bell }
        ];
    }
  };

  const navItems = getNavItems() || [];

  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-40 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          
          {/* Logo & Brand */}
          <div className="flex items-center space-x-3 cursor-pointer" onClick={() => onTabChange('home')}>
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 to-violet-600 flex items-center justify-center text-white shadow-md shadow-indigo-200">
              <Mic className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="font-extrabold text-xl bg-gradient-to-r from-indigo-600 to-violet-700 bg-clip-text text-transparent tracking-tight">
                  Vaani
                </span>
                <span className="text-[10px] uppercase font-bold bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded-full border border-indigo-100">
                  Voice-First
                </span>
              </div>
              <p className="text-[11px] text-slate-500 hidden sm:block">Every Student's Achievement Deserves to Be Heard</p>
            </div>
          </div>

          {/* Nav Links */}
          <nav className="hidden md:flex items-center space-x-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => onTabChange(item.id)}
                  className={`flex items-center space-x-2 px-3.5 py-2 rounded-xl text-sm font-medium transition-all ${
                    isActive
                      ? 'bg-indigo-50 text-indigo-700 shadow-2xs font-semibold'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                  }`}
                >
                  <Icon className={`w-4 h-4 ${isActive ? 'text-indigo-600' : 'text-slate-400'}`} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Right Action: Record button for teachers */}
          <div className="flex items-center space-x-3">
            {(currentRole === 'subject_teacher' || currentRole === 'class_teacher') && (
              <button
                onClick={onOpenRecord}
                className="bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700 text-white font-semibold px-4 py-2 rounded-xl text-sm shadow-md shadow-indigo-200 flex items-center space-x-2 transition-all transform active:scale-95"
              >
                <div className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping" />
                <Mic className="w-4 h-4" />
                <span className="hidden sm:inline">Record Observation</span>
                <span className="sm:hidden">Record</span>
              </button>
            )}

            <div className="relative">
              <button 
                onClick={() => onTabChange(currentRole === 'student' ? 'feed' : 'home')}
                className="p-2.5 rounded-xl text-slate-600 hover:bg-slate-100 transition-all relative border border-slate-200"
                title="Notifications"
              >
                <Bell className="w-5 h-5 text-slate-600" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-5 h-5 bg-rose-500 text-white text-[11px] font-bold rounded-full flex items-center justify-center shadow-xs">
                    {unreadCount}
                  </span>
                )}
              </button>
            </div>
          </div>

        </div>
      </div>

      {/* Mobile Nav Bar at Bottom or Subheader */}
      <div className="md:hidden border-t border-slate-200 bg-white px-4 py-2 flex justify-around items-center">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onTabChange(item.id)}
              className={`flex flex-col items-center py-1 px-3 rounded-lg text-xs font-medium transition-all ${
                isActive ? 'text-indigo-600 font-bold' : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              <Icon className="w-5 h-5 mb-0.5" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>
    </header>
  );
};
