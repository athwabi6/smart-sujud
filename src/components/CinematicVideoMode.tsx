import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { 
  Play, 
  Pause, 
  RotateCcw, 
  Volume2, 
  VolumeX, 
  Maximize2, 
  Minimize2, 
  Film, 
  CheckCircle2,
  Zap,
  FastForward,
  BookOpen,
  Info,
  Clock,
  ArrowDown,
  SlidersHorizontal
} from 'lucide-react';
import { ChromaPulseCircle } from './ChromaPulseCircle';
import { AudioMixerConsole } from './AudioMixerConsole';
import { SUJUD_VERSES, IMAMS_LIST } from '../data/sujudVerses';
import { audioEngine } from '../services/audioSynthesizer';
import { ImamReciter, SujudVerse } from '../types';

export const CinematicVideoMode: React.FC = () => {
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [selectedVerse, setSelectedVerse] = useState<SujudVerse>(SUJUD_VERSES[0]);
  const [selectedImam, setSelectedImam] = useState<ImamReciter>(IMAMS_LIST[0]);
  const [currentSceneIdx, setCurrentSceneIdx] = useState<number>(0);
  const [progressPercent, setProgressPercent] = useState<number>(0);
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [playbackSpeed, setPlaybackSpeed] = useState<number>(1);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const animFrameRef = useRef<number | null>(null);
  const progressRef = useRef<number>(0);
  const isPlayingRef = useRef<boolean>(false);
  const speedRef = useRef<number>(1);
  const timeRef = useRef<number>(0);
  const selectedVerseRef = useRef<SujudVerse>(selectedVerse);

  // Keep refs in sync for 60fps canvas renderer
  useEffect(() => {
    progressRef.current = progressPercent;
  }, [progressPercent]);

  useEffect(() => {
    isPlayingRef.current = isPlaying;
  }, [isPlaying]);

  useEffect(() => {
    speedRef.current = playbackSpeed;
  }, [playbackSpeed]);

  useEffect(() => {
    selectedVerseRef.current = selectedVerse;
  }, [selectedVerse]);

  // Full 42-second realistic presentation cycle with fading at T=35s
  const totalDuration = 42.0;

  const scenes = useMemo(() => [
    {
      id: 1,
      tag: '01 / 06',
      title: 'المشهد الأول: محراب الحرم المكي الشريف',
      subtitle: `الصلاة الجهرية وتلاوة سورة ${selectedVerse.surahNameAr}`,
      timeStart: 0,
      timeEnd: 3.0,
      lightingState: 'WHITE',
      cameraMode: 'WIDE_HARAM',
      badgeText: 'إضاءة بيضاء معمارية 4000K',
      description: 'يقف مئات الآلاف من المصلين في صحن المطاف والتوسعات في صفوف متراصة خلف الإمام تحت الإضاءة البيضاء المعتادة.'
    },
    {
      id: 2,
      tag: '02 / 06',
      title: 'المشهد الثاني: رصد الذكاء الاصطناعي لآية السجدة',
      subtitle: `قوله تعالى: ﴿${selectedVerse.fullAyahText}﴾`,
      timeStart: 3.0,
      timeEnd: 5.5,
      lightingState: 'DETECTED',
      cameraMode: 'KAABA_ZOOM',
      badgeText: 'رصد فوري AI <280ms',
      description: `التقاط الصوت من مكسر الحرم ورصد فوري لعبارة "${selectedVerse.sajdahPhrase}" (سورة ${selectedVerse.surahNameAr} آية ${selectedVerse.ayahNumber}) في أقل من 280 ملي ثانية عبر Faster-Whisper.`
    },
    {
      id: 3,
      tag: '03 / 06',
      title: 'المشهد الثالث: انبثاق النور الزمردي الاستباقي (T = 5.5s)',
      subtitle: 'إضاءة زمردية هادئة تسبق التكبير بـ 4 ثوانٍ لتهيئة المأمومين',
      timeStart: 5.5,
      timeEnd: 10.0,
      lightingState: 'EMERALD_GLOW',
      cameraMode: 'LIGHT_SWEEP',
      badgeText: 'مهلة استباقية 4 ثوانٍ للمأمومين',
      description: 'يتحول مشهد الإضاءة فوراً أثناء تلاوة الإمام للون الزمردي لمنح المأمومين يقيناً تاماً بالانتقال القادم (سجود وليس ركوعاً).'
    },
    {
      id: 4,
      tag: '04 / 06',
      title: 'المشهد الرابع: تكبيرة السجود وخرور جماعي موحد',
      subtitle: 'تطابق تام وتلاشي اللبس بنسبة 100% في كافة أرجاء الحرم',
      timeStart: 10.0,
      timeEnd: 18.0,
      lightingState: 'EMERALD_GLOW',
      cameraMode: 'WORSHIPPERS_SUJUD',
      badgeText: 'سجود موحد بلا أي ركوع خاطئ',
      description: 'يكبر الإمام ويسجد الملايين في انسجام بديع دون أن يركع أحد بالخطأ في مصليات النساء والتوسعات الشمالية والساحات.'
    },
    {
      id: 5,
      tag: '05 / 06',
      title: 'المشهد الخامس: استقرار المشهد الضوئي الزمردي حتى الثانية 35',
      subtitle: 'تثبيت المشهد الضوئي عبر وحدات PLC طيلة فترة السجود والدعاء',
      timeStart: 18.0,
      timeEnd: 35.0,
      lightingState: 'EMERALD_GLOW',
      cameraMode: 'WORSHIPPERS_SUJUD',
      badgeText: 'استقرار ضوئي وقور (Hold 35s)',
      description: 'استقرار المشهد الضوئي الأخضر الزمردي طيلة فترة سجدة التلاوة بخشوع وسكينة تامة حتى بلوغ الثانية 35.'
    },
    {
      id: 6,
      tag: '06 / 06',
      title: 'المشهد السادس: التلاشي التدريجي والعودة للون السابق (بعد T = 35s)',
      subtitle: 'بدء تلاشي النور الزمردي واستعادة الإضاءة البيضاء المعمارية السابقة بنعومة',
      timeStart: 35.0,
      timeEnd: totalDuration,
      lightingState: 'FADING_TO_WHITE',
      cameraMode: 'RETURN_WHITE',
      badgeText: 'تلاشي تدريجي آمن Fade Out (T=35s)',
      description: 'بعد الثانية 35، يبدأ اللون الأخضر بالتلاشي والانتقال التدريجي السلس ليعود إلى اللون الأبيض المعماري المعتاد للحرم الشريف.'
    }
  ], [selectedVerse, totalDuration]);

  // Video progress ticker with safety
  useEffect(() => {
    let intervalId: number | null = null;
    if (isPlaying) {
      intervalId = window.setInterval(() => {
        setProgressPercent((prev) => {
          const step = (0.1 / totalDuration) * 100 * speedRef.current;
          const next = prev + step;
          if (next >= 100) {
            setIsPlaying(false);
            audioEngine.stop();
            return 100;
          }
          return next;
        });
      }, 100);
    }
    return () => {
      if (intervalId !== null) clearInterval(intervalId);
    };
  }, [isPlaying, totalDuration]);

  // Sync current scene index based on progress
  useEffect(() => {
    const currentTimeSec = (progressPercent / 100) * totalDuration;
    const currentScene = scenes.find((s) => currentTimeSec >= s.timeStart && currentTimeSec < s.timeEnd) || scenes[scenes.length - 1];
    const sIdx = scenes.findIndex((s) => s.id === currentScene.id);
    if (sIdx !== -1 && sIdx !== currentSceneIdx) {
      setCurrentSceneIdx(sIdx);
    }
  }, [progressPercent, scenes, currentSceneIdx, totalDuration]);

  // Play / Pause handling
  const handleTogglePlay = useCallback(() => {
    if (isPlaying) {
      setIsPlaying(false);
      audioEngine.stop();
    } else {
      if (progressPercent >= 100) {
        setProgressPercent(0);
      }
      setIsPlaying(true);
      if (!isMuted) {
        try {
          audioEngine.playRealRecitation(
            selectedVerse,
            selectedImam,
            () => {},
            () => {}
          );
        } catch (e) {
          console.warn('Audio playback unavailable:', e);
        }
      }
    }
  }, [isPlaying, progressPercent, isMuted, selectedVerse, selectedImam]);

  const handleReset = () => {
    setIsPlaying(false);
    setProgressPercent(0);
    setCurrentSceneIdx(0);
    audioEngine.stop();
  };

  const handleSeekScene = (idx: number) => {
    const s = scenes[idx];
    if (s) {
      setProgressPercent((s.timeStart / totalDuration) * 100);
      setCurrentSceneIdx(idx);
    }
  };

  // Change verse
  const handleSelectVerse = (verse: SujudVerse) => {
    setSelectedVerse(verse);
    setProgressPercent(0);
    setCurrentSceneIdx(0);
    if (isPlaying) {
      audioEngine.playRealRecitation(verse, selectedImam, () => {}, () => {});
    }
  };

  // Dedicated Continuous 60FPS Canvas Renderer with Smooth Color Transitions & Fading
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let localFrameId: number;

    const render = () => {
      timeRef.current += 0.02;
      const t = timeRef.current;
      const progress = progressRef.current;
      const currentTimeSec = (progress / 100) * totalDuration;

      // Find active scene
      const activeScene = scenes.find((s) => currentTimeSec >= s.timeStart && currentTimeSec < s.timeEnd) || scenes[0];

      // Calculate emerald intensity factor with accurate T=35s fading
      let emeraldRatio = 0.0;
      if (currentTimeSec < 3.0) {
        emeraldRatio = 0.0; // White
      } else if (currentTimeSec >= 3.0 && currentTimeSec < 5.5) {
        // Ramping up during detection
        emeraldRatio = (currentTimeSec - 3.0) / 2.5 * 0.5;
      } else if (currentTimeSec >= 5.5 && currentTimeSec <= 35.0) {
        // Full steady Emerald glow until T=35s
        emeraldRatio = 1.0;
      } else {
        // After T=35s: Continuous gradual fade back to the previous architectural white (T=35 to T=40s)
        const fadeElapsed = currentTimeSec - 35.0;
        emeraldRatio = Math.max(0.0, 1.0 - (fadeElapsed / 5.0));
      }

      const w = canvas.width;
      const h = canvas.height;
      const cx = w / 2;
      const cy = h / 2 + 10;

      // 1. Deep Space & Sky Gradient Interpolation
      const skyGradient = ctx.createLinearGradient(0, 0, 0, h);
      if (emeraldRatio > 0.05) {
        const topR = Math.round(2 + (2 - 2) * emeraldRatio);
        const topG = Math.round(6 + (28 - 6) * emeraldRatio);
        const topB = Math.round(23 + (22 - 23) * emeraldRatio);
        skyGradient.addColorStop(0, `rgb(${topR}, ${topG}, ${topB})`);
        skyGradient.addColorStop(0.5, `rgba(6, 45, 37, ${emeraldRatio})`);
        skyGradient.addColorStop(1, '#020617');
      } else {
        skyGradient.addColorStop(0, '#020617');
        skyGradient.addColorStop(0.6, '#0f172a');
        skyGradient.addColorStop(1, '#090d16');
      }
      ctx.fillStyle = skyGradient;
      ctx.fillRect(0, 0, w, h);

      // 2. Distant Stars
      ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
      for (let i = 0; i < 40; i++) {
        const starX = (i * 97 + 13) % w;
        const starY = (i * 53 + 7) % (h * 0.45);
        const starSize = ((i % 3) + 1) * 0.8;
        const alpha = 0.3 + 0.4 * Math.sin(t * 2 + i);
        ctx.globalAlpha = alpha;
        ctx.beginPath();
        ctx.arc(starX, starY, starSize, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      // 3. Dynamic Camera Pan/Zoom based on Scene
      ctx.save();
      let scale = 1.0;
      let panY = 0;

      if (activeScene.cameraMode === 'KAABA_ZOOM') {
        scale = 1.25 + 0.05 * Math.sin(t);
        panY = 15;
      } else if (activeScene.cameraMode === 'LIGHT_SWEEP') {
        scale = 1.15;
        panY = 5;
      } else if (activeScene.cameraMode === 'WORSHIPPERS_SUJUD') {
        scale = 1.1;
        panY = -10;
      } else if (activeScene.cameraMode === 'RETURN_WHITE') {
        // Smooth return camera
        scale = 1.05;
        panY = 0;
      }

      ctx.translate(cx, cy + panY);
      ctx.scale(scale, scale);
      ctx.translate(-cx, -cy);

      // 4. Volumetric Light Dome over Masjid al-Haram
      const domeGlow = ctx.createRadialGradient(cx, cy - 40, 30, cx, cy, 380);
      if (emeraldRatio > 0.01) {
        domeGlow.addColorStop(0, `rgba(16, 185, 129, ${0.65 * emeraldRatio})`);
        domeGlow.addColorStop(0.4, `rgba(5, 150, 105, ${0.35 * emeraldRatio})`);
        domeGlow.addColorStop(0.8, `rgba(4, 47, 46, ${0.18 * emeraldRatio})`);
        domeGlow.addColorStop(1, 'transparent');
      } else {
        domeGlow.addColorStop(0, 'rgba(254, 243, 199, 0.35)');
        domeGlow.addColorStop(0.5, 'rgba(203, 213, 225, 0.15)');
        domeGlow.addColorStop(1, 'transparent');
      }
      ctx.fillStyle = domeGlow;
      ctx.fillRect(0, 0, w, h);

      // 5. Grand Colonnades & Arches
      ctx.strokeStyle = emeraldRatio > 0.3 ? '#065f46' : '#334155';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.ellipse(cx, cy + 10, 390, 180, 0, 0, Math.PI * 2);
      ctx.stroke();

      // Outer Lighting Pillars
      const numPillars = 24;
      for (let p = 0; p < numPillars; p++) {
        const angle = (p / numPillars) * Math.PI * 2;
        const px = cx + Math.cos(angle) * 390;
        const py = cy + 10 + Math.sin(angle) * 180;
        
        ctx.fillStyle = emeraldRatio > 0.3 ? '#047857' : '#475569';
        ctx.beginPath();
        ctx.arc(px, py, 5, 0, Math.PI * 2);
        ctx.fill();

        if (emeraldRatio > 0.1) {
          ctx.strokeStyle = `rgba(52, 211, 153, ${0.5 * emeraldRatio})`;
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.moveTo(px, py);
          ctx.lineTo(px, py - 35);
          ctx.stroke();
        }
      }

      // 6. Mataf Marble Courtyard
      ctx.beginPath();
      ctx.ellipse(cx, cy + 15, 300, 140, 0, 0, Math.PI * 2);
      const marbleGrad = ctx.createRadialGradient(cx, cy + 15, 10, cx, cy + 15, 300);
      if (emeraldRatio > 0.2) {
        marbleGrad.addColorStop(0, '#064e3b');
        marbleGrad.addColorStop(0.7, '#022c22');
        marbleGrad.addColorStop(1, '#011c16');
      } else {
        marbleGrad.addColorStop(0, '#f8fafc');
        marbleGrad.addColorStop(0.6, '#e2e8f0');
        marbleGrad.addColorStop(1, '#94a3b8');
      }
      ctx.fillStyle = marbleGrad;
      ctx.fill();
      ctx.strokeStyle = emeraldRatio > 0.2 ? '#10b981' : '#cbd5e1';
      ctx.lineWidth = 3;
      ctx.stroke();

      // 7. Concentric Rows of Worshippers
      const rows = [65, 100, 140, 185, 235, 280];
      const isSujudTime = currentTimeSec >= 10.0 && currentTimeSec <= 35.0;

      rows.forEach((rx, rIdx) => {
        const ry = rx * 0.47;
        const count = Math.floor(rx * 0.35);

        for (let j = 0; j < count; j++) {
          const angle = (j / count) * Math.PI * 2 + (rIdx * 0.2);
          const wx = cx + Math.cos(angle) * rx;
          const wy = cy + 15 + Math.sin(angle) * ry;

          ctx.fillStyle = '#ffffff';
          ctx.beginPath();

          if (isSujudTime) {
            ctx.ellipse(wx, wy + 2, 3.5, 2, angle, 0, Math.PI * 2);
          } else {
            ctx.arc(wx, wy, 2.5, 0, Math.PI * 2);
          }
          ctx.fill();
        }
      });

      // 8. Animated Light Wave Rings (when Emerald is active)
      if (emeraldRatio > 0.1) {
        for (let ring = 1; ring <= 4; ring++) {
          const waveRadius = ((t * 90 + ring * 70) % 320) + 30;
          ctx.beginPath();
          ctx.ellipse(cx, cy + 15, waveRadius, waveRadius * 0.47, 0, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(16, 185, 129, ${Math.max(0, (0.75 - waveRadius / 340) * emeraldRatio)})`;
          ctx.lineWidth = 3;
          ctx.stroke();
        }
      }

      // 9. The Holy Kaaba (الكعبة المشرفة)
      const kw = 56;
      const kh = 64;
      const kx = cx - kw / 2;
      const ky = cy - kh / 2;

      // Kaaba Shadow
      ctx.fillStyle = 'rgba(0, 0, 0, 0.6)';
      ctx.beginPath();
      ctx.ellipse(cx, cy + kh / 2 - 4, kw * 0.7, 12, 0, 0, Math.PI * 2);
      ctx.fill();

      // Kaaba Kiswah
      ctx.fillStyle = '#09090b';
      ctx.fillRect(kx, ky, kw, kh);
      ctx.strokeStyle = '#27272a';
      ctx.lineWidth = 1;
      ctx.strokeRect(kx, ky, kw, kh);

      // Kaaba Belt
      ctx.fillStyle = '#fbbf24';
      ctx.fillRect(kx, ky + 12, kw, 6);
      ctx.fillStyle = '#f59e0b';
      ctx.fillRect(kx, ky + 14, kw, 2);

      // Kaaba Door
      ctx.fillStyle = '#d97706';
      ctx.fillRect(cx - 14, ky + 22, 14, 28);
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 1;
      ctx.strokeRect(cx - 14, ky + 22, 14, 28);

      // Black Stone
      ctx.fillStyle = '#e2e8f0';
      ctx.beginPath();
      ctx.arc(kx + kw - 3, ky + kh - 10, 3.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.arc(kx + kw - 3, ky + kh - 10, 2, 0, Math.PI * 2);
      ctx.fill();

      // Maqam Ibrahim
      ctx.fillStyle = '#d97706';
      ctx.fillRect(cx + 26, cy - 4, 10, 14);
      ctx.fillStyle = '#fbbf24';
      ctx.beginPath();
      ctx.arc(cx + 31, cy - 4, 6, Math.PI, 0);
      ctx.fill();

      // 10. AI Radar HUD Overlay (In Scene 2: Detection)
      if (activeScene.lightingState === 'DETECTED') {
        ctx.strokeStyle = 'rgba(52, 211, 153, 0.9)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(cx - 80, cy);
        ctx.lineTo(cx - 50, cy);
        ctx.moveTo(cx + 50, cy);
        ctx.lineTo(cx + 80, cy);
        ctx.moveTo(cx, cy - 60);
        ctx.lineTo(cx, cy - 35);
        ctx.moveTo(cx, cy + 35);
        ctx.lineTo(cx, cy + 60);
        ctx.stroke();

        ctx.font = 'bold 12px monospace';
        ctx.fillStyle = '#34d399';
        ctx.fillText(`⚡ FASTER-WHISPER: "${selectedVerseRef.current.sajdahPhrase}" MATCHED (<280ms)`, cx - 180, cy - 80);
        ctx.fillText('📡 MODBUS TCP -> SIEMENS S7-1500 PLC [TRIGGERED]', cx - 170, cy + 90);
      }

      // 11. Quranic Verses Calligraphy Glow in Scene 2 & 3
      if (activeScene.lightingState === 'DETECTED' || (currentTimeSec >= 3.0 && currentTimeSec <= 7.0)) {
        ctx.font = 'bold 17px "Traditional Arabic", "Amiri", Tajawal, sans-serif';
        ctx.fillStyle = '#fbbf24';
        ctx.textAlign = 'center';
        ctx.shadowColor = '#f59e0b';
        ctx.shadowBlur = 15;
        
        const ayahStr = `﴿${selectedVerseRef.current.fullAyahText}﴾`;
        if (ayahStr.length > 55) {
          const half = Math.floor(ayahStr.length / 2);
          const splitIdx = ayahStr.indexOf(' ', half);
          const line1 = ayahStr.substring(0, splitIdx > 0 ? splitIdx : half);
          const line2 = ayahStr.substring(splitIdx > 0 ? splitIdx : half);
          ctx.fillText(line1, cx, cy - 100);
          ctx.fillText(line2, cx, cy - 78);
        } else {
          ctx.fillText(ayahStr, cx, cy - 85);
        }
        
        ctx.shadowBlur = 0;
        ctx.textAlign = 'start';
      }

      // 12. Fading HUD indicator after T=35s
      if (currentTimeSec >= 35.0) {
        ctx.font = 'bold 13px Tajawal, sans-serif';
        ctx.fillStyle = '#f8fafc';
        ctx.textAlign = 'center';
        ctx.fillText(`تلاشي تدريجي للإضاءة الزمردية والعودة للون السابق: ${Math.round(emeraldRatio * 100)}%`, cx, cy + 120);
        ctx.textAlign = 'start';
      }

      ctx.restore();

      localFrameId = requestAnimationFrame(render);
    };

    localFrameId = requestAnimationFrame(render);
    animFrameRef.current = localFrameId;

    return () => {
      if (localFrameId) cancelAnimationFrame(localFrameId);
    };
  }, [scenes, totalDuration]);

  const currentSeconds = (progressPercent / 100) * totalDuration;

  return (
    <div className={`space-y-6 ${isFullscreen ? 'fixed inset-0 z-50 bg-slate-950 p-4 sm:p-6 overflow-y-auto' : ''}`}>
      
      {/* Top Header Card with Timing Highlight */}
      <div className="bg-slate-900 p-5 sm:p-6 rounded-2xl border border-slate-800 shadow-xl">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-3 py-1 rounded-full text-xs font-bold bg-amber-500/10 text-amber-400 border border-amber-500/30 flex items-center gap-1.5">
                <Film className="w-3.5 h-3.5" />
                <span>العرض المرئي التوضيحي للحل الهندسي</span>
              </span>
              <span className="text-xs text-emerald-400 font-bold bg-emerald-950/80 px-2.5 py-0.5 rounded-full border border-emerald-800 flex items-center gap-1">
                <Zap className="w-3 h-3 text-emerald-400 animate-pulse" />
                إضاءة استباقية (T = 5.5s)
              </span>
              <span className="text-xs text-cyan-300 font-bold bg-cyan-950/80 px-2.5 py-0.5 rounded-full border border-cyan-800 flex items-center gap-1">
                <Clock className="w-3 h-3 text-cyan-400" />
                تلاشي وعودة للون السابق بعد (T = 35s)
              </span>
            </div>

            <h2 className="text-xl sm:text-2xl font-bold text-white font-tajawal">
              محاكاة سينمائية لتسلسل استجابة نظام نور السجدة
            </h2>
            <p className="text-xs sm:text-sm text-slate-300">
              تسلسل زمني يوضح تفعيل الإضاءة الزمردية واستمرارها طيلة فترة السجود، ثم تلاشيها التدريجي بعد الثانية 35 لتعود إلى اللون الأبيض المعماري السابق للحرم.
            </p>
          </div>

          {/* Quick Actions */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              id="btn-video-speed"
              onClick={() => {
                const nextSpeed = playbackSpeed === 1 ? 1.5 : playbackSpeed === 1.5 ? 2 : 1;
                setPlaybackSpeed(nextSpeed);
              }}
              className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 text-xs font-bold flex items-center gap-1 transition-all"
              title="سرعة العرض"
            >
              <FastForward className="w-3.5 h-3.5 text-amber-400" />
              <span>{playbackSpeed}x</span>
            </button>

            <button
              id="btn-cinematic-mute"
              onClick={() => {
                const newMute = !isMuted;
                setIsMuted(newMute);
                if (newMute) {
                  audioEngine.stop();
                } else if (isPlaying) {
                  audioEngine.playRealRecitation(selectedVerse, selectedImam, () => {}, () => {});
                }
              }}
              className="p-2.5 rounded-xl bg-slate-800 text-slate-300 border border-slate-700 hover:bg-slate-700 transition-all"
              title={isMuted ? 'تشغيل الصوت' : 'كتم الصوت'}
            >
              {isMuted ? <VolumeX className="w-4 h-4 text-rose-400" /> : <Volume2 className="w-4 h-4 text-emerald-400" />}
            </button>

            <button
              id="btn-cinematic-fullscreen"
              onClick={() => setIsFullscreen(!isFullscreen)}
              className="p-2.5 rounded-xl bg-slate-800 text-slate-300 border border-slate-700 hover:bg-slate-700 transition-all"
              title="ملء الشاشة"
            >
              {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </div>

      {/* 15 Sujud Verses Selector Bar - Identical to Live Simulation List Format */}
      <div className="bg-slate-900 p-5 rounded-2xl border border-slate-800 shadow-xl space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold text-white font-tajawal flex items-center gap-2">
            <SlidersHorizontal className="w-4 h-4 text-emerald-400" />
            اختيار آية السجود للعرض المرئي
          </h3>
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-400">15 آية قرآنية</span>
            <span className="text-xs text-amber-400/90 font-mono bg-slate-800/80 px-2 py-0.5 rounded-lg border border-slate-700">
              سورة {selectedVerse.surahNameAr} (آية {selectedVerse.ayahNumber})
            </span>
          </div>
        </div>

        <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
          {SUJUD_VERSES.map((verse) => {
            const isSelected = selectedVerse.id === verse.id;
            return (
              <button
                key={verse.id}
                id={`cinematic-verse-select-${verse.id}`}
                onClick={() => handleSelectVerse(verse)}
                className={`w-full text-right p-3 rounded-xl border text-xs transition-all ${
                  isSelected
                    ? 'bg-emerald-950/70 border-emerald-500 text-emerald-100 shadow-md ring-1 ring-emerald-500/50'
                    : 'bg-slate-950 hover:bg-slate-800 border-slate-800 text-slate-300'
                }`}
              >
                <div className="flex items-center justify-between font-bold">
                  <div className="flex items-center gap-2">
                    <span className="text-slate-100 font-bold">سورة {verse.surahNameAr}</span>
                    {isSelected && (
                      <span className="text-[10px] bg-emerald-500/20 text-emerald-300 px-1.5 py-0.2 rounded border border-emerald-500/30">
                        مُفعل
                      </span>
                    )}
                  </div>
                  <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-slate-800 text-slate-400">
                    آية {verse.ayahNumber}
                  </span>
                </div>
                <div className="font-quran text-sm text-slate-200 mt-1 truncate">
                  {verse.fullAyahText}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Video Canvas Screen & HUD Overlay */}
      <div className="relative rounded-3xl overflow-hidden border border-slate-800 bg-slate-950 shadow-2xl">
        
        {/* Dynamic Canvas Container */}
        <div className="relative w-full aspect-[16/9] min-h-[260px] sm:min-h-[380px] md:min-h-[460px] bg-slate-950 flex items-center justify-center">
          <canvas
            ref={canvasRef}
            width={960}
            height={540}
            className="w-full h-full object-contain block"
          />

          {/* HUD Top Bar */}
          <div className="absolute top-0 inset-x-0 p-4 sm:p-6 flex items-center justify-between pointer-events-none">
            <div className="flex items-center gap-2">
              <span className="px-3 py-1 rounded-xl text-xs font-bold bg-slate-900/90 text-amber-300 border border-amber-500/40 backdrop-blur-md shadow-lg">
                {scenes[currentSceneIdx]?.tag} &bull; {scenes[currentSceneIdx]?.title}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <span className={`px-2.5 py-1 rounded-xl text-xs font-bold backdrop-blur-md shadow-lg border ${
                currentSeconds >= 35.0 
                  ? 'bg-cyan-950/90 text-cyan-300 border-cyan-500/40 animate-pulse'
                  : currentSeconds >= 5.5
                  ? 'bg-emerald-950/90 text-emerald-300 border-emerald-500/40'
                  : 'bg-slate-900/90 text-slate-300 border-slate-700'
              }`}>
                {scenes[currentSceneIdx]?.badgeText}
              </span>
              <div className="px-3 py-1 rounded-xl text-xs font-mono font-bold bg-slate-900/90 text-slate-200 border border-slate-700 backdrop-blur-md shadow-lg">
                {Math.floor(currentSeconds)}s / {Math.floor(totalDuration)}s
              </div>
            </div>
          </div>

          {/* HUD Bottom Subtitles */}
          <div className="absolute bottom-4 inset-x-4 sm:bottom-6 sm:inset-x-8 pointer-events-none">
            <div className="bg-slate-950/95 backdrop-blur-md border border-slate-700/80 p-4 sm:p-5 rounded-2xl max-w-2xl mx-auto text-center space-y-1.5 shadow-2xl">
              <div className="flex items-center justify-center gap-2">
                <span className={`w-2.5 h-2.5 rounded-full ${
                  currentSeconds >= 35.0
                    ? 'bg-cyan-400 animate-pulse'
                    : currentSeconds >= 5.5
                    ? 'bg-emerald-400 animate-ping'
                    : 'bg-amber-400'
                }`} />
                <h3 className="text-sm sm:text-base md:text-lg font-bold text-white font-tajawal">
                  {scenes[currentSceneIdx]?.subtitle}
                </h3>
              </div>
              <p className="text-xs sm:text-sm text-slate-300 font-cairo line-clamp-2">
                {scenes[currentSceneIdx]?.description}
              </p>
            </div>
          </div>

          {/* Central Play Overlay Button when paused */}
          {!isPlaying && (
            <button
              id="btn-center-play-overlay"
              onClick={handleTogglePlay}
              className="absolute inset-0 m-auto w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-emerald-600/90 hover:bg-emerald-500 text-white flex items-center justify-center shadow-2xl shadow-emerald-950 border-2 border-emerald-300 transition-all transform hover:scale-110 active:scale-95 group z-10"
              title="بدء تشغيل العرض"
            >
              <Play className="w-8 h-8 sm:w-10 sm:h-10 fill-current translate-x-0.5 group-hover:scale-110 transition-transform" />
            </button>
          )}
        </div>

        {/* Video Player Timeline & Controls Bar */}
        <div className="p-4 sm:p-6 bg-slate-900 border-t border-slate-800 space-y-4">
          
          {/* Progress Bar with clickable seeking & 35s marker */}
          <div 
            className="relative w-full h-4 bg-slate-950 rounded-full overflow-hidden cursor-pointer border border-slate-800 shadow-inner group"
            onClick={(e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              const clickX = e.clientX - rect.left;
              const newPercent = Math.max(0, Math.min(100, (clickX / rect.width) * 100));
              setProgressPercent(newPercent);
            }}
          >
            {/* 35s fade marker line */}
            <div 
              className="absolute top-0 bottom-0 w-0.5 bg-cyan-400 z-10 opacity-75"
              style={{ left: `${(35.0 / totalDuration) * 100}%` }}
              title="نقطة تلاشي اللون (35s)"
            />

            <div
              className="h-full bg-gradient-to-r from-emerald-500 via-teal-400 to-amber-400 transition-all duration-75 relative"
              style={{ width: `${progressPercent}%` }}
            >
              <div className="absolute right-0 top-0 bottom-0 w-2 bg-white rounded-full shadow" />
            </div>
          </div>

          <div className="flex items-center justify-between text-[11px] text-slate-400 font-mono px-1">
            <span>T = 0s (البداية)</span>
            <span className="text-emerald-400 font-bold">T = 5.5s (النور الزمردي)</span>
            <span className="text-cyan-300 font-bold flex items-center gap-1">
              <ArrowDown className="w-3 h-3" />
              T = 35s (بدء التلاشي والعودة للون السابق)
            </span>
            <span>T = 42s (النهاية)</span>
          </div>

          {/* Controls buttons row */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            
            <div className="flex items-center gap-3 w-full sm:w-auto">
              <button
                id="btn-cinematic-play-pause"
                onClick={handleTogglePlay}
                className="flex-1 sm:flex-initial px-6 py-2.5 rounded-xl font-bold text-sm bg-emerald-600 hover:bg-emerald-500 text-white flex items-center justify-center gap-2 shadow-lg shadow-emerald-950 transition-all transform active:scale-95"
              >
                {isPlaying ? (
                  <>
                    <Pause className="w-4 h-4" />
                    <span>إيقاف مؤقت</span>
                  </>
                ) : (
                  <>
                    <Play className="w-4 h-4 fill-current" />
                    <span>تشغيل العرض</span>
                  </>
                )}
              </button>

              <button
                id="btn-cinematic-reset"
                onClick={handleReset}
                className="p-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition-all"
                title="إعادة من البداية"
              >
                <RotateCcw className="w-4 h-4" />
              </button>

              <span className="text-xs text-slate-400 font-mono hidden md:inline-block">
                {currentSeconds >= 35.0 ? (
                  <span className="text-cyan-400 font-bold flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
                    جاري التلاشي التدريجي والعودة للون الأبيض
                  </span>
                ) : currentSeconds >= 5.5 ? (
                  <span className="text-emerald-400 font-bold flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                    الوضع الزمردي نشط ومستقر
                  </span>
                ) : (
                  <span className="text-slate-400 flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full bg-slate-500" />
                    الإضاءة المعمارية البيضاء المعتادة
                  </span>
                )}
              </span>
            </div>

            {/* Direct Scene Jump Buttons */}
            <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto pb-1 sm:pb-0">
              {scenes.map((s, idx) => (
                <button
                  key={s.id}
                  id={`btn-scene-select-${s.id}`}
                  onClick={() => handleSeekScene(idx)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all shrink-0 ${
                    currentSceneIdx === idx
                      ? 'bg-amber-600 text-white shadow-md ring-1 ring-amber-400'
                      : 'bg-slate-950 text-slate-400 border border-slate-800 hover:bg-slate-800 hover:text-slate-200'
                  }`}
                >
                  مشهد 0{s.id}
                </button>
              ))}
            </div>

          </div>

        </div>

      </div>

      {/* Selected Verse Detail Banner */}
      <div className="bg-slate-900/90 p-5 rounded-2xl border border-slate-800 shadow-xl space-y-3">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-3 border-b border-slate-800 pb-3">
          <div className="space-y-0.5">
            <span className="text-xs text-amber-400 font-bold">آية السجدة الحالية المعروضة</span>
            <h4 className="text-lg font-bold text-white font-tajawal">
              سورة {selectedVerse.surahNameAr} &bull; الآية {selectedVerse.ayahNumber}
            </h4>
          </div>
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="px-3 py-1 bg-slate-800 text-slate-300 rounded-lg border border-slate-700">
              الجزء {selectedVerse.juzNumber} &bull; صفحة {selectedVerse.pageNumber}
            </span>
            <span className="px-3 py-1 bg-emerald-950 text-emerald-300 rounded-lg border border-emerald-800 font-bold">
              موضع السجدة: {selectedVerse.sajdahPhrase}
            </span>
          </div>
        </div>

        <div className="p-4 rounded-xl bg-slate-950 border border-slate-800/80 text-center">
          <p className="text-lg sm:text-xl font-bold text-amber-300 font-tajawal leading-relaxed">
            ﴿ {selectedVerse.fullAyahText} ﴾
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs text-slate-300 pt-1">
          <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800/60 flex items-start gap-2">
            <Info className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
            <div>
              <span className="font-bold text-slate-200 block mb-0.5">الحكم الفقهي:</span>
              <p className="text-slate-400">{selectedVerse.fiqhNote}</p>
            </div>
          </div>
          <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800/60 flex items-start gap-2">
            <ChromaPulseCircle size="sm" className="mt-1" />
            <div>
              <span className="font-bold text-slate-200 block mb-0.5">المعنى الإيماني:</span>
              <p className="text-slate-400">{selectedVerse.meaningSummary}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Choose Imam Reciter for Presentation */}
      <div className="bg-slate-900 p-5 rounded-2xl border border-slate-800 shadow-xl space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-slate-200 flex items-center gap-2">
            <Volume2 className="w-4 h-4 text-emerald-400" />
            صوت تلاوة الإمام في العرض المرئي
          </h3>
          <span className="text-[11px] text-emerald-400 bg-emerald-950/80 px-2 py-0.5 rounded border border-emerald-800">
            تلاوات أئمة الحرم المكي الشريف
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2">
          {IMAMS_LIST.map((imam) => {
            const isSelected = selectedImam.id === imam.id;
            return (
              <button
                key={imam.id}
                onClick={() => {
                  setSelectedImam(imam);
                  if (isPlaying) {
                    audioEngine.playRealRecitation(selectedVerse, imam, () => {}, () => {});
                  }
                }}
                className={`p-2.5 rounded-xl border text-right transition-all text-xs flex flex-col justify-between h-20 ${
                  isSelected
                    ? 'bg-emerald-950/80 border-emerald-500 text-emerald-100 shadow-md ring-1 ring-emerald-500/50'
                    : 'bg-slate-950 hover:bg-slate-800 border-slate-800 text-slate-400'
                }`}
              >
                <div className="flex items-center justify-between w-full">
                  <span className={`w-6 h-6 rounded-lg text-xs font-bold flex items-center justify-center ${
                    isSelected ? 'bg-emerald-600 text-white' : 'bg-slate-800 text-slate-300'
                  }`}>
                    {imam.avatarText}
                  </span>
                  {isSelected && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />}
                </div>
                <div className="font-bold text-[11px] text-slate-200 truncate mt-1">
                  {imam.nameAr.replace('فضيلة الشيخ د. ', '').replace('فضيلة الشيخ ', '')}
                </div>
              </button>
            );
          })}
        </div>

        {/* Live Audio Mixer Console */}
        <AudioMixerConsole
          isPlaying={isPlaying}
          compact={true}
          imamName={selectedImam.nameAr}
          surahInfo={`سورة ${selectedVerse.surahNameAr} • آية ${selectedVerse.ayahNumber}`}
          className="mt-3"
        />
      </div>

    </div>
  );
};
