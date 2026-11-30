import React, { useState, useEffect } from 'react';
import { UserRole, DatabaseState, Observation } from './types';
import { fetchDatabase, saveDatabase } from './services/api';
import { RoleSwitcher } from './components/RoleSwitcher';
import { Navbar } from './components/Navbar';
import { TeacherHome } from './components/teacher/TeacherHome';
import { VoiceRecorderModal } from './components/teacher/VoiceRecorderModal';
import { ObservationReviewModal } from './components/teacher/ObservationReviewModal';
import { StudentDirectory } from './components/teacher/StudentDirectory';
import { TeacherHistory } from './components/teacher/TeacherHistory';
import { StudentHome } from './components/student/StudentHome';
import { ParentHome } from './components/parent/ParentHome';
import { ClassroomFeed } from './components/feed/ClassroomFeed';
import { TalentDiscovery } from './components/insights/TalentDiscovery';
import { AdminHome } from './components/admin/AdminHome';
import { Loader2 } from 'lucide-react';
import confetti from 'canvas-confetti';

export default function App() {
  const [db, setDb] = useState<DatabaseState | null>(null);
  const [loading, setLoading] = useState(true);
  const [currentRole, setCurrentRole] = useState<UserRole>('subject_teacher');
  const [activeTab, setActiveTab] = useState('home');
  
  const [currentStudentId, setCurrentStudentId] = useState('student-1');
  const [currentTeacherId, setCurrentTeacherId] = useState('teacher-1');

  // Modals state
  const [isRecordModalOpen, setIsRecordModalOpen] = useState(false);
  const [isReviewModalOpen, setIsReviewModalOpen] = useState(false);
  const [extractedData, setExtractedData] = useState<any>(null);
  const [selectedClassForExtraction, setSelectedClassForExtraction] = useState('');

  useEffect(() => {
    fetchDatabase()
      .then((data) => {
        setDb(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setLoading(false);
      });
  }, []);

  const handleUpdateDb = async (newDb: DatabaseState) => {
    setDb(newDb);
    try {
      await saveDatabase(newDb);
    } catch (e) {
      console.error('Failed to persist database update', e);
    }
  };

  if (loading || !db) {
    return (
      <div className="min-h-screen bg-slate-900 flex flex-col items-center justify-center text-white space-y-4">
        <Loader2 className="w-10 h-10 text-indigo-500 animate-spin" />
        <p className="text-sm font-semibold tracking-wide text-indigo-200">Loading Vaani Platform...</p>
      </div>
    );
  }

  const currentTeacher = db.teachers.find(t => t.id === currentTeacherId) || db.teachers[0];

  const handleExtractedVoice = (result: any, classId: string) => {
    setExtractedData(result);
    setSelectedClassForExtraction(classId);
    setIsRecordModalOpen(false);
    setIsReviewModalOpen(true);
  };

  const handleConfirmPublish = (approvedObservations: Observation[]) => {
    const newObsList = [...approvedObservations, ...db.observations];
    
    // Also create class feed posts for published observations
    const newPosts = approvedObservations.map(obs => {
      const student = db.students.find(s => s.id === obs.matchedStudentId);
      return {
        id: `post-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
        observationId: obs.id,
        classId: obs.classId,
        studentName: student?.name || obs.studentMention,
        title: obs.title,
        description: obs.description,
        primaryCategory: obs.primaryCategory,
        teacherName: obs.teacherName,
        createdAt: new Date().toISOString(),
        reactions: { applaud: 1, inspire: 1, star: 1 }
      };
    });

    const updatedDb: DatabaseState = {
      ...db,
      observations: newObsList,
      classPosts: [...newPosts, ...db.classPosts],
      auditLogs: [
        {
          id: `log-${Date.now()}`,
          action: 'PUBLISH_OBSERVATIONS',
          details: `Teacher ${currentTeacher.name} published ${approvedObservations.length} verified student records.`,
          timestamp: new Date().toISOString()
        },
        ...db.auditLogs
      ]
    };

    handleUpdateDb(updatedDb);
    confetti({ particleCount: 80, spread: 70, origin: { y: 0.6 } });
    setActiveTab('history');
  };

  const handleUpdateObservationState = (obsId: string, newState: 'Published' | 'Retracted') => {
    const updatedObs = db.observations.map(o => o.id === obsId ? { ...o, verificationState: newState } : o);
    handleUpdateDb({ ...db, observations: updatedObs });
  };

  const handleReactPost = (postId: string, reactionType: 'applaud' | 'inspire' | 'star') => {
    const updatedPosts = db.classPosts.map(p => {
      if (p.id === postId) {
        return {
          ...p,
          reactions: {
            ...p.reactions,
            [reactionType]: p.reactions[reactionType] + 1
          }
        };
      }
      return p;
    });
    handleUpdateDb({ ...db, classPosts: updatedPosts });
  };

  const unreadNotificationsCount = db.notifications.filter(n => !n.read).length;

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-['Plus_Jakarta_Sans',sans-serif] selection:bg-indigo-500 selection:text-white">
      
      {/* Sandbox Role Switcher Topbar */}
      <RoleSwitcher
        currentRole={currentRole}
        onSelectRole={(r) => {
          setCurrentRole(r);
          setActiveTab('home');
        }}
        currentStudentId={currentStudentId}
        onSelectStudentId={setCurrentStudentId}
        students={db.students}
        currentTeacherId={currentTeacherId}
        onSelectTeacherId={setCurrentTeacherId}
        teachers={db.teachers}
      />

      {/* Main Navigation */}
      <Navbar
        currentRole={currentRole}
        activeTab={activeTab}
        onTabChange={setActiveTab}
        unreadCount={unreadNotificationsCount}
        onOpenRecord={() => setIsRecordModalOpen(true)}
      />

      {/* Main Content Area */}
      <main className="flex-1 pb-16">
        {currentRole === 'subject_teacher' || currentRole === 'class_teacher' ? (
          <>
            {activeTab === 'home' && (
              <TeacherHome
                teacher={currentTeacher}
                classes={db.classes}
                students={db.students}
                observations={db.observations}
                categories={db.categories}
                onOpenRecord={() => setIsRecordModalOpen(true)}
                onNavigateTab={setActiveTab}
                onSelectStudent={(stId) => {
                  setCurrentStudentId(stId);
                  setCurrentRole('student');
                }}
              />
            )}
            {activeTab === 'students' && (
              <StudentDirectory
                students={db.students}
                classes={db.classes}
                observations={db.observations}
                onSelectStudent={(stId) => {
                  setCurrentStudentId(stId);
                  setCurrentRole('student');
                }}
              />
            )}
            {activeTab === 'history' && (
              <TeacherHistory
                observations={db.observations}
                students={db.students}
                classes={db.classes}
                categories={db.categories}
                onUpdateObservationState={handleUpdateObservationState}
              />
            )}
            {activeTab === 'insights' && (
              <TalentDiscovery
                students={db.students}
                observations={db.observations}
                categories={db.categories}
                onSelectStudent={(stId) => {
                  setCurrentStudentId(stId);
                  setCurrentRole('student');
                }}
              />
            )}
          </>
        ) : currentRole === 'student' ? (
          <>
            {activeTab === 'home' && (
              <StudentHome
                student={db.students.find(s => s.id === currentStudentId) || db.students[0]}
                classes={db.classes}
                observations={db.observations}
                categories={db.categories}
              />
            )}
            {activeTab === 'feed' && (
              <ClassroomFeed
                posts={db.classPosts}
                categories={db.categories}
                onReactPost={handleReactPost}
              />
            )}
            {activeTab === 'insights' && (
              <TalentDiscovery
                students={db.students}
                observations={db.observations}
                categories={db.categories}
                onSelectStudent={setCurrentStudentId}
              />
            )}
          </>
        ) : currentRole === 'parent' ? (
          <>
            {activeTab === 'home' && (
              <ParentHome
                students={db.students}
                currentStudentId={currentStudentId}
                onSelectStudentId={setCurrentStudentId}
                classes={db.classes}
                observations={db.observations}
                categories={db.categories}
              />
            )}
            {activeTab === 'ask' && (
              <ParentHome
                students={db.students}
                currentStudentId={currentStudentId}
                onSelectStudentId={setCurrentStudentId}
                classes={db.classes}
                observations={db.observations}
                categories={db.categories}
              />
            )}
            {activeTab === 'feed' && (
              <ClassroomFeed
                posts={db.classPosts}
                categories={db.categories}
                onReactPost={handleReactPost}
              />
            )}
          </>
        ) : (
          <>
            {activeTab === 'home' && <AdminHome db={db} />}
            {activeTab === 'students' && (
              <StudentDirectory
                students={db.students}
                classes={db.classes}
                observations={db.observations}
                onSelectStudent={(stId) => {
                  setCurrentStudentId(stId);
                  setCurrentRole('student');
                }}
              />
            )}
            {activeTab === 'history' && (
              <TeacherHistory
                observations={db.observations}
                students={db.students}
                classes={db.classes}
                categories={db.categories}
                onUpdateObservationState={handleUpdateObservationState}
              />
            )}
            {activeTab === 'audit' && <AdminHome db={db} />}
          </>
        )}
      </main>

      {/* Voice Recorder Modal */}
      <VoiceRecorderModal
        isOpen={isRecordModalOpen}
        onClose={() => setIsRecordModalOpen(false)}
        classes={db.classes}
        students={db.students}
        onExtracted={handleExtractedVoice}
      />

      {/* Observation Review & Verification Modal */}
      {extractedData && (
        <ObservationReviewModal
          isOpen={isReviewModalOpen}
          onClose={() => setIsReviewModalOpen(false)}
          extractedData={extractedData}
          students={db.students.filter(s => s.classId === selectedClassForExtraction)}
          categories={db.categories}
          onConfirmPublish={handleConfirmPublish}
          classId={selectedClassForExtraction}
          teacherId={currentTeacher.id}
          teacherName={currentTeacher.name}
        />
      )}

    </div>
  );
}
