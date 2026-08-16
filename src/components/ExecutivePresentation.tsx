import React, { useState, useEffect } from 'react';
import { 
  ChevronRight, 
  ChevronLeft, 
  Play, 
  Pause, 
  Maximize2, 
  Minimize2, 
  Layers, 
  Cpu, 
  ShieldCheck, 
  Activity,
  CheckCircle,
  FileText,
  Volume2,
  Clock,
  Zap,
  Network
} from 'lucide-react';
import { PRESENTATION_SLIDES } from '../data/slidesData';
import { PresentationSlide } from '../types';
import { AudioMixerConsole } from './AudioMixerConsole';
import { audioEngine } from '../services/audioSynthesizer';

export const ExecutivePresentation: React.FC = () => {
  const [currentSlideIndex, setCurrentSlideIndex] = useState<number>(0);
  const [isAutoplay, setIsAutoplay] = useState<boolean>(false);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);

  const slide = PRESENTATION_SLIDES[currentSlideIndex];

  // Autoplay handler
  useEffect(() => {
    let timer: number;
    if (isAutoplay) {
      timer = window.setInterval(() => {
        setCurrentSlideIndex((prev) => (prev + 1) % PRESENTATION_SLIDES.length);
      }, 7000);
    }
    return () => clearInterval(timer);
  }, [isAutoplay]);

  const handleNext = () => {
    setCurrentSlideIndex((prev) => (prev + 1) % PRESENTATION_SLIDES.length);
  };

  const handlePrev = () => {
    setCurrentSlideIndex((prev) => (prev - 1 + PRESENTATION_SLIDES.length) % PRESENTATION_SLIDES.length);
  };

  return (
    <div className={`space-y-6 ${isFullscreen ? 'fixed inset-0 z-50 bg-slate-950 p-6 overflow-y-auto' : ''}`}>
      
      {/* Top Header & Slide Navigation Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-4 bg-slate-900 p-4 rounded-2xl border border-slate-800 shadow-xl">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-600/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400 font-bold">
            {currentSlideIndex + 1}/{PRESENTATION_SLIDES.length}
          </div>
          <div>
            <span className="text-xs font-bold text-emerald-400 px-2.5 py-0.5 rounded-full bg-emerald-950 border border-emerald-800">
              {slide.category}
            </span>
            <h2 className="text-lg font-bold text-white font-tajawal truncate max-w-md mt-0.5">
              {slide.title}
            </h2>
          </div>
        </div>

        {/* Controls */}
        <div className="flex items-center gap-2">
          {/* Autoplay toggle */}
          <button
            id="btn-slide-autoplay"
            onClick={() => setIsAutoplay(!isAutoplay)}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold border transition-all ${
              isAutoplay
                ? 'bg-amber-600 text-white border-amber-500 shadow-md'
                : 'bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700'
            }`}
          >
            {isAutoplay ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            <span>{isAutoplay ? 'إيقاف التشغيل التلقائي' : 'تشغيل تلقائي (7ث)'}</span>
          </button>

          {/* Fullscreen toggle */}
          <button
            id="btn-slide-fullscreen"
            onClick={() => setIsFullscreen(!isFullscreen)}
            className="p-2 rounded-xl bg-slate-800 text-slate-300 border border-slate-700 hover:bg-slate-700 transition-all"
            title="ملء الشاشة"
          >
            {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>

          {/* Prev / Next buttons */}
          <div className="flex items-center gap-1 bg-slate-950 p-1 rounded-xl border border-slate-800">
            <button
              id="btn-slide-prev"
              onClick={handlePrev}
              className="p-2 rounded-lg text-slate-300 hover:bg-slate-800 transition-all"
              title="الشريحة السابقة"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
            <button
              id="btn-slide-next"
              onClick={handleNext}
              className="p-2 rounded-lg text-slate-300 hover:bg-slate-800 transition-all"
              title="الشريحة التالية"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>

      {/* Main Slide Card */}
      <div className="bg-slate-900/90 rounded-3xl border border-slate-800 p-6 md:p-10 shadow-2xl relative overflow-hidden min-h-[500px] flex flex-col justify-between">
        
        {/* Background Islamic Geometric Watermark */}
        <div className="absolute top-0 left-0 w-96 h-96 bg-emerald-500/5 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 right-0 w-96 h-96 bg-amber-500/5 rounded-full blur-3xl pointer-events-none" />

        {/* Slide Title Section */}
        <div className="relative z-10 space-y-2">
          <div className="flex items-center gap-2">
            <span className="text-xs font-mono font-bold text-emerald-400 bg-emerald-950/80 px-3 py-1 rounded-lg border border-emerald-800/60">
              شريحة {slide.id} من {PRESENTATION_SLIDES.length}
            </span>
            <span className="text-xs text-slate-400">الحرمين الشريفين | منظومة الذكاء والهندسة</span>
          </div>
          <h1 className="text-2xl md:text-4xl font-bold text-white font-tajawal tracking-tight">
            {slide.title}
          </h1>
          <p className="text-base md:text-lg text-emerald-300/90 font-medium">
            {slide.subtitle}
          </p>
        </div>

        {/* Slide Body / Content Layout */}
        <div className="relative z-10 my-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          
          {/* Key Points Bullet List (6 or 7 Cols) */}
          <div className="lg:col-span-7 space-y-4">
            {slide.keyPoints.map((point, pIdx) => (
              <div
                key={pIdx}
                className="flex items-start gap-4 p-4 rounded-2xl bg-slate-950/60 border border-slate-800/80 shadow-md hover:border-emerald-500/40 transition-all group"
              >
                <div className="w-8 h-8 rounded-xl bg-emerald-900/40 border border-emerald-600/50 flex items-center justify-center text-emerald-300 shrink-0 font-bold text-sm group-hover:bg-emerald-600 group-hover:text-white transition-all">
                  {pIdx + 1}
                </div>
                <p className="text-sm md:text-base text-slate-200 leading-relaxed font-cairo">
                  {point}
                </p>
              </div>
            ))}
          </div>

          {/* Interactive Slide Graphic Card (5 Cols) */}
          <div className="lg:col-span-5 bg-slate-950 p-6 rounded-2xl border border-slate-800 shadow-xl space-y-4">
            
            {/* Visual depends on slide graphicType */}
            {slide.graphicType === 'vision' && (
              <div className="text-center space-y-4 py-1">
                {/* Live Dynamic Audio Spectrum & Waveform Graphic */}
                <AudioMixerConsole
                  isPlaying={audioEngine.getIsPlaying()}
                  compact={true}
                  className="shadow-lg"
                />

                <h3 className="text-xl font-bold text-white font-tajawal">نظام نور السجدة الذكي</h3>
                <p className="text-xs text-slate-400 leading-relaxed">
                  تكامل 120,000 وحدة إضاءة LED و7,500 سماعة صوتية مع خوارزميات الذكاء الاصطناعي على الحافة (Edge AI).
                </p>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="p-2.5 rounded-xl bg-slate-900 border border-slate-800">
                    <span className="block text-slate-400">زمن الاستجابة</span>
                    <strong className="text-emerald-400 font-mono text-sm">&lt; 350ms</strong>
                  </div>
                  <div className="p-2.5 rounded-xl bg-slate-900 border border-slate-800">
                    <span className="block text-slate-400">الموثوقية</span>
                    <strong className="text-emerald-400 font-mono text-sm">99.9%</strong>
                  </div>
                </div>
              </div>
            )}

            {slide.graphicType === 'challenge' && (
              <div className="space-y-4">
                <h4 className="text-sm font-bold text-rose-300 flex items-center gap-2">
                  <Activity className="w-4 h-4 text-rose-400" />
                  تسلسل الالتباس في لحظة الانتقال
                </h4>
                <div className="space-y-2 text-xs">
                  <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-between">
                    <span>1. تلاوة الإمام لآية السجدة</span>
                    <span className="text-slate-400 font-mono">Audio In</span>
                  </div>
                  <div className="p-3 rounded-xl bg-amber-950/40 border border-amber-700/50 text-amber-200 flex items-center justify-between">
                    <span>2. فهم غير متسق (ركوع أم سجود؟)</span>
                    <span className="text-amber-400 font-bold">التباس</span>
                  </div>
                  <div className="p-3 rounded-xl bg-rose-950/40 border border-rose-700/50 text-rose-200 flex items-center justify-between">
                    <span>3. تشتت الصفوف وتأخر الاقتداء</span>
                    <span className="text-rose-400 font-bold">فقدان الخشوع</span>
                  </div>
                </div>
              </div>
            )}

            {slide.graphicType === 'solution' && (
              <div className="space-y-4">
                <h4 className="text-sm font-bold text-emerald-300 flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-emerald-400" />
                  مراحل المشهد الضوئي الوقور
                </h4>
                <div className="space-y-2 text-xs">
                  <div className="p-3 rounded-xl bg-slate-900 border border-slate-800">
                    <strong className="text-slate-300 block font-bold">قبل التفعيل:</strong>
                    <span className="text-slate-400">المشهد المعتاد الأبيض، دون أي تغيير في تجربة المصلين.</span>
                  </div>
                  <div className="p-3 rounded-xl bg-emerald-950/60 border border-emerald-600/50 text-emerald-200">
                    <strong className="text-emerald-300 block font-bold">لحظة السجدة:</strong>
                    <span className="text-emerald-300">لون زمردي هادئ ومتجانس يوضح أن الانتقال هو سجود.</span>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-900 border border-slate-800">
                    <strong className="text-slate-300 block font-bold">بعد السجدة:</strong>
                    <span className="text-slate-400">عودة تلقائية وآمنة للمشهد الأبيض الطبيعي خلال 35 ثانية.</span>
                  </div>
                </div>
              </div>
            )}

            {slide.graphicType === 'journey' && (
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 text-center">
                  <span className="w-6 h-6 rounded-full bg-slate-800 mx-auto flex items-center justify-center font-bold text-emerald-400 mb-1">1</span>
                  <strong className="text-slate-200 block">يستمع</strong>
                  <span className="text-slate-400 text-[11px]">يتابع التلاوة بخشوع</span>
                </div>
                <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 text-center">
                  <span className="w-6 h-6 rounded-full bg-slate-800 mx-auto flex items-center justify-center font-bold text-emerald-400 mb-1">2</span>
                  <strong className="text-slate-200 block">يلحظ التغير</strong>
                  <span className="text-slate-400 text-[11px]">يتبدل الضوء بهدوء</span>
                </div>
                <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 text-center">
                  <span className="w-6 h-6 rounded-full bg-slate-800 mx-auto flex items-center justify-center font-bold text-emerald-400 mb-1">3</span>
                  <strong className="text-slate-200 block">يفهم السجود</strong>
                  <span className="text-slate-400 text-[11px]">يتجنب الركوع الخاطئ</span>
                </div>
                <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 text-center">
                  <span className="w-6 h-6 rounded-full bg-slate-800 mx-auto flex items-center justify-center font-bold text-emerald-400 mb-1">4</span>
                  <strong className="text-slate-200 block">يقتدي</strong>
                  <span className="text-slate-400 text-[11px]">يخر ساجداً بانسيابية</span>
                </div>
              </div>
            )}

            {slide.graphicType === 'pipeline' && (
              <div className="space-y-2 text-xs">
                <div className="p-2.5 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-between">
                  <span className="text-slate-300">1. التقاط الصوت:</span>
                  <span className="text-cyan-400 font-mono">Balanced XLR</span>
                </div>
                <div className="p-2.5 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-between">
                  <span className="text-slate-300">2. المعالجة اللحظية:</span>
                  <span className="text-emerald-400 font-mono">Faster-Whisper</span>
                </div>
                <div className="p-2.5 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-between">
                  <span className="text-slate-300">3. الربط الشبكي:</span>
                  <span className="text-amber-400 font-mono">Modbus TCP VLAN</span>
                </div>
                <div className="p-2.5 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-between">
                  <span className="text-slate-300">4. التحكم المركزي:</span>
                  <span className="text-indigo-400 font-mono">Siemens S7-1500</span>
                </div>
                <div className="p-2.5 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-between">
                  <span className="text-slate-300">5. التنفيذ البصري:</span>
                  <span className="text-emerald-400 font-mono">DALI / DMX RGBW</span>
                </div>
              </div>
            )}

            {slide.graphicType === 'hardware' && (
              <div className="space-y-3 text-xs">
                <div className="p-3 rounded-xl bg-slate-900 border border-slate-800">
                  <div className="text-emerald-400 font-bold">كمبيوتر الحافة الصناعي (Fanless)</div>
                  <div className="text-slate-300 mt-1">Advantech ARK-3533 مع معالج Core i7-12700TE و32GB DDR5.</div>
                </div>
                <div className="p-3 rounded-xl bg-slate-900 border border-slate-800">
                  <div className="text-cyan-400 font-bold">وحدة التحكم المنطقي PLC</div>
                  <div className="text-slate-300 mt-1">Siemens Simatic S7-1500 المعيار الصناعي الأعلى موثوقية.</div>
                </div>
                <div className="p-3 rounded-xl bg-slate-900 border border-slate-800">
                  <div className="text-amber-400 font-bold">محول شبكي صناعي عسكري</div>
                  <div className="text-slate-300 mt-1">Cisco Catalyst IE3300 Rugged محمي ضد الصدمات والحرارة.</div>
                </div>
              </div>
            )}

            {slide.graphicType === 'timing' && (
              <div className="space-y-2 text-xs">
                <div className="p-2.5 rounded-xl bg-emerald-950/80 border border-emerald-600 text-emerald-200">
                  <strong>T = 0s:</strong> رصد الآية بالذكاء الاصطناعي في &lt;350ms.
                </div>
                <div className="p-2.5 rounded-xl bg-slate-900 border border-slate-800 text-slate-300">
                  <strong>T + 1s:</strong> كشافات DALI تخفض الإضاءة بنعومة وتفعل اللون الزمردي.
                </div>
                <div className="p-2.5 rounded-xl bg-slate-900 border border-slate-800 text-slate-300">
                  <strong>T + 35s:</strong> فترة احتجاز لضمان إتمام السجود ورفع الإمام.
                </div>
                <div className="p-2.5 rounded-xl bg-slate-900 border border-slate-800 text-slate-300">
                  <strong>T + 36s:</strong> عودة الإضاءة البيضاء للوضع الطبيعي تلقائياً.
                </div>
              </div>
            )}

            {slide.graphicType === 'safety' && (
              <div className="space-y-2 text-xs">
                <div className="p-2.5 rounded-xl bg-slate-900 border border-slate-800">
                  <strong className="text-emerald-400 block">العزل الشبكي (Air-Gap)</strong>
                  <span className="text-slate-400">شبكة معزولة تماماً بدون أي اتصال بالإنترنت العام.</span>
                </div>
                <div className="p-2.5 rounded-xl bg-slate-900 border border-slate-800">
                  <strong className="text-cyan-400 block">خوادم الاستعداد الساخن (Hot-Standby)</strong>
                  <span className="text-slate-400">تبديل فوري في جزء من الثانية عند أي خلل.</span>
                </div>
                <div className="p-2.5 rounded-xl bg-slate-900 border border-slate-800">
                  <strong className="text-rose-400 block">المفتاح اليدوي (Manual Killswitch)</strong>
                  <span className="text-slate-400">مفتاح فيزيائي بغرفة التحكم لإلغاء أي تفعيل فوري.</span>
                </div>
              </div>
            )}

            {slide.graphicType === 'roadmap' && (
              <div className="space-y-1.5 text-xs">
                <div className="p-2 rounded-lg bg-slate-900 border border-slate-800 flex items-center justify-between">
                  <span>بوابة 1: التحقق والاعتماد الشرعي</span>
                  <span className="text-emerald-400 font-bold">مكتمل</span>
                </div>
                <div className="p-2 rounded-lg bg-slate-900 border border-slate-800 flex items-center justify-between">
                  <span>بوابة 2: المختبر والبيئة الافتراضية</span>
                  <span className="text-cyan-400 font-bold">جاهز</span>
                </div>
                <div className="p-2 rounded-lg bg-slate-900 border border-slate-800 flex items-center justify-between">
                  <span>بوابة 3: التطبيق التجريبي المحدود</span>
                  <span className="text-amber-400 font-bold">قيد التنفيذ</span>
                </div>
                <div className="p-2 rounded-lg bg-slate-900 border border-slate-800 flex items-center justify-between">
                  <span>بوابة 4: التوسعة لكامل الحرم</span>
                  <span className="text-slate-400">مستقبلي</span>
                </div>
              </div>
            )}

          </div>

        </div>

        {/* Slide Footer with Thumbnails Strip */}
        <div className="relative z-10 pt-6 border-t border-slate-800/80 flex items-center justify-between gap-2 overflow-x-auto">
          <div className="flex items-center gap-2">
            {PRESENTATION_SLIDES.map((s, idx) => (
              <button
                key={s.id}
                id={`slide-thumb-${s.id}`}
                onClick={() => setCurrentSlideIndex(idx)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all shrink-0 ${
                  currentSlideIndex === idx
                    ? 'bg-emerald-600 text-white shadow-md shadow-emerald-800/50 ring-1 ring-emerald-400'
                    : 'bg-slate-950 hover:bg-slate-800 text-slate-400 border border-slate-800'
                }`}
              >
                {idx + 1}. {s.title.split(':')[0]}
              </button>
            ))}
          </div>
        </div>

      </div>

    </div>
  );
};
