import React, { useState } from 'react';
import { 
  BookOpen, 
  Search, 
  Play, 
  Square, 
  CheckCircle2, 
  Compass, 
  Info,
  Scale,
  Volume2
} from 'lucide-react';
import { ChromaPulseCircle } from './ChromaPulseCircle';
import { SUJUD_VERSES, IMAMS_LIST } from '../data/sujudVerses';
import { SujudVerse, ImamReciter } from '../types';
import { audioEngine } from '../services/audioSynthesizer';

interface VersesDatabaseProps {
  onSelectAndSimulate: (verse: SujudVerse) => void;
}

export const VersesDatabase: React.FC<VersesDatabaseProps> = ({ onSelectAndSimulate }) => {
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [filterType, setFilterType] = useState<'all' | 'مكية' | 'مدنية'>('all');
  const [playingVerseId, setPlayingVerseId] = useState<number | null>(null);
  const [selectedImam, setSelectedImam] = useState<ImamReciter>(IMAMS_LIST[0]);

  const filteredVerses = SUJUD_VERSES.filter((v) => {
    const matchesSearch = 
      v.surahNameAr.includes(searchQuery) ||
      v.fullAyahText.includes(searchQuery) ||
      v.surahNumber.toString().includes(searchQuery) ||
      v.ayahNumber.toString().includes(searchQuery);
    const matchesType = filterType === 'all' || v.revelationType === filterType;
    return matchesSearch && matchesType;
  });

  const handlePlayAudio = (verse: SujudVerse) => {
    if (playingVerseId === verse.id) {
      audioEngine.stop();
      setPlayingVerseId(null);
      return;
    }

    setPlayingVerseId(verse.id);
    audioEngine.playRealRecitation(
      verse,
      selectedImam,
      () => {},
      () => {
        setPlayingVerseId(null);
      }
    );
  };

  return (
    <div className="space-y-6">
      
      {/* Top Banner & Fiqh Summary */}
      <div className="bg-slate-900 p-6 rounded-2xl border border-slate-800 shadow-xl space-y-4">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="px-3 py-0.5 rounded-full text-xs font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                قاعدة بيانات الذكاء الاصطناعي
              </span>
              <span className="text-xs text-slate-400">15 موضعاً معتمداً في القرآن الكريم</span>
            </div>
            <h2 className="text-2xl font-bold text-white font-tajawal">
              موسوعة آيات سجود التلاوة الخمس عشرة
            </h2>
            <p className="text-sm text-slate-300 mt-1 max-w-3xl">
              تتضمن قاعدة البيانات المدمجة في خوادم Faster-Whisper Edge معالجة مسبقة ومطابقة فورية لكافة مواضع سجود التلاوة الـ 15 مع التحقق السياقي لمنع أي تفعيل خاطئ.
            </p>
          </div>

          {/* Fiqh Summary Pill */}
          <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 text-xs space-y-1.5 shrink-0 max-w-sm">
            <div className="font-bold text-amber-300 flex items-center gap-1.5">
              <Scale className="w-4 h-4 text-amber-400" />
              <span>الحكم الفقهي لسجود التلاوة</span>
            </div>
            <p className="text-slate-400 text-[11px] leading-relaxed">
              سنة مؤكدة عند جمهور الفقهاء (المالكية والشافعية والحنابلة)، وواجبة عند الحنفية، يسجد فيها القارئ والمستمع تعظيماً لله وخضوعاً لجلاله.
            </p>
          </div>
        </div>

        {/* Search & Filter Bar */}
        <div className="flex flex-col sm:flex-row items-center gap-3 pt-2 border-t border-slate-800">
          <div className="relative flex-1 w-full">
            <Search className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              id="input-verse-search"
              placeholder="ابحث باسم السورة، رقم الآية، أو جزء من النص القرآني..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pr-10 pl-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-emerald-500 transition-all"
            />
          </div>

          <div className="flex items-center gap-2 self-stretch sm:self-auto">
            {(['all', 'مكية', 'مدنية'] as const).map((type) => (
              <button
                key={type}
                id={`filter-verse-${type}`}
                onClick={() => setFilterType(type)}
                className={`px-4 py-2 rounded-xl text-xs font-bold border transition-all ${
                  filterType === type
                    ? 'bg-emerald-600 text-white border-emerald-500 shadow-md'
                    : 'bg-slate-950 text-slate-400 border-slate-800 hover:bg-slate-800'
                }`}
              >
                {type === 'all' ? 'جميع الآيات (15)' : `${type}`}
              </button>
            ))}
          </div>
        </div>

        {/* Live Imam Reciter Switcher */}
        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-800/80">
          <span className="text-xs text-slate-400 flex items-center gap-1">
            <Volume2 className="w-3.5 h-3.5 text-emerald-400" />
            القارئ للاستماع المباشر:
          </span>
          {IMAMS_LIST.map((imam) => (
            <button
              key={imam.id}
              onClick={() => {
                if (playingVerseId !== null) audioEngine.stop();
                setPlayingVerseId(null);
                setSelectedImam(imam);
              }}
              className={`px-3 py-1 rounded-lg text-xs font-medium border transition-all ${
                selectedImam.id === imam.id
                  ? 'bg-emerald-950/80 text-emerald-300 border-emerald-500 font-bold'
                  : 'bg-slate-950 text-slate-400 border-slate-800 hover:bg-slate-800'
              }`}
            >
              {imam.nameAr.replace('فضيلة الشيخ د. ', '').replace('فضيلة الشيخ ', '')}
            </button>
          ))}
        </div>
      </div>

      {/* Verses Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredVerses.map((verse, idx) => (
          <div
            key={verse.id}
            id={`verse-card-${verse.id}`}
            className="bg-slate-900/90 rounded-2xl border border-slate-800 hover:border-emerald-500/50 p-5 shadow-lg transition-all flex flex-col justify-between space-y-4 group"
          >
            {/* Card Header */}
            <div>
              <div className="flex items-center justify-between text-xs mb-3">
                <div className="flex items-center gap-2">
                  <span className="w-7 h-7 rounded-lg bg-emerald-950 border border-emerald-700/60 flex items-center justify-center font-bold text-emerald-400">
                    {idx + 1}
                  </span>
                  <span className="font-bold text-white text-sm">
                    سورة {verse.surahNameAr} ({verse.surahNameEn})
                  </span>
                </div>

                <div className="flex items-center gap-2 text-slate-400 font-mono">
                  <span className="px-2 py-0.5 rounded bg-slate-950 border border-slate-800">
                    آية {verse.ayahNumber}
                  </span>
                  <span className="px-2 py-0.5 rounded bg-slate-950 border border-slate-800">
                    الجزء {verse.juzNumber}
                  </span>
                  <span className="px-2 py-0.5 rounded bg-slate-950 border border-slate-800">
                    {verse.revelationType}
                  </span>
                </div>
              </div>

              {/* Ayah Quranic Calligraphy */}
              <div className="bg-slate-950 p-4 rounded-xl border border-slate-800/80 my-2 text-right relative overflow-hidden">
                <div className="absolute top-1 left-2 text-[10px] text-slate-600 font-mono">
                  صـ {verse.pageNumber}
                </div>
                <p className="font-quran text-lg md:text-xl text-slate-100 leading-loose">
                  {verse.fullAyahText}
                </p>
                <div className="mt-2 text-xs text-emerald-400 font-bold flex items-center gap-1.5">
                  <ChromaPulseCircle size="xs" />
                  <span>موضع السجدة المرصود: "{verse.sajdahPhrase}"</span>
                </div>
              </div>

              {/* Fiqh and Meaning notes */}
              <div className="space-y-1.5 text-xs text-slate-300 mt-3">
                <p className="text-slate-400">
                  <strong className="text-slate-200">المعنى:</strong> {verse.meaningSummary}
                </p>
                <p className="text-slate-400">
                  <strong className="text-amber-400/90">الفقه:</strong> {verse.fiqhNote}
                </p>
              </div>
            </div>

            {/* Actions Bar */}
            <div className="pt-3 border-t border-slate-800 flex items-center justify-between gap-3">
              <button
                id={`btn-audio-${verse.id}`}
                onClick={() => handlePlayAudio(verse)}
                className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold border transition-all ${
                  playingVerseId === verse.id
                    ? 'bg-rose-600 text-white border-rose-500 shadow-md animate-pulse'
                    : 'bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700'
                }`}
              >
                {playingVerseId === verse.id ? (
                  <>
                    <Square className="w-3.5 h-3.5 fill-current" />
                    <span>إيقاف الصوت</span>
                  </>
                ) : (
                  <>
                    <Play className="w-3.5 h-3.5 fill-current" />
                    <span>استماع للتلاوة</span>
                  </>
                )}
              </button>

              <button
                id={`btn-simulate-${verse.id}`}
                onClick={() => onSelectAndSimulate(verse)}
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-500 text-white shadow-md shadow-emerald-950 transition-all"
              >
                <Compass className="w-4 h-4" />
                <span>تشغيل في المحاكي الحي</span>
              </button>
            </div>

          </div>
        ))}
      </div>

    </div>
  );
};
