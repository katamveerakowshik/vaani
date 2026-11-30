import React, { useState, useEffect, useRef } from 'react';
import { ClassRoom, Student } from '../../types';
import { Mic, Square, Play, Pause, RotateCcw, Send, Sparkles, X, AlertCircle, CheckCircle2, ChevronRight } from 'lucide-react';

interface VoiceRecorderModalProps {
  isOpen: boolean;
  onClose: () => void;
  classes: ClassRoom[];
  students: Student[];
  onExtracted: (result: any, selectedClassId: string) => void;
}

export const VoiceRecorderModal: React.FC<VoiceRecorderModalProps> = ({
  isOpen,
  onClose,
  classes,
  students,
  onExtracted
}) => {
  const [selectedClassId, setSelectedClassId] = useState(classes[0]?.id || '');
  const [isRecording, setIsRecording] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [transcriptText, setTranscriptText] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Quick prompt presets for testing voice notes without microphone hardware if needed
  const samplePrompts = [
    "Today Harsha solved a difficult mathematics problem that nobody else solved. Teja spoke excellent English during the speech activity. Varshini performed very well in running. Rahul scored 8 points in the chess competition. Priya presented an innovative science project.",
    "Ananya showed great leadership by organizing the class science exhibition groups. Rohan helped clean up the laboratory and demonstrated teamwork.",
  ];

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<any>(null);
  const audioPlaybackRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    if (isRecording && !isPaused) {
      timerRef.current = setInterval(() => {
        setRecordingTime((prev) => prev + 1);
      }, 1000);
    } else {
      clearInterval(timerRef.current);
    }
    return () => clearInterval(timerRef.current);
  }, [isRecording, isPaused]);

  if (!isOpen) return null;

  const startRecording = async () => {
    setErrorMsg(null);
    audioChunksRef.current = [];
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;

      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) {
          audioChunksRef.current.push(e.data);
        }
      };

      mediaRecorder.onstop = () => {
        const blob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        setAudioBlob(blob);
        setAudioUrl(URL.createObjectURL(blob));
        // Also populate default sample transcript if speech wasn't captured
        if (!transcriptText) {
          setTranscriptText(samplePrompts[0]);
        }
      };

      mediaRecorder.start();
      setIsRecording(true);
      setIsPaused(false);
      setRecordingTime(0);
    } catch (err) {
      console.warn('Microphone access denied or unavailable, switching to manual/sample transcript mode.', err);
      setErrorMsg('Microphone access not available. You can type or paste the observation transcript below.');
      setIsRecording(true);
      setRecordingTime(0);
    }
  };

  const pauseRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
      mediaRecorderRef.current.pause();
    }
    setIsPaused(true);
  };

  const resumeRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'paused') {
      mediaRecorderRef.current.resume();
    }
    setIsPaused(false);
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
      mediaRecorderRef.current.stream.getTracks().forEach(t => t.stop());
    }
    setIsRecording(false);
    setIsPaused(false);
    if (!transcriptText) {
      setTranscriptText(samplePrompts[0]);
    }
  };

  const resetRecording = () => {
    stopRecording();
    setAudioBlob(null);
    setAudioUrl(null);
    setRecordingTime(0);
    setTranscriptText('');
    setErrorMsg(null);
  };

  const formatTime = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const remSecs = secs % 60;
    return `${mins.toString().padStart(2, '0')}:${remSecs.toString().padStart(2, '0')}`;
  };

  const handleProcessAI = async () => {
    setIsProcessing(true);
    setErrorMsg(null);
    try {
      let base64Audio = '';
      if (audioBlob) {
        const reader = new FileReader();
        base64Audio = await new Promise((resolve) => {
          reader.onloadend = () => {
            const res = reader.result as string;
            const base64 = res.split(',')[1] || '';
            resolve(base64);
          };
          reader.readAsDataURL(audioBlob);
        });
      }

      const res = await fetch('/api/process-voice', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          transcript: transcriptText || samplePrompts[0],
          classId: selectedClassId,
          audioBase64: base64Audio,
          mimeType: audioBlob ? audioBlob.type : 'audio/webm'
        })
      });

      if (!res.ok) throw new Error('AI processing failed');
      const data = await res.json();
      setIsProcessing(false);
      onExtracted(data, selectedClassId);
      onClose();
    } catch (err: any) {
      console.error(err);
      setErrorMsg('Failed to process with Gemini AI. Please check server logs or try again.');
      setIsProcessing(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full overflow-hidden border border-slate-100 animate-in fade-in zoom-in duration-200">
        
        {/* Header */}
        <div className="bg-gradient-to-r from-indigo-600 to-violet-600 px-6 py-4 text-white flex items-center justify-between">
          <div className="flex items-center space-x-2.5">
            <div className="bg-white/20 p-2 rounded-xl">
              <Mic className="w-5 h-5 text-white" />
            </div>
            <div>
              <h3 className="font-bold text-lg">Voice-First Observation Engine</h3>
              <p className="text-xs text-indigo-100">Speak naturally; Vaani AI extracts individual student records.</p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="text-indigo-200 hover:text-white p-1 rounded-lg hover:bg-white/10 transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          
          {/* Class Selector */}
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">Select Target Class & Section</label>
            <select
              value={selectedClassId}
              onChange={(e) => setSelectedClassId(e.target.value)}
              className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm font-medium text-slate-800 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
            >
              {classes.map((cls) => (
                <option key={cls.id} value={cls.id}>
                  {cls.name} - Section {cls.section} ({cls.room})
                </option>
              ))}
            </select>
          </div>

          {/* Recording Box */}
          <div className="bg-slate-50 border-2 border-dashed border-slate-200 rounded-2xl p-6 text-center flex flex-col items-center justify-center space-y-4">
            
            <div className={`w-20 h-20 rounded-full flex items-center justify-center transition-all ${
              isRecording && !isPaused 
                ? 'bg-rose-500 text-white shadow-lg shadow-rose-200 animate-pulse' 
                : 'bg-indigo-50 text-indigo-600 border border-indigo-200'
            }`}>
              <Mic className="w-8 h-8" />
            </div>

            <div>
              <div className="text-2xl font-mono font-bold text-slate-800 mb-1">
                {formatTime(recordingTime)}
              </div>
              <p className="text-xs text-slate-500">
                {isRecording ? (isPaused ? 'Recording paused' : 'Listening & recording speech...') : 'Tap start to record your observation'}
              </p>
            </div>

            {/* Waveform Animation Simulation */}
            {isRecording && !isPaused && (
              <div className="flex items-center space-x-1 h-8">
                {[40, 65, 30, 85, 50, 95, 45, 75, 60, 35, 90, 55, 70, 40].map((h, i) => (
                  <div 
                    key={i} 
                    className="w-1 bg-indigo-600 rounded-full animate-bounce" 
                    style={{ height: `${h}%`, animationDelay: `${i * 0.1}s` }} 
                  />
                ))}
              </div>
            )}

            {/* Recorder Controls */}
            <div className="flex items-center space-x-3 pt-2">
              {!isRecording ? (
                <button
                  onClick={startRecording}
                  className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold px-6 py-2.5 rounded-xl shadow-md text-sm flex items-center space-x-2 transition-all"
                >
                  <Mic className="w-4 h-4" />
                  <span>Start Recording</span>
                </button>
              ) : (
                <>
                  {isPaused ? (
                    <button
                      onClick={resumeRecording}
                      className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-xl text-sm font-semibold flex items-center space-x-1.5"
                    >
                      <Play className="w-4 h-4" />
                      <span>Resume</span>
                    </button>
                  ) : (
                    <button
                      onClick={pauseRecording}
                      className="bg-amber-500 hover:bg-amber-600 text-white px-4 py-2 rounded-xl text-sm font-semibold flex items-center space-x-1.5"
                    >
                      <Pause className="w-4 h-4" />
                      <span>Pause</span>
                    </button>
                  )}

                  <button
                    onClick={stopRecording}
                    className="bg-rose-600 hover:bg-rose-700 text-white px-5 py-2 rounded-xl text-sm font-semibold flex items-center space-x-1.5"
                  >
                    <Square className="w-4 h-4" />
                    <span>Stop</span>
                  </button>
                </>
              )}

              <button
                onClick={resetRecording}
                className="bg-slate-200 hover:bg-slate-300 text-slate-700 px-3 py-2 rounded-xl text-sm font-medium flex items-center space-x-1"
                title="Reset"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>

          </div>

          {/* Audio Playback if recorded */}
          {audioUrl && (
            <div className="bg-indigo-50/60 border border-indigo-100 rounded-xl p-3 flex items-center justify-between">
              <span className="text-xs font-semibold text-indigo-900">Audio Recorded Successfully</span>
              <audio src={audioUrl} controls className="h-9 w-64 sm:w-80" />
            </div>
          )}

          {/* Transcript Editor & Sample Presets */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-sm font-semibold text-slate-700">Transcript / Observation Note</label>
              <div className="flex space-x-2">
                <button
                  type="button"
                  onClick={() => setTranscriptText(samplePrompts[0])}
                  className="text-xs text-indigo-600 hover:underline font-medium"
                >
                  Load Sample 1 (Multi-Student)
                </button>
                <span className="text-slate-300">|</span>
                <button
                  type="button"
                  onClick={() => setTranscriptText(samplePrompts[1])}
                  className="text-xs text-indigo-600 hover:underline font-medium"
                >
                  Load Sample 2
                </button>
              </div>
            </div>
            <textarea
              rows={4}
              value={transcriptText}
              onChange={(e) => setTranscriptText(e.target.value)}
              placeholder="Type or speak observation (e.g. 'Today Harsha solved a difficult math problem...')"
              className="w-full bg-slate-50 border border-slate-300 rounded-xl p-3 text-sm text-slate-800 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
            />
          </div>

          {errorMsg && (
            <div className="bg-amber-50 border border-amber-200 text-amber-800 p-3 rounded-xl text-xs flex items-center space-x-2">
              <AlertCircle className="w-4 h-4 shrink-0 text-amber-600" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Footer Actions */}
          <div className="flex items-center justify-end space-x-3 pt-2">
            <button
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl border border-slate-300 text-slate-700 text-sm font-medium hover:bg-slate-100 transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleProcessAI}
              disabled={isProcessing || !transcriptText.trim()}
              className="bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700 text-white px-6 py-2.5 rounded-xl text-sm font-semibold shadow-md shadow-indigo-200 flex items-center space-x-2 disabled:opacity-50 transition-all"
            >
              {isProcessing ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>Gemini AI Processing...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  <span>Extract Observations</span>
                  <ChevronRight className="w-4 h-4" />
                </>
              )}
            </button>
          </div>

        </div>

      </div>
    </div>
  );
};
