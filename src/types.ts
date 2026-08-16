export type SystemTab = 
  | 'simulation' 
  | 'presentation' 
  | 'verses' 
  | 'scada' 
  | 'architecture' 
  | 'cinematic';

export type LightColorTheme = 'emerald' | 'cyan' | 'amber' | 'ruby' | 'white';

export interface SujudVerse {
  id: number;
  surahNumber: number;
  surahNameAr: string;
  surahNameEn: string;
  ayahNumber: number;
  globalAyahNumber: number;
  juzNumber: number;
  pageNumber: number;
  revelationType: 'مكية' | 'مدنية';
  fullAyahText: string;
  sajdahPhrase: string;
  audioDurationSeconds: number;
  sajdahTimestamp: number; // seconds into audio where sajdah word occurs
  sajdahRatio: number; // percentage into audio (0.0 to 1.0)
  fiqhNote: string;
  meaningSummary: string;
  audioSampleUrl?: string;
}

export interface ImamReciter {
  id: string;
  nameAr: string;
  nameEn: string;
  title: string;
  avatarText: string;
  recitationStyle: string;
}

export interface ScadaMetric {
  name: string;
  value: string | number;
  unit: string;
  status: 'normal' | 'warning' | 'alert';
  trend: 'stable' | 'up' | 'down';
  description: string;
}

export interface LogEntry {
  id: string;
  timestamp: string;
  type: 'INFO' | 'AI_TRIGGER' | 'PLC_COMMAND' | 'DALI_SCENE' | 'SECURITY' | 'HEARTBEAT';
  message: string;
  source: string;
}

export interface PresentationSlide {
  id: number;
  title: string;
  subtitle: string;
  category: string;
  keyPoints: string[];
  graphicType: 'vision' | 'challenge' | 'solution' | 'journey' | 'pipeline' | 'hardware' | 'timing' | 'safety' | 'roadmap' | 'metrics' | 'conclusion';
  detailsHtml?: string;
}
