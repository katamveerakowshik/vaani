export type UserRole = 'admin' | 'subject_teacher' | 'class_teacher' | 'student' | 'parent';

export interface School {
  id: string;
  name: string;
  code: string;
  location: string;
}

export interface ClassRoom {
  id: string;
  name: string;
  section: string;
  room: string;
  classTeacherId: string;
}

export interface Teacher {
  id: string;
  name: string;
  email: string;
  role: string;
  subject: string;
  classIds: string[];
}

export interface Student {
  id: string;
  name: string;
  rollNo: string;
  classId: string;
  avatar: string;
  parentEmail: string;
}

export interface Category {
  id: string;
  name: string;
  icon: string;
  color: string;
}

export type ObservationType = 'Achievement' | 'Improvement' | 'Participation' | 'Difficulty' | 'Teacher Feedback';
export type VerificationState = 'Draft' | 'Pending Review' | 'Verified' | 'Published' | 'Retracted';

export interface Observation {
  id: string;
  classId: string;
  teacherId: string;
  teacherName: string;
  transcriptSegment: string;
  studentMention: string;
  matchedStudentId: string | null;
  title: string;
  description: string;
  originalEvidenceExcerpt: string;
  primaryCategory: string;
  secondaryCategories: string[];
  activityType: string;
  observationType: ObservationType;
  explicitMetrics: string | null;
  needsReview: boolean;
  ambiguityReason?: string | null;
  verificationState: VerificationState;
  createdAt: string;
}

export interface ClassPost {
  id: string;
  observationId: string;
  classId: string;
  studentName: string;
  title: string;
  description: string;
  primaryCategory: string;
  teacherName: string;
  createdAt: string;
  reactions: {
    applaud: number;
    inspire: number;
    star: number;
  };
}

export interface AppNotification {
  id: string;
  userId: string;
  title: string;
  message: string;
  read: boolean;
  createdAt: string;
}

export interface AuditLog {
  id: string;
  action: string;
  details: string;
  timestamp: string;
}

export interface DatabaseState {
  school: School;
  classes: ClassRoom[];
  teachers: Teacher[];
  students: Student[];
  categories: Category[];
  observations: Observation[];
  classPosts: ClassPost[];
  notifications: AppNotification[];
  auditLogs: AuditLog[];
}
