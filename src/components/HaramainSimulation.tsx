import React, { useState, useEffect, useRef } from 'react';
import { 
  Play, 
  Square, 
  Volume2, 
  CheckCircle2, 
  AlertTriangle, 
  Cpu, 
  Radio, 
  SlidersHorizontal, 
  Maximize2,
  Users,
  Compass,
  Zap,
  Info,
  Clock,
  ArrowDown
} from 'lucide-react';
import { ChromaPulseCircle } from './ChromaPulseCircle';
import { AudioMixerConsole } from './AudioMixerConsole';
import { SUJUD_VERSES, IMAMS_LIST } from '../data/sujudVerses';
import { SujudVerse, ImamReciter, LightColorTheme } from '../types';
import { audioEngine } from '../services/audioSynthesizer';

interface HaramainSimulationProps {
  onLogEvent?: (type: string, message: string) => void;
}

export const HaramainSimulation: React.FC<HaramainSimulationProps> = ({ onLogEvent }) => {
  // Selected configuration
  const [selectedVerse, setSelectedVerse] = useState<SujudVerse>(SUJUD_VERSES[0]); // Al-Alaq #19
  const [selectedImam, setSelectedImam] = useState<ImamReciter>(IMAMS_LIST[0]); // Sudais
  const [colorTheme, setColorTheme] = useState<LightColorTheme>('emerald');
  const [simulationMode, setSimulationMode] = useState<'with_system' | 'without_system'>('with_system');
  const [holdDuration, setHoldDuration] = useState<number>(35); // 35s standard hold

  // Playback & AI state
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [currentTime, setCurrentTime] = useState<number>(0);
  const [isSajdahActive, setIsSajdahActive] = useState<boolean>(false);
  const [aiConfidence, setAiConfidence] = useState<number>(0);
  const [aiRecognizedText, setAiRecognizedText] = useState<string>('');
  const [activeStage, setActiveStage] = useState<'IDLE' | 'LISTENING' | 'DETECTED' | 'LIGHTS_ACTIVE' | 'HOLD_SUJUD' | 'FADING_TO_WHITE' | 'RETURNING'>('IDLE');
  const [manualTrigger, setManualTrigger] = useState<boolean>(false);
  const [elapsedSinceSajdah, setElapsedSinceSajdah] = useState<number>(0);
  const [fadeRatio, setFadeRatio] = useState<number>(1.0); // 1.0 = full emerald, 0.0 = white

  // Canvas visualizer refs
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const waveformCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const animationFrameId = useRef<number | null>(null);
  const sajdahStartTimeRef = useRef<number | null>(null);

  // Theme color maps
  const themeColors = {
    emerald: {
      name: 'أخضر زمردي هادئ (الموصى به)',
      hex: '#10b981',
      rgbaGlow: 'rgba(16, 185, 129, 0.45)',
      lightBg: 'bg-emerald-950/80',
      border: 'border-emerald-500',
      badge: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
      description: 'لون يجمع بين السكينة والوقار والرمزية الإسلامية الرفيعة.'
    },
    cyan: {
      name: 'أزرق فيروزي وقور',
      hex: '#06b6d4',
      rgbaGlow: 'rgba(6, 182, 212, 0.45)',
      lightBg: 'bg-cyan-950/80',
      border: 'border-cyan-500',
      badge: 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40',
      description: 'درجة باردة مهدئة للأعصاب وتعزز التركيز والخشوع.'
    },
    amber: {
      name: 'عنبري هادئ (نور دافئ)',
      hex: '#f59e0b',
      rgbaGlow: 'rgba(245, 158, 11, 0.45)',
      lightBg: 'bg-amber-950/80',
      border: 'border-amber-500',
      badge: 'bg-amber-500/20 text-amber-300 border-amber-500/40',
      description: 'توهج عنبري كلاسيكي يحاكي إضاءة المصابيح العتيقة.'
    },
    ruby: {
      name: 'تنبيهي وقور (مرجاني هادئ)',
      hex: '#f43f5e',
      rgbaGlow: 'rgba(244, 63, 94, 0.45)',
      lightBg: 'bg-rose-950/80',
      border: 'border-rose-500',
      badge: 'bg-rose-500/20 text-rose-300 border-rose-500/40',
      description: 'مؤشر واضح جداً ومناسب للمساحات المفتوحة مع الحفاظ على الرقة.'
    },
    white: {
      name: 'الإضاءة البيضاء المعتادة',
      hex: '#f8fafc',
      rgbaGlow: 'rgba(255, 255, 255, 0.25)',
      lightBg: 'bg-slate-900',
      border: 'border-slate-600',
      badge: 'bg-slate-700 text-slate-200 border-slate-600',
      description: 'المشهد الضوئي الطبيعي اليومي في الحرم المكي.'
    }
  };

  const currentColor = (isSajdahActive || manualTrigger) ? themeColors[colorTheme] : themeColors.white;

  // Realtime Sajdah Hold and Fade Ticker (T = 35s rule)
  useEffect(() => {
    let timer: number | null = null;
    if (isSajdahActive) {
      if (!sajdahStartTimeRef.current) {
        sajdahStartTimeRef.current = Date.now();
      }

      timer = window.setInterval(() => {
        if (!sajdahStartTimeRef.current) return;
        const elapsedSec = (Date.now() - sajdahStartTimeRef.current) / 1000;
        setElapsedSinceSajdah(elapsedSec);

        if (elapsedSec < 35.0) {
          // Stable emerald hold
          setFadeRatio(1.0);
          setActiveStage('HOLD_SUJUD');
        } else if (elapsedSec >= 35.0 && elapsedSec < 40.0) {
          // Fading gradually back to white (35s -> 40s)
          const ratio = Math.max(0, 1.0 - (elapsedSec - 35.0) / 5.0);
          setFadeRatio(ratio);
          setActiveStage('FADING_TO_WHITE');
        } else if (elapsedSec >= 40.0) {
          // Fully returned to white
          setFadeRatio(0.0);
          setIsSajdahActive(false);
          setActiveStage('RETURNING');
          sajdahStartTimeRef.current = null;
          if (onLogEvent) {
            onLogEvent('DALI_SCENE', 'اكتمل تلاشي المشهد الزمردي وعادت إضاءة الحرم كلياً للوضع المعماري السابق (T > 35s)');
          }
          setTimeout(() => {
            setActiveStage('IDLE');
          }, 1500);
        }
      }, 100);
    } else {
      sajdahStartTimeRef.current = null;
      setElapsedSinceSajdah(0);
      setFadeRatio(0.0);
    }

    return () => {
      if (timer) clearInterval(timer);
    };
  }, [isSajdahActive, onLogEvent]);

  // Handle Play Recitation
  const handleStartRecitation = () => {
    if (isPlaying) {
      audioEngine.stop();
      setIsPlaying(false);
      setIsSajdahActive(false);
      setActiveStage('IDLE');
      setCurrentTime(0);
      setAiConfidence(0);
      setAiRecognizedText('');
      sajdahStartTimeRef.current = null;
      setElapsedSinceSajdah(0);
      return;
    }

    setIsPlaying(true);
    setActiveStage('LISTENING');
    setAiConfidence(15);
    setAiRecognizedText('جاري التقاط الصوت من مكسر الحرم المركزي عبر Balanced XLR...');
    sajdahStartTimeRef.current = null;
    setElapsedSinceSajdah(0);
    setFadeRatio(0);

    if (onLogEvent) {
      onLogEvent('INFO', `بدء تلاوة ${selectedVerse.surahNameAr} بصوت ${selectedImam.nameAr} من الحرم المكي`);
    }

    audioEngine.playRealRecitation(
      selectedVerse,
      selectedImam,
      (time, isSajdah) => {
        setCurrentTime(time);

        // Progress text recognition with real time tracking
        const estDuration = selectedVerse.audioDurationSeconds || 10;
        const progressRatio = Math.min(1.0, time / estDuration);
        const words = selectedVerse.fullAyahText.split(' ');
        const currentWordCount = Math.min(words.length, Math.floor(progressRatio * words.length) + 1);
        const recognizedPartial = words.slice(0, currentWordCount).join(' ');
        setAiRecognizedText(recognizedPartial);

        if (isSajdah && !isSajdahActive) {
          setIsSajdahActive(true);
          sajdahStartTimeRef.current = Date.now();
          setAiConfidence(99.8);
          setActiveStage('DETECTED');
          setFadeRatio(1.0);

          if (onLogEvent) {
            onLogEvent('AI_TRIGGER', `تم رصد آية السجدة: "${selectedVerse.sajdahPhrase}" (سورة ${selectedVerse.surahNameAr}) بنسبة تطابق 99.8%`);
            onLogEvent('PLC_COMMAND', 'إرسال أمر Modbus TCP إلى Siemens S7-1500 PLC (Register 40001 = 0x01)');
            onLogEvent('DALI_SCENE', `تفعيل المشهد الضوئي: ${themeColors[colorTheme].name} عبر كشافات DMX`);
          }

          setTimeout(() => {
            setActiveStage('LIGHTS_ACTIVE');
          }, 800);

          setTimeout(() => {
            setActiveStage('HOLD_SUJUD');
          }, 2000);
        } else if (!isSajdah && !isSajdahActive) {
          setAiConfidence(Math.min(85, Math.floor(progressRatio * 80) + 15));
        }
      },
      () => {
        // Audio stream ended; keep the lighting sequence governed by the 35s timer
        if (!isSajdahActive) {
          setIsPlaying(false);
          setActiveStage('IDLE');
        }
      }
    );
  };

  // Toggle manual trigger
  const handleToggleManual = () => {
    const nextState = !manualTrigger;
    setManualTrigger(nextState);
    if (nextState) {
      setIsSajdahActive(true);
      sajdahStartTimeRef.current = Date.now();
      setFadeRatio(1.0);
      setActiveStage('LIGHTS_ACTIVE');
      if (onLogEvent) {
        onLogEvent('PLC_COMMAND', 'تفعيل يدوي مباشر لمنظومة إضاءة السجدة من غرفة التحكم');
      }
    } else {
      setIsSajdahActive(false);
      sajdahStartTimeRef.current = null;
      setFadeRatio(0);
      setActiveStage('IDLE');
    }
  };

  // Draw Audio Waveform
  useEffect(() => {
    const waveformCanvas = waveformCanvasRef.current;
    if (!waveformCanvas) return;
    const ctx = waveformCanvas.getContext('2d');
    if (!ctx) return;

    let animId: number;
    const drawWaveform = () => {
      const width = waveformCanvas.width;
      const height = waveformCanvas.height;
      ctx.clearRect(0, 0, width, height);

      const analyser = audioEngine.getAnalyser();
      if (analyser && isPlaying) {
        const bufferLength = analyser.frequencyBinCount || 32;
        const dataArray = new Uint8Array(bufferLength);
        analyser.getByteFrequencyData(dataArray);

        const barWidth = (width / bufferLength) * 1.5;
        let x = 0;

        for (let i = 0; i < bufferLength; i++) {
          const barHeight = (dataArray[i] / 255) * height * 0.9;
          const gradient = ctx.createLinearGradient(0, height, 0, 0);
          
          if (isSajdahActive) {
            gradient.addColorStop(0, '#059669');
            gradient.addColorStop(1, '#34d399');
          } else {
            gradient.addColorStop(0, '#0284c7');
            gradient.addColorStop(1, '#38bdf8');
          }

          ctx.fillStyle = gradient;
          ctx.fillRect(x, height - barHeight, barWidth - 1, barHeight);
          x += barWidth;
        }
      } else {
        // Idle gentle wave
        ctx.strokeStyle = 'rgba(100, 116, 139, 0.3)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(0, height / 2);
        for (let x = 0; x < width; x++) {
          const y = height / 2 + Math.sin(x * 0.05 + performance.now() * 0.002) * 4;
          ctx.lineTo(x, y);
        }
        ctx.stroke();
      }

      animId = requestAnimationFrame(drawWaveform);
    };

    drawWaveform();
    return () => cancelAnimationFrame(animId);
  }, [isPlaying, isSajdahActive, currentColor]);

  // Draw Grand Mosque Interactive 2D/Isometric Canvas Scene with dynamic fading
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const renderScene = () => {
      const w = canvas.width;
      const h = canvas.height;
      const cx = w / 2;
      const cy = h / 2 + 10;

      // 1. Background sky & courtyard ground
      ctx.fillStyle = '#020617';
      ctx.fillRect(0, 0, w, h);

      // Night sky stars / ambient atmospheric haze
      const lightActive = isSajdahActive || manualTrigger;
      const currentFade = lightActive ? (manualTrigger ? 1.0 : fadeRatio) : 0.0;
      const activeHex = themeColors[colorTheme].hex;

      // Courtyard ambient wash
      const ambientGlow = ctx.createRadialGradient(cx, cy, 30, cx, cy, 380);
      if (currentFade > 0.02) {
        ambientGlow.addColorStop(0, `rgba(16, 185, 129, ${0.45 * currentFade})`);
        ambientGlow.addColorStop(0.5, `rgba(16, 185, 129, ${0.15 * currentFade})`);
        ambientGlow.addColorStop(1, 'rgba(2, 6, 23, 0.95)');
      } else {
        ambientGlow.addColorStop(0, 'rgba(254, 240, 138, 0.2)');
        ambientGlow.addColorStop(0.5, 'rgba(255, 255, 255, 0.05)');
        ambientGlow.addColorStop(1, 'rgba(2, 6, 23, 0.95)');
      }
      ctx.fillStyle = ambientGlow;
      ctx.fillRect(0, 0, w, h);

      // 2. Colonnades & Arches (الأروقة المعمارية والتوسعات)
      const outerRadiusX = 330;
      const outerRadiusY = 190;
      
      // Outer expansion ring
      ctx.save();
      ctx.beginPath();
      ctx.ellipse(cx, cy, outerRadiusX, outerRadiusY, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#0f172a';
      ctx.fill();
      ctx.lineWidth = 4;
      ctx.strokeStyle = currentFade > 0.1 ? activeHex : '#334155';
      ctx.stroke();
      ctx.restore();

      // Middle Portico Ring
      ctx.save();
      ctx.beginPath();
      ctx.ellipse(cx, cy, 260, 150, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#1e293b';
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = currentFade > 0.1 ? `${activeHex}99` : '#475569';
      ctx.stroke();
      ctx.restore();

      // Mataf (صحن المطاف الأبيض النقي)
      ctx.save();
      ctx.beginPath();
      ctx.ellipse(cx, cy, 180, 105, 0, 0, Math.PI * 2);
      const matafGrad = ctx.createRadialGradient(cx, cy, 20, cx, cy, 180);
      if (currentFade > 0.15) {
        matafGrad.addColorStop(0, '#042f2e');
        matafGrad.addColorStop(0.7, '#064e3b');
        matafGrad.addColorStop(1, '#022c22');
      } else {
        matafGrad.addColorStop(0, '#f8fafc');
        matafGrad.addColorStop(0.7, '#e2e8f0');
        matafGrad.addColorStop(1, '#cbd5e1');
      }
      ctx.fillStyle = matafGrad;
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = currentFade > 0.1 ? activeHex : '#94a3b8';
      ctx.stroke();
      ctx.restore();

      // 3. Concentric Rows of Worshippers (صفوف المصلين المحيطة بالكعبة)
      const rings = [70, 95, 120, 145, 170, 210, 240];

      rings.forEach((rx, ringIdx) => {
        const ry = rx * 0.58;
        const count = Math.floor(rx * 0.35);

        for (let i = 0; i < count; i++) {
          const angle = (i / count) * Math.PI * 2;
          const px = cx + Math.cos(angle) * rx;
          const py = cy + Math.sin(angle) * ry;

          // Determine worshipper posture
          let posture: 'STAND' | 'SUJUD' | 'RUKU' = 'STAND';
          
          if (currentFade > 0.2) {
            if (simulationMode === 'with_system') {
              posture = 'SUJUD'; // 100% unified Sujud
            } else {
              // Without system: inner rings prostrate, outer rings bow in ruku' mistakenly!
              if (ringIdx < 3) {
                posture = 'SUJUD';
              } else {
                posture = (i % 2 === 0) ? 'RUKU' : 'STAND';
              }
            }
          }

          ctx.save();
          if (posture === 'STAND') {
            ctx.fillStyle = '#ffffff';
            ctx.beginPath();
            ctx.arc(px, py, 2.5, 0, Math.PI * 2);
            ctx.fill();
          } else if (posture === 'SUJUD') {
            ctx.fillStyle = '#f8fafc';
            ctx.beginPath();
            ctx.ellipse(px, py + 2, 4, 2, angle, 0, Math.PI * 2);
            ctx.fill();
          } else if (posture === 'RUKU') {
            ctx.fillStyle = '#f43f5e';
            ctx.beginPath();
            ctx.ellipse(px, py + 1, 3.5, 2.5, angle + Math.PI / 2, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();
        }
      });

      // 4. Floating Light Wave Rings (when lights are active)
      if (currentFade > 0.05) {
        for (let wRing = 1; wRing <= 3; wRing++) {
          const ringRad = ((performance.now() * 0.06 + wRing * 60) % 220) + 40;
          ctx.save();
          ctx.beginPath();
          ctx.ellipse(cx, cy, ringRad, ringRad * 0.58, 0, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(16, 185, 129, ${Math.max(0, (0.5 - ringRad / 250) * currentFade)})`;
          ctx.lineWidth = 2.5;
          ctx.stroke();
          ctx.restore();
        }
      }

      // 5. Holy Kaaba (الكعبة المشرفة)
      ctx.save();
      const kw = 48;
      const kh = 54;
      
      // Shadow
      ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
      ctx.beginPath();
      ctx.ellipse(cx, cy + kh / 2 - 2, kw * 0.7, 10, 0, 0, Math.PI * 2);
      ctx.fill();

      // Body (Kiswah)
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(cx - kw / 2, cy - kh / 2, kw, kh);
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 1;
      ctx.strokeRect(cx - kw / 2, cy - kh / 2, kw, kh);

      // Golden Belt (حزام الكعبة المشرفة المذهب)
      ctx.fillStyle = '#fbbf24';
      ctx.fillRect(cx - kw / 2, cy - kh / 2 + 8, kw, 4.5);

      // Golden Door (باب الكعبة المشرفة)
      ctx.fillStyle = '#d97706';
      ctx.fillRect(cx - 8, cy - kh / 2 + 14, 12, 22);
      ctx.strokeStyle = '#fef08a';
      ctx.lineWidth = 1;
      ctx.strokeRect(cx - 8, cy - kh / 2 + 14, 12, 22);

      // Hajar Al-Aswad
      ctx.fillStyle = '#a1a1aa';
      ctx.beginPath();
      ctx.arc(cx + kw / 2, cy + kh / 2 - 2, 2.5, 0, Math.PI * 2);
      ctx.fill();

      // Shadhrawan
      ctx.strokeStyle = '#f8fafc';
      ctx.lineWidth = 2;
      ctx.strokeRect(cx - kw / 2 - 2, cy - kh / 2 - 2, kw + 4, kh + 4);

      ctx.restore();

      // 6. Four Corner Minarets
      const minarets = [
        { x: cx - outerRadiusX + 20, y: cy - outerRadiusY + 20, name: 'مئذنة باب الملك عبد العزيز' },
        { x: cx + outerRadiusX - 20, y: cy - outerRadiusY + 20, name: 'مئذنة باب الملك فهد' },
        { x: cx - outerRadiusX + 20, y: cy + outerRadiusY - 20, name: 'مئذنة باب الفتح' },
        { x: cx + outerRadiusX - 20, y: cy + outerRadiusY - 20, name: 'مئذنة باب العمرة' }
      ];

      minarets.forEach(m => {
        ctx.save();
        ctx.fillStyle = '#334155';
        ctx.fillRect(m.x - 8, m.y - 45, 16, 45);
        ctx.fillStyle = '#475569';
        ctx.fillRect(m.x - 11, m.y - 30, 22, 5);
        ctx.fillRect(m.x - 11, m.y - 10, 22, 5);
        ctx.fillStyle = '#fbbf24';
        ctx.beginPath();
        ctx.moveTo(m.x, m.y - 58);
        ctx.lineTo(m.x - 6, m.y - 45);
        ctx.lineTo(m.x + 6, m.y - 45);
        ctx.closePath();
        ctx.fill();

        if (currentFade > 0.1) {
          const beaconGlow = ctx.createRadialGradient(m.x, m.y - 58, 2, m.x, m.y - 58, 25);
          beaconGlow.addColorStop(0, activeHex);
          beaconGlow.addColorStop(1, 'transparent');
          ctx.fillStyle = beaconGlow;
          ctx.beginPath();
          ctx.arc(m.x, m.y - 58, 25, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      });

      // 7. Fading Status text overlay on canvas
      if (activeStage === 'FADING_TO_WHITE') {
        ctx.font = 'bold 12px Tajawal, sans-serif';
        ctx.fillStyle = '#38bdf8';
        ctx.textAlign = 'center';
        ctx.fillText(`(T > 35s): تلاشي تدريجي للإضاءة الزمردية واستعادة اللون الأبيض: ${Math.round(fadeRatio * 100)}%`, cx, cy + 130);
        ctx.textAlign = 'start';
      }

      animationFrameId.current = requestAnimationFrame(renderScene);
    };

    renderScene();

    return () => {
      if (animationFrameId.current) {
        cancelAnimationFrame(animationFrameId.current);
      }
    };
  }, [isSajdahActive, manualTrigger, colorTheme, simulationMode, currentColor, fadeRatio, activeStage]);

  return (
    <div className="space-y-6">
      
      {/* Top Banner with Quick Mode Switch */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-850 to-slate-900 p-4 md:p-6 rounded-2xl border border-slate-800 shadow-xl flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2 mb-1">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
              <Radio className="w-3.5 h-3.5 animate-pulse text-emerald-400" />
              محاكاة حية تفاعلية مباشرة
            </span>
            <span className="text-xs text-cyan-300 font-bold bg-cyan-950/80 px-2.5 py-0.5 rounded-full border border-cyan-800 flex items-center gap-1">
              <Clock className="w-3 h-3 text-cyan-400" />
              تلاشي وعودة للون الأبيض بعد الثانية 35
            </span>
          </div>
          <h2 className="text-xl md:text-2xl font-bold text-white font-tajawal">
            محاكاة اقتران تلاوة الإمام بإضاءة الحرم المكي الشريف
          </h2>
          <p className="text-sm text-slate-300 max-w-3xl mt-1">
            عند تلاوة الإمام لآية فيها سجدة تلاوة، يلتقط الذكاء الاصطناعي موضع السجدة ويُفعّل المشهد الضوئي الزمردي فوراً، ويستقر طيلة فترة السجود، ثم يبدأ في التلاشي التدريجي بعد الثانية 35 ليعود إلى اللون المعماري الأبيض السابق للحرم.
          </p>
        </div>

        {/* Comparison Mode Toggle (With vs Without System) */}
        <div className="flex items-center gap-2 bg-slate-950 p-1.5 rounded-xl border border-slate-800 self-stretch sm:self-auto">
          <button
            id="mode-with-system"
            onClick={() => setSimulationMode('with_system')}
            className={`flex-1 sm:flex-none flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold transition-all ${
              simulationMode === 'with_system'
                ? 'bg-emerald-600 text-white shadow-md shadow-emerald-700/40'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <CheckCircle2 className="w-4 h-4 text-white" />
            <span>مع نظام نور السجدة (انتظام 100%)</span>
          </button>
          
          <button
            id="mode-without-system"
            onClick={() => setSimulationMode('without_system')}
            className={`flex-1 sm:flex-none flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold transition-all ${
              simulationMode === 'without_system'
                ? 'bg-rose-900/80 text-rose-200 border border-rose-600/50 shadow-md'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <AlertTriangle className="w-4 h-4 text-rose-400" />
            <span>بدون النظام (محاكاة الالتباس والركوع)</span>
          </button>
        </div>
      </div>

      {/* Main Interactive Stage Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left / Center: Interactive Canvas Visualizer (8 Cols) */}
        <div className="lg:col-span-8 space-y-4">
          
          {/* Mosque Canvas Viewport Card */}
          <div className="relative rounded-2xl overflow-hidden border border-slate-800 bg-slate-950 shadow-2xl">
            
            {/* Live State Indicator HUD */}
            <div className="absolute top-4 right-4 left-4 z-20 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
              
              {/* Active Lighting Status Badge */}
              <div className={`px-3.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-2 backdrop-blur-md border ${
                (isSajdahActive || manualTrigger)
                  ? activeStage === 'FADING_TO_WHITE'
                    ? 'bg-cyan-950/90 text-cyan-300 border-cyan-500/50 animate-pulse'
                    : `${currentColor.badge} shadow-lg shadow-${colorTheme}-900/50 animate-pulse`
                  : 'bg-slate-900/80 text-slate-300 border-slate-700'
              }`}>
                <ChromaPulseCircle size="sm" />
                <span>
                  {(isSajdahActive || manualTrigger) 
                    ? activeStage === 'FADING_TO_WHITE'
                      ? `جاري التلاشي التدريجي والعودة للون السابق (${Math.round(fadeRatio * 100)}%)`
                      : `إضاءة سجود التلاوة مُفعلة (${currentColor.name})`
                    : 'الإضاءة الطبيعية المعتادة (أبيض 4000K)'}
                </span>
              </div>

              {/* Status Phase Pill */}
              <div className="px-3 py-1 rounded-xl text-xs font-mono font-bold bg-slate-900/90 text-slate-200 border border-slate-700 flex items-center gap-2">
                <span className={`w-2.5 h-2.5 rounded-full ${
                  activeStage === 'FADING_TO_WHITE'
                    ? 'bg-cyan-400 animate-pulse'
                    : activeStage === 'LIGHTS_ACTIVE' || activeStage === 'HOLD_SUJUD' 
                    ? 'bg-emerald-400 animate-ping' 
                    : activeStage === 'LISTENING' 
                    ? 'bg-amber-400 animate-pulse'
                    : 'bg-slate-500'
                }`} />
                <span>مرحلة النظام: {
                  activeStage === 'IDLE' ? 'جاهز (STANDBY)' :
                  activeStage === 'LISTENING' ? 'استماع وتحليل التلاوة' :
                  activeStage === 'DETECTED' ? 'تم رصد آية السجدة (T=0)' :
                  activeStage === 'LIGHTS_ACTIVE' ? 'تحول المشهد الضوئي للزمردي' :
                  activeStage === 'HOLD_SUJUD' ? `فترة السجود المستقر (${Math.floor(elapsedSinceSajdah)}s / 35s)` :
                  activeStage === 'FADING_TO_WHITE' ? `بدء التلاشي بعد 35s (${Math.floor(elapsedSinceSajdah)}s)` :
                  'تمت العودة للوضع الأبيض الطبيعي'
                }</span>
              </div>

            </div>

            {/* Simulation Canvas */}
            <div className="relative w-full aspect-[16/10] sm:aspect-[16/9] flex items-center justify-center">
              <canvas
                ref={canvasRef}
                width={800}
                height={500}
                className="w-full h-full object-contain block"
              />
            </div>

            {/* Bottom Real-time Telemetry Bar */}
            <div className="p-4 bg-slate-900/90 border-t border-slate-800 space-y-3">
              
              {/* Quranic Verse Live Text with Highlight */}
              <div className="space-y-1 text-center">
                <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
                  <span>سورة {selectedVerse.surahNameAr} (آية {selectedVerse.ayahNumber})</span>
                  <span className="text-emerald-400 font-bold">
                    موضع السجدة: {selectedVerse.sajdahPhrase}
                  </span>
                </div>

                <div className="p-3 bg-slate-950 rounded-xl border border-slate-800/80">
                  <p className="text-xl md:text-2xl font-quran text-slate-100 leading-relaxed">
                    {selectedVerse.fullAyahText.split(' ').map((word, wIdx) => {
                      const isSajdahWord = selectedVerse.sajdahPhrase.includes(word.replace(/[۩۞]/g, ''));
                      const isHighlighted = isSajdahActive && isSajdahWord;
                      return (
                        <span
                          key={wIdx}
                          className={`inline-block mx-1 transition-all duration-300 ${
                            isHighlighted
                              ? 'text-emerald-300 font-bold scale-110 drop-shadow-[0_0_12px_rgba(16,185,129,0.9)] bg-emerald-950/60 px-2 py-0.5 rounded-lg border border-emerald-500/50'
                              : isSajdahWord
                              ? 'text-amber-300 font-bold'
                              : 'text-slate-200'
                          }`}
                        >
                          {word}
                        </span>
                      );
                    })}
                  </p>
                </div>

                {/* AI Whisper Realtime Subtitle Stream */}
                <div className="flex items-center justify-between text-xs text-slate-400 pt-2 border-t border-slate-800/80">
                  <div className="flex items-center gap-1.5">
                    <Cpu className="w-3.5 h-3.5 text-cyan-400 animate-spin" />
                    <span>تحليل Faster-Whisper اللحظي:</span>
                    <span className="text-cyan-300 font-mono bg-cyan-950/40 px-2 py-0.5 rounded border border-cyan-800/40">
                      "{aiRecognizedText || 'بانتظار بدء التلاوة...'}"
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <span>نسبة التطابق:</span>
                    <span className={`font-mono font-bold ${aiConfidence > 90 ? 'text-emerald-400' : 'text-amber-400'}`}>
                      {aiConfidence.toFixed(1)}%
                    </span>
                  </div>
                </div>
              </div>

              {/* Realtime Playback Controls & Quick Mixer Preview */}
              <div className="flex flex-col sm:flex-row items-center gap-4">
                
                {/* Play / Stop Button */}
                <button
                  id="btn-play-recitation"
                  onClick={handleStartRecitation}
                  className={`w-full sm:w-auto px-6 py-3.5 rounded-xl font-bold flex items-center justify-center gap-2 transition-all shadow-lg text-sm ${
                    isPlaying
                      ? 'bg-rose-600 hover:bg-rose-700 text-white shadow-rose-900/40'
                      : 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-emerald-900/50'
                  }`}
                >
                  {isPlaying ? (
                    <>
                      <Square className="w-5 h-5 fill-current" />
                      <span>إيقاف المحاكاة والتلاوة</span>
                    </>
                  ) : (
                    <>
                      <Play className="w-5 h-5 fill-current" />
                      <span>بدء محاكاة التلاوة الحية</span>
                    </>
                  )}
                </button>

                {/* Manual Force Trigger Switch */}
                <button
                  id="btn-manual-override"
                  onClick={handleToggleManual}
                  className={`w-full sm:w-auto px-4 py-3.5 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 border transition-all ${
                    manualTrigger
                      ? 'bg-amber-600 text-white border-amber-400 shadow-lg shadow-amber-900/50'
                      : 'bg-slate-800 hover:bg-slate-700 text-slate-300 border-slate-700'
                  }`}
                >
                  <Zap className="w-4 h-4 text-amber-300" />
                  <span>{manualTrigger ? 'إلغاء التفعيل اليدوي' : 'تفعيل يدوي فوري (Manual Override)'}</span>
                </button>
              </div>

            </div>

          </div>

          {/* Full Interactive Live Audio Mixer & Parametric FFT Spectrum Console */}
          <AudioMixerConsole
            isPlaying={isPlaying}
            isSajdahActive={isSajdahActive || manualTrigger}
            imamName={selectedImam.nameAr}
            surahInfo={`سورة ${selectedVerse.surahNameAr} • آية ${selectedVerse.ayahNumber}`}
          />

          {/* Timing & Sequence Diagram Card */}
          <div className="bg-slate-900 p-5 rounded-2xl border border-slate-800 shadow-xl space-y-3">
            <h3 className="text-sm font-bold text-white font-tajawal flex items-center gap-2">
              <Compass className="w-4 h-4 text-emerald-400" />
              المخطط الزمني الدقيق للاستجابة الضوئية والتلاشي (Timing Response & Fading Cycle)
            </h3>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              <div className={`p-3 rounded-xl border ${
                activeStage === 'DETECTED' 
                  ? 'bg-emerald-950/80 border-emerald-500 text-emerald-200' 
                  : 'bg-slate-950 border-slate-800 text-slate-400'
              }`}>
                <div className="font-bold text-slate-200">T = 0s</div>
                <div className="text-emerald-400 font-semibold mt-0.5">رصد الآية بالذكاء الاصطناعي</div>
                <p className="text-[11px] text-slate-400 mt-1">تأكيد التطابق وإرسال إشارة Modbus إلى PLC.</p>
              </div>

              <div className={`p-3 rounded-xl border ${
                activeStage === 'LIGHTS_ACTIVE' 
                  ? 'bg-emerald-950/80 border-emerald-500 text-emerald-200' 
                  : 'bg-slate-950 border-slate-800 text-slate-400'
              }`}>
                <div className="font-bold text-slate-200">T + 1s</div>
                <div className="text-emerald-400 font-semibold mt-0.5">انبثاق اللون الزمردي</div>
                <p className="text-[11px] text-slate-400 mt-1">تحول المشهد الضوئي بسلاسة قبل تكبيرة الإمام.</p>
              </div>

              <div className={`p-3 rounded-xl border ${
                activeStage === 'HOLD_SUJUD' 
                  ? 'bg-emerald-950/80 border-emerald-500 text-emerald-200' 
                  : 'bg-slate-950 border-slate-800 text-slate-400'
              }`}>
                <div className="font-bold text-slate-200">T + 1s إلى T + 35s</div>
                <div className="text-emerald-400 font-semibold mt-0.5">فترة السجود والخشوع</div>
                <p className="text-[11px] text-slate-400 mt-1">احتجاز المشهد الضوئي ثابتاً حتى تمام الثانية 35.</p>
              </div>

              <div className={`p-3 rounded-xl border ${
                activeStage === 'FADING_TO_WHITE' || activeStage === 'RETURNING'
                  ? 'bg-cyan-950/80 border-cyan-500 text-cyan-200' 
                  : 'bg-slate-950 border-slate-800 text-slate-400'
              }`}>
                <div className="font-bold text-slate-200">بعد T = 35s (T+35 إلى T+40s)</div>
                <div className="text-cyan-400 font-semibold mt-0.5">التلاشي والعودة للون السابق</div>
                <p className="text-[11px] text-slate-400 mt-1">تلاشي تدريجي للون الأخضر والعودة للوضع المعماري الأبيض.</p>
              </div>
            </div>
          </div>

        </div>

        {/* Right: Controls & Presets Panel (4 Cols) */}
        <div className="lg:col-span-4 space-y-6">
          
          {/* Choose Verse Card */}
          <div className="bg-slate-900 p-5 rounded-2xl border border-slate-800 shadow-xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-white font-tajawal flex items-center gap-2">
                <SlidersHorizontal className="w-4 h-4 text-emerald-400" />
                اختيار آية السجود للمحاكاة
              </h3>
              <span className="text-xs text-slate-400">15 آية قرآنية</span>
            </div>

            <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
              {SUJUD_VERSES.map((verse) => (
                <button
                  key={verse.id}
                  id={`verse-select-${verse.id}`}
                  onClick={() => {
                    if (isPlaying) audioEngine.stop();
                    setSelectedVerse(verse);
                    setIsPlaying(false);
                    setIsSajdahActive(false);
                    setFadeRatio(0);
                  }}
                  className={`w-full text-right p-3 rounded-xl border text-xs transition-all ${
                    selectedVerse.id === verse.id
                      ? 'bg-emerald-950/70 border-emerald-500 text-emerald-100 shadow-md'
                      : 'bg-slate-950 hover:bg-slate-800 border-slate-800 text-slate-300'
                  }`}
                >
                  <div className="flex items-center justify-between font-bold">
                    <span>سورة {verse.surahNameAr}</span>
                    <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-slate-800 text-slate-400">
                      آية {verse.ayahNumber}
                    </span>
                  </div>
                  <div className="font-quran text-sm text-slate-200 mt-1 truncate">
                    {verse.fullAyahText}
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Choose Imam Reciter Card */}
          <div className="bg-slate-900 p-5 rounded-2xl border border-slate-800 shadow-xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-white font-tajawal flex items-center gap-2">
                <Volume2 className="w-4 h-4 text-emerald-400" />
                اختيار إمام الحرم المكي الشريف
              </h3>
              <span className="text-xs text-emerald-400">تسجيلات معتمدة</span>
            </div>

            <div className="space-y-2">
              {IMAMS_LIST.map((imam) => {
                const isSelected = selectedImam.id === imam.id;
                return (
                  <button
                    key={imam.id}
                    id={`imam-select-${imam.id}`}
                    onClick={() => {
                      if (isPlaying) audioEngine.stop();
                      setSelectedImam(imam);
                      setIsPlaying(false);
                      setIsSajdahActive(false);
                      setFadeRatio(0);
                    }}
                    className={`w-full text-right p-3 rounded-xl border transition-all flex items-center gap-3 ${
                      isSelected
                        ? 'bg-emerald-950/80 border-emerald-500 text-emerald-100 shadow-md ring-1 ring-emerald-500/50'
                        : 'bg-slate-950 hover:bg-slate-800 border-slate-800 text-slate-300'
                    }`}
                  >
                    <span className={`w-9 h-9 rounded-xl flex items-center justify-center font-bold text-sm shrink-0 ${
                      isSelected ? 'bg-emerald-600 text-white' : 'bg-slate-800 text-slate-300'
                    }`}>
                      {imam.avatarText}
                    </span>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-xs text-slate-100 truncate">{imam.nameAr}</span>
                        {isSelected && (
                          <span className="text-[10px] font-mono text-emerald-300 bg-emerald-900/60 px-1.5 py-0.2 rounded border border-emerald-700/60">
                            مُفعل
                          </span>
                        )}
                      </div>
                      <div className="text-[11px] text-slate-400 truncate mt-0.5">{imam.title}</div>
                      <div className="text-[10px] text-emerald-400/80 mt-1 line-clamp-1">
                        &bull; {imam.recitationStyle}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Lighting Theme Color Selector */}
          <div className="bg-slate-900 p-5 rounded-2xl border border-slate-800 shadow-xl space-y-4">
            <h3 className="text-base font-bold text-white font-tajawal flex items-center gap-2">
              <ChromaPulseCircle size="sm" />
              نغمة المشهد الضوئي (Color Kinetics)
            </h3>

            <div className="grid grid-cols-2 gap-2">
              {(['emerald', 'cyan', 'amber', 'ruby'] as LightColorTheme[]).map((theme) => {
                const config = themeColors[theme];
                return (
                  <button
                    key={theme}
                    id={`color-theme-${theme}`}
                    onClick={() => setColorTheme(theme)}
                    className={`p-3 rounded-xl border text-right transition-all flex flex-col justify-between h-22 ${
                      colorTheme === theme
                        ? `${config.lightBg} ${config.border} shadow-lg shadow-${theme}-950/50 ring-1 ring-emerald-400`
                        : 'bg-slate-950 hover:bg-slate-800 border-slate-800 text-slate-300'
                    }`}
                  >
                    <div className="flex items-center justify-between w-full">
                      <span className="w-4 h-4 rounded-full border border-white/40" style={{ backgroundColor: config.hex }} />
                      {colorTheme === theme && <CheckCircle2 className="w-4 h-4 text-emerald-400" />}
                    </div>
                    <span className="text-xs font-bold text-slate-100">{config.name}</span>
                  </button>
                );
              })}
            </div>

            <p className="text-xs text-slate-400 bg-slate-950 p-3 rounded-xl border border-slate-800">
              <Info className="w-3.5 h-3.5 inline text-emerald-400 ml-1" />
              {themeColors[colorTheme].description}
            </p>
          </div>

        </div>

      </div>

    </div>
  );
};
