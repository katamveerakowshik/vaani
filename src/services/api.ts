import { DatabaseState, Observation, ClassPost } from '../types';

export async function fetchDatabase(): Promise<DatabaseState> {
  try {
    const res = await fetch('/api/data');
    if (!res.ok) throw new Error('Failed to fetch database');
    return await res.json();
  } catch (err) {
    console.error('API fetch error, using fallback state', err);
    throw err;
  }
}

export async function saveDatabase(db: DatabaseState): Promise<void> {
  const res = await fetch('/api/data', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(db)
  });
  if (!res.ok) throw new Error('Failed to save database');
}

export async function processVoiceObservation(transcript: string, classId: string, audioBase64?: string, mimeType?: string) {
  const res = await fetch('/api/process-voice', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ transcript, classId, audioBase64, mimeType })
  });
  if (!res.ok) throw new Error('Voice processing failed');
  return await res.json();
}

export async function askParentAI(studentId: string, query: string) {
  const res = await fetch('/api/parent-query', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ studentId, query })
  });
  if (!res.ok) throw new Error('Parent AI query failed');
  return await res.json();
}
