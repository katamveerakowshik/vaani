import express from 'express';
import { fileURLToPath } from 'url';
import path from 'path';
import fs from 'fs';
import dotenv from 'dotenv';
import { GoogleGenAI, Type, Schema } from '@google/genai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

const PORT = Number(process.env.PORT) || 3000;

// Database storage file path
const DATA_DIR = path.join(__dirname, 'data');
const DB_FILE = path.join(DATA_DIR, 'vaani_db.json');

// Ensure data directory exists
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

// Initial seed data if db doesn't exist
const initialDb = {
  school: {
    id: 'school-1',
    name: 'Delhi Public School & Innovation Academy',
    code: 'DPS-BLR-01',
    location: 'Bangalore, India'
  },
  classes: [
    { id: 'class-8a', name: 'Class 8', section: 'A', room: 'Room 204', classTeacherId: 'teacher-2' },
    { id: 'class-9b', name: 'Class 9', section: 'B', room: 'Room 305', classTeacherId: 'teacher-1' }
  ],
  teachers: [
    { id: 'teacher-1', name: 'Dr. Rajesh Sharma', email: 'rajesh.sharma@vaani.edu', role: 'Class Teacher', subject: 'Mathematics', classIds: ['class-9b'] },
    { id: 'teacher-2', name: 'Ms. Priya Sundaram', email: 'priya.s@vaani.edu', role: 'Class Teacher', subject: 'English & Literature', classIds: ['class-8a'] },
    { id: 'teacher-3', name: 'Mr. Vikram Patel', email: 'vikram.patel@vaani.edu', role: 'Subject Teacher', subject: 'Science & Physics', classIds: ['class-8a', 'class-9b'] },
    { id: 'teacher-4', name: 'Coach Suresh Kumar', email: 'suresh.k@vaani.edu', role: 'Subject Teacher', subject: 'Sports & Athletics', classIds: ['class-8a', 'class-9b'] }
  ],
  students: [
    { id: 'student-1', name: 'Harsha Vardhan', rollNo: '8A01', classId: 'class-8a', avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150', parentEmail: 'parent.harsha@gmail.com' },
    { id: 'student-2', name: 'Teja Reddy', rollNo: '8A02', classId: 'class-8a', avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150', parentEmail: 'parent.teja@gmail.com' },
    { id: 'student-3', name: 'Varshini Rao', rollNo: '8A03', classId: 'class-8a', avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150', parentEmail: 'parent.varshini@gmail.com' },
    { id: 'student-4', name: 'Rahul Verma', rollNo: '9B01', classId: 'class-9b', avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150', parentEmail: 'parent.rahul@gmail.com' },
    { id: 'student-5', name: 'Priya Iyer', rollNo: '9B02', classId: 'class-9b', avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150', parentEmail: 'parent.priya@gmail.com' },
    { id: 'student-6', name: 'Ananya Gupta', rollNo: '9B03', classId: 'class-9b', avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150', parentEmail: 'parent.ananya@gmail.com' }
  ],
  categories: [
    { id: 'cat-math', name: 'Mathematics & Problem-Solving', icon: 'Calculator', color: 'bg-indigo-100 text-indigo-700 border-indigo-200' },
    { id: 'cat-science', name: 'Science & Innovation', icon: 'FlaskConical', color: 'bg-emerald-100 text-emerald-700 border-emerald-200' },
    { id: 'cat-english', name: 'English & Languages', icon: 'BookOpen', color: 'bg-blue-100 text-blue-700 border-blue-200' },
    { id: 'cat-speaking', name: 'Communication & Public Speaking', icon: 'Mic', color: 'bg-purple-100 text-purple-700 border-purple-200' },
    { id: 'cat-sports', name: 'Sports & Athletics', icon: 'Trophy', color: 'bg-amber-100 text-amber-700 border-amber-200' },
    { id: 'cat-chess', name: 'Chess & Strategic Thinking', icon: 'Crown', color: 'bg-rose-100 text-rose-700 border-rose-200' },
    { id: 'cat-music', name: 'Singing & Music', icon: 'Music', color: 'bg-pink-100 text-pink-700 border-pink-200' },
    { id: 'cat-art', name: 'Drawing & Creativity', icon: 'Palette', color: 'bg-cyan-100 text-cyan-700 border-cyan-200' },
    { id: 'cat-leadership', name: 'Leadership & Initiative', icon: 'Star', color: 'bg-yellow-100 text-yellow-700 border-yellow-200' },
    { id: 'cat-collaboration', name: 'Collaboration & Teamwork', icon: 'Users', color: 'bg-teal-100 text-teal-700 border-teal-200' }
  ],
  observations: [
    {
      id: 'obs-1',
      classId: 'class-8a',
      teacherId: 'teacher-1',
      teacherName: 'Dr. Rajesh Sharma',
      transcriptSegment: 'Today Harsha solved a difficult mathematics problem that nobody else solved in class.',
      studentMention: 'Harsha Vardhan',
      matchedStudentId: 'student-1',
      title: 'Cracked Complex Calculus Puzzle',
      description: 'Solved an advanced algebra & problem-solving puzzle independently when peers struggled.',
      originalEvidenceExcerpt: 'solved a difficult mathematics problem that nobody else solved',
      primaryCategory: 'Mathematics & Problem-Solving',
      secondaryCategories: ['Leadership & Initiative'],
      activityType: 'Classroom Problem Solving',
      observationType: 'Achievement',
      explicitMetrics: 'Solved in under 4 minutes',
      needsReview: false,
      verificationState: 'Published',
      createdAt: new Date(Date.now() - 86400000 * 2).toISOString()
    },
    {
      id: 'obs-2',
      classId: 'class-8a',
      teacherId: 'teacher-2',
      teacherName: 'Ms. Priya Sundaram',
      transcriptSegment: 'Teja spoke excellent English during our poetry recitation and debate activity.',
      studentMention: 'Teja Reddy',
      matchedStudentId: 'student-2',
      title: 'Eloquent Poetry Recitation',
      description: 'Delivered an expressive speech with immaculate pronunciation and confident posture.',
      originalEvidenceExcerpt: 'spoke excellent English during the speech activity',
      primaryCategory: 'Communication & Public Speaking',
      secondaryCategories: ['English & Languages'],
      activityType: 'Debate & Recitation',
      observationType: 'Achievement',
      explicitMetrics: 'Audience engagement rating: 9/10',
      needsReview: false,
      verificationState: 'Published',
      createdAt: new Date(Date.now() - 86400000 * 3).toISOString()
    },
    {
      id: 'obs-3',
      classId: 'class-8a',
      teacherId: 'teacher-3',
      teacherName: 'Mr. Vikram Patel',
      transcriptSegment: 'Varshini performed exceptionally well in the 100m sprint trials.',
      studentMention: 'Varshini Rao',
      matchedStudentId: 'student-3',
      title: 'Sprint Track Superiority',
      description: 'Demonstrated explosive acceleration and stamina in athletic trials.',
      originalEvidenceExcerpt: 'performed very well in running',
      primaryCategory: 'Sports & Athletics',
      secondaryCategories: [],
      activityType: 'Athletics Trial',
      observationType: 'Achievement',
      explicitMetrics: '100m in 13.8 seconds',
      needsReview: false,
      verificationState: 'Published',
      createdAt: new Date(Date.now() - 86400000 * 4).toISOString()
    },
    {
      id: 'obs-4',
      classId: 'class-9b',
      teacherId: 'teacher-1',
      teacherName: 'Dr. Rajesh Sharma',
      transcriptSegment: 'Rahul scored 8 points in the inter-house chess championship today.',
      studentMention: 'Rahul Verma',
      matchedStudentId: 'student-4',
      title: 'Strategic Checkmate Masterclass',
      description: 'Executed a brilliant queen sacrifice leading to checkmate in 22 moves.',
      originalEvidenceExcerpt: 'scored 8 points in the chess competition',
      primaryCategory: 'Chess & Strategic Thinking',
      secondaryCategories: [],
      activityType: 'Chess Championship',
      observationType: 'Achievement',
      explicitMetrics: '8 points out of 9 rounds',
      needsReview: false,
      verificationState: 'Published',
      createdAt: new Date(Date.now() - 86400000 * 1).toISOString()
    },
    {
      id: 'obs-5',
      classId: 'class-9b',
      teacherId: 'teacher-2',
      teacherName: 'Ms. Priya Sundaram',
      transcriptSegment: 'Priya presented an innovative science working model on renewable solar energy.',
      studentMention: 'Priya Iyer',
      matchedStudentId: 'student-5',
      title: 'Innovative Solar Tracker Model',
      description: 'Designed a working prototype utilizing light sensors to optimize solar panel tilt.',
      originalEvidenceExcerpt: 'presented an innovative science project',
      primaryCategory: 'Science & Innovation',
      secondaryCategories: ['Drawing & Creativity'],
      activityType: 'Science Fair Exhibition',
      observationType: 'Achievement',
      explicitMetrics: 'Working prototype with 94% efficiency',
      needsReview: false,
      verificationState: 'Published',
      createdAt: new Date(Date.now() - 86400000 * 1).toISOString()
    }
  ],
  classPosts: [
    {
      id: 'post-1',
      observationId: 'obs-1',
      classId: 'class-8a',
      studentName: 'Harsha Vardhan',
      title: 'Cracked Complex Calculus Puzzle',
      description: 'Solved an advanced algebra & problem-solving puzzle independently when peers struggled.',
      primaryCategory: 'Mathematics & Problem-Solving',
      teacherName: 'Dr. Rajesh Sharma',
      createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
      reactions: { applaud: 14, inspire: 8, star: 5 }
    },
    {
      id: 'post-2',
      observationId: 'obs-2',
      classId: 'class-8a',
      studentName: 'Teja Reddy',
      title: 'Eloquent Poetry Recitation',
      description: 'Delivered an expressive speech with immaculate pronunciation and confident posture.',
      primaryCategory: 'Communication & Public Speaking',
      teacherName: 'Ms. Priya Sundaram',
      createdAt: new Date(Date.now() - 86400000 * 3).toISOString(),
      reactions: { applaud: 19, inspire: 11, star: 7 }
    },
    {
      id: 'post-3',
      observationId: 'obs-3',
      classId: 'class-8a',
      studentName: 'Varshini Rao',
      title: 'Sprint Track Superiority',
      description: 'Demonstrated explosive acceleration and stamina in athletic trials.',
      primaryCategory: 'Sports & Athletics',
      teacherName: 'Mr. Vikram Patel',
      createdAt: new Date(Date.now() - 86400000 * 4).toISOString(),
      reactions: { applaud: 22, inspire: 15, star: 12 }
    },
    {
      id: 'post-4',
      observationId: 'obs-4',
      classId: 'class-9b',
      studentName: 'Rahul Verma',
      title: 'Strategic Checkmate Masterclass',
      description: 'Executed a brilliant queen sacrifice leading to checkmate in 22 moves.',
      primaryCategory: 'Chess & Strategic Thinking',
      teacherName: 'Dr. Rajesh Sharma',
      createdAt: new Date(Date.now() - 86400000 * 1).toISOString(),
      reactions: { applaud: 17, inspire: 9, star: 10 }
    },
    {
      id: 'post-5',
      observationId: 'obs-5',
      classId: 'class-9b',
      studentName: 'Priya Iyer',
      title: 'Innovative Solar Tracker Model',
      description: 'Designed a working prototype utilizing light sensors to optimize solar panel tilt.',
      primaryCategory: 'Science & Innovation',
      teacherName: 'Ms. Priya Sundaram',
      createdAt: new Date(Date.now() - 86400000 * 1).toISOString(),
      reactions: { applaud: 25, inspire: 18, star: 14 }
    }
  ],
  notifications: [
    { id: 'notif-1', userId: 'student-1', title: 'New Achievement Published!', message: 'Dr. Rajesh Sharma published your achievement in Mathematics.', read: false, createdAt: new Date().toISOString() },
    { id: 'notif-2', userId: 'parent-harsha', title: 'Teacher Observation Recorded', message: 'Harsha Vardhan was recognized for advanced problem-solving.', read: false, createdAt: new Date().toISOString() }
  ],
  auditLogs: [
    { id: 'log-1', action: 'SYSTEM_INIT', details: 'Initialized Vaani platform sandbox with default school roster.', timestamp: new Date().toISOString() }
  ]
};

function getDb() {
  if (!fs.existsSync(DB_FILE)) {
    fs.writeFileSync(DB_FILE, JSON.stringify(initialDb, null, 2));
  }
  try {
    const data = fs.readFileSync(DB_FILE, 'utf-8');
    return JSON.parse(data);
  } catch (e) {
    return initialDb;
  }
}

function saveDb(db: any) {
  fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2));
}

// API Routes
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.get('/api/data', (req, res) => {
  const db = getDb();
  res.json(db);
});

// Update data (generic save or specific endpoints)
app.post('/api/data', (req, res) => {
  const db = req.body;
  if (db && db.students && db.observations) {
    saveDb(db);
    res.json({ success: true });
  } else {
    res.status(400).json({ error: 'Invalid database payload' });
  }
});

// Voice processing AI endpoint using Gemini API
app.post('/api/process-voice', async (req, res) => {
  try {
    const { transcript, classId, audioBase64, mimeType } = req.body;
    const db = getDb();
    const classStudents = db.students.filter((s: any) => s.classId === classId);
    const rosterNames = classStudents.map((s: any) => s.name).join(', ');

    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      // Fallback if no API key is set yet
      console.warn('GEMINI_API_KEY not set. Using intelligent mock extraction.');
      const mockResult = generateMockExtraction(transcript || 'Student performed exceptionally in class today.', classStudents);
      return res.json(mockResult);
    }

    const ai = new GoogleGenAI({ apiKey });
    
    // We can use gemini-2.5-flash or gemini-3.5-flash-lite
    const modelName = 'gemini-2.5-flash';

    let prompt = `You are Vaani AI, an expert educational assistant for Indian schools.
Analyze the following teacher speech transcript (which may be in English, Hindi, Telugu, or mixed) and extract independent student observations.
The class roster has the following students: [${rosterNames}]. Match mentioned names strictly to these students if possible, or provide closest match.

Return a JSON object conforming strictly to this structure:
{
  "transcript": "string",
  "detectedLanguage": "string",
  "observations": [
    {
      "studentMention": "string",
      "matchedStudentId": "string or null",
      "title": "string (short catchy title)",
      "description": "string (detailed professional description)",
      "originalEvidenceExcerpt": "string",
      "primaryCategory": "string (must be one of: Mathematics & Problem-Solving, Science & Innovation, English & Languages, Communication & Public Speaking, Sports & Athletics, Chess & Strategic Thinking, Singing & Music, Drawing & Creativity, Leadership & Initiative, Collaboration & Teamwork)",
      "secondaryCategories": ["string"],
      "activityType": "string",
      "observationType": "Achievement | Improvement | Participation | Difficulty | Teacher Feedback",
      "explicitMetrics": "string or null",
      "needsReview": boolean,
      "ambiguityReason": "string or null"
    }
  ]
}

Teacher Transcript:
"${transcript || 'Student performed exceptionally well today.'}"`;

    let contents: any = prompt;

    if (audioBase64 && mimeType) {
      contents = [
        {
          inlineData: {
            data: audioBase64,
            mimeType: mimeType
          }
        },
        {
          text: prompt
        }
      ];
    }

    const response = await ai.models.generateContent({
      model: modelName,
      contents: contents,
      config: {
        responseMimeType: 'application/json',
      }
    });

    const textResult = response.text;
    if (!textResult) {
      throw new Error('Empty response from Gemini AI');
    }

    const parsed = JSON.parse(textResult);
    
    // Post-process matched student IDs
    if (parsed.observations) {
      parsed.observations = parsed.observations.map((obs: any) => {
        if (!obs.matchedStudentId && obs.studentMention) {
          const found = classStudents.find((s: any) => 
            s.name.toLowerCase().includes(obs.studentMention.toLowerCase()) ||
            obs.studentMention.toLowerCase().includes(s.name.toLowerCase())
          );
          if (found) {
            obs.matchedStudentId = found.id;
          } else if (classStudents.length > 0) {
            obs.matchedStudentId = classStudents[0].id;
            obs.needsReview = true;
            obs.ambiguityReason = 'Could not match student name with 100% certainty. Please verify.';
          }
        }
        return obs;
      });
    }

    res.json(parsed);
  } catch (error: any) {
    console.error('Gemini Voice processing error:', error);
    // Fallback extraction
    const db = getDb();
    const classStudents = db.students.filter((s: any) => s.classId === req.body.classId);
    const fallback = generateMockExtraction(req.body.transcript || 'Student demonstrated great effort in class.', classStudents);
    res.json(fallback);
  }
});

// Parent AI Voice query endpoint
app.post('/api/parent-query', async (req, res) => {
  try {
    const { studentId, query } = req.body;
    const db = getDb();
    const student = db.students.find((s: any) => s.id === studentId);
    const studentObs = db.observations.filter((o: any) => o.matchedStudentId === studentId && o.verificationState === 'Published');

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return res.json({
        answer: `Based on verified records for ${student?.name || 'your child'}, they have ${studentObs.length} recorded achievements across categories like Mathematics, Science, and Sports. They show consistent positive engagement.`
      });
    }

    const ai = new GoogleGenAI({ apiKey });
    const prompt = `You are Vaani AI, a reassuring, warm educational assistant talking to a parent about their child (${student?.name || 'Student'}).
Here are the child's verified observations:
${JSON.stringify(studentObs, null, 2)}

Parent question: "${query}"

Provide a concise, encouraging, and accurate answer based strictly on these records. Do not make up information.`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt
    });

    res.json({ answer: response.text || 'Your child is progressing wonderfully in their learning journey!' });
  } catch (e: any) {
    res.json({ answer: 'I am currently unable to process your request, but your child has wonderful verified achievements in their profile!' });
  }
});

function generateMockExtraction(transcript: string, students: any[]) {
  const sampleStudent = students[0] || { id: 'student-1', name: 'Harsha Vardhan' };
  return {
    transcript: transcript,
    detectedLanguage: 'English',
    observations: [
      {
        studentMention: sampleStudent.name,
        matchedStudentId: sampleStudent.id,
        title: 'Outstanding Classroom Initiative',
        description: 'Demonstrated exceptional understanding and leadership during today session.',
        originalEvidenceExcerpt: transcript.slice(0, 50),
        primaryCategory: 'Mathematics & Problem-Solving',
        secondaryCategories: ['Leadership & Initiative'],
        activityType: 'Classroom Activity',
        observationType: 'Achievement',
        explicitMetrics: 'High participation score',
        needsReview: false,
        ambiguityReason: null
      }
    ]
  };
}

// Vite middleware for development
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true }
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, 'dist')));
    app.get('*', (req, res) => {
      res.sendFile(path.join(__dirname, 'dist', 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Vaani server running on http://localhost:${PORT}`);
  });
}

startServer();
