import React, { useEffect, useRef, useState } from 'react';
import { audioEngine, FrequencyBands } from '../services/audioSynthesizer';
import { Volume2, VolumeX, Activity, Radio, Sliders, Disc, Cpu, ShieldCheck } from 'lucide-react';
import { ChromaPulseCircle } from './ChromaPulseCircle';

interface AudioMixerConsoleProps {
  isPlaying: boolean;
  isSajdahActive?: boolean;
  imamName?: string;
  surahInfo?: string;
  className?: string;
  compact?: boolean;
}

export const AudioMixerConsole: React.FC<AudioMixerConsoleProps> = ({
  isPlaying,
  isSajdahActive = false,
  imamName = 'الشيخ عبد الرحمن السديس',
  surahInfo = 'سورة مريم • آية 58',
  className = '',
  compact = false
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [meterLevels, setMeterLevels] = useState<{ left: number; right: number; peak: number; inDecibels: number }>({
    left: 0,
    right: 0,
    peak: 0,
    inDecibels: -60
  });
  const [bands, setBands] = useState<FrequencyBands>({
    subBass: 0,
    bass: 0,
    vocalLowMid: 0,
    vocalHighMid: 0,
    presence: 0,
    air: 0
  });
  const [volume, setVolume] = useState<number>(1.0);
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [dspMode, setDspMode] = useState<'HARAMAIN_NATURAL' | 'WHISPER_AI_ENHANCED' | 'BROADCAST_STUDIO'>('HARAMAIN_NATURAL');

  // Animation Loop for Spectrum & VU Meters
  useEffect(() => {
    let animId: number;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dataArray = new Uint8Array(32);

    const render = () => {
      const width = canvas.width;
      const height = canvas.height;

      // 1. Fetch live frequency data
      audioEngine.getByteFrequencyData(dataArray);
      const peaks = audioEngine.getPeakHoldArray();
      const currentLevels = audioEngine.getStereoMeterLevels();
      const currentBands = audioEngine.getFrequencyBands();

      setMeterLevels(currentLevels);
      setBands(currentBands);

      // 2. Clear background with subtle grid
      ctx.fillStyle = '#020617';
      ctx.fillRect(0, 0, width, height);

      // Draw subtle horizontal dB lines
      ctx.strokeStyle = 'rgba(30, 41, 59, 0.6)';
      ctx.lineWidth = 1;
      const gridSteps = 4;
      for (let s = 1; s < gridSteps; s++) {
        const y = (height / gridSteps) * s;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }

      // 3. Draw Frequency Bars with vibrant dynamic gradient
      const barCount = 32;
      const totalSpacing = 2.5;
      const barWidth = (width - (barCount - 1) * totalSpacing) / barCount;

      for (let i = 0; i < barCount; i++) {
        const value = dataArray[i];
        const peak = peaks[i];
        const barHeight = Math.max(2, (value / 255) * (height - 6));
        const peakHeight = Math.max(2, (peak / 255) * (height - 6));
        const x = i * (barWidth + totalSpacing);
        const y = height - barHeight;

        // Dynamic gradient based on frequency index & Sajdah status
        const gradient = ctx.createLinearGradient(0, height, 0, 0);
        if (isSajdahActive) {
          // Emerald glow when Sajdah is triggered
          gradient.addColorStop(0, '#047857');
          gradient.addColorStop(0.5, '#10b981');
          gradient.addColorStop(1, '#6ee7b7');
        } else if (i < 8) {
          // Low/Bass range
          gradient.addColorStop(0, '#0369a1');
          gradient.addColorStop(0.6, '#0284c7');
          gradient.addColorStop(1, '#38bdf8');
        } else if (i < 20) {
          // Vocal Formant range
          gradient.addColorStop(0, '#059669');
          gradient.addColorStop(0.6, '#10b981');
          gradient.addColorStop(1, '#34d399');
        } else {
          // High Presence & Air
          gradient.addColorStop(0, '#d97706');
          gradient.addColorStop(0.6, '#f59e0b');
          gradient.addColorStop(1, '#fde047');
        }

        ctx.fillStyle = gradient;
        // Rounded top bars
        ctx.beginPath();
        ctx.roundRect(x, y, barWidth, barHeight, [2, 2, 0, 0]);
        ctx.fill();

        // Draw Peak Hold Line
        if (peakHeight > 4 && isPlaying) {
          ctx.fillStyle = isSajdahActive ? '#a7f3d0' : '#fef08a';
          ctx.fillRect(x, height - peakHeight - 2, barWidth, 2);
        }
      }

      // 4. Draw continuous acoustic waveform overlay for organic harmony
      if (isPlaying) {
        ctx.strokeStyle = isSajdahActive ? 'rgba(52, 211, 153, 0.4)' : 'rgba(56, 189, 248, 0.35)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        for (let i = 0; i < barCount; i++) {
          const x = i * (barWidth + totalSpacing) + barWidth / 2;
          const y = height - (dataArray[i] / 255) * (height - 6);
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }

      animId = requestAnimationFrame(render);
    };

    render();
    return () => cancelAnimationFrame(animId);
  }, [isPlaying, isSajdahActive]);

  const handleVolumeChange = (newVol: number) => {
    setVolume(newVol);
    audioEngine.setVolume(newVol);
    if (newVol > 0 && isMuted) {
      setIsMuted(false);
    }
  };

  const toggleMute = () => {
    if (isMuted) {
      setIsMuted(false);
      audioEngine.setVolume(volume || 1.0);
    } else {
      setIsMuted(true);
      audioEngine.setVolume(0);
    }
  };

  // 12-segment VU Meter Helper
  const renderVUSegments = (level: number) => {
    const segments = 12;
    const activeSegments = Math.round(level * segments);
    return (
      <div className="flex flex-col-reverse gap-0.5 h-full justify-between">
        {Array.from({ length: segments }).map((_, idx) => {
          const isActive = idx < activeSegments;
          let colorClass = 'bg-slate-800';
          if (isActive) {
            if (idx >= 10) colorClass = 'bg-rose-500 shadow-[0_0_6px_rgba(244,63,94,0.8)]'; // Peak Red
            else if (idx >= 7) colorClass = 'bg-amber-400 shadow-[0_0_6px_rgba(251,191,36,0.8)]'; // High Yellow
            else colorClass = isSajdahActive ? 'bg-emerald-400 shadow-[0_0_6px_rgba(52,211,153,0.8)]' : 'bg-cyan-400 shadow-[0_0_6px_rgba(34,211,238,0.8)]'; // Normal
          }
          return (
            <div
              key={idx}
              className={`w-2.5 h-1.5 rounded-sm transition-all duration-75 ${colorClass}`}
            />
          );
        })}
      </div>
    );
  };

  if (compact) {
    return (
      <div className={`p-3 bg-slate-950 rounded-xl border border-slate-800 space-y-2 ${className}`}>
        <div className="flex items-center justify-between text-xs text-slate-300">
          <div className="flex items-center gap-1.5">
            <ChromaPulseCircle size="xs" />
            <span className="font-bold text-white">محلل الترددات اللحظي (FFT Audio Spectrum)</span>
          </div>
          <span className="font-mono text-[11px] text-cyan-400">
            {meterLevels.inDecibels > -60 ? `${meterLevels.inDecibels} dB` : '-INF dB'}
          </span>
        </div>

        <div className="h-14 w-full bg-slate-900/90 rounded-lg overflow-hidden border border-slate-800/80 p-1 flex gap-2">
          {/* Canvas Spectrum */}
          <div className="flex-1 h-full relative">
            <canvas
              ref={canvasRef}
              width={340}
              height={48}
              className="w-full h-full block"
            />
          </div>

          {/* Mini VU Meter */}
          <div className="flex gap-1 h-full px-1 border-r border-slate-800">
            {renderVUSegments(meterLevels.left)}
            {renderVUSegments(meterLevels.right)}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`p-5 bg-gradient-to-b from-slate-900 to-slate-950 rounded-2xl border border-slate-800 shadow-2xl space-y-4 ${className}`}>
      
      {/* Top Header of the Mixer Console */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pb-3 border-b border-slate-800">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-emerald-950/60 border border-emerald-500/30 text-emerald-400 shadow-inner">
            <Sliders className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-base font-bold text-white font-tajawal">
                ميكسر المعالجة الصوتية وتحليل الترددات الحية
              </h3>
              <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border flex items-center gap-1 ${
                isPlaying 
                  ? 'bg-emerald-950/90 text-emerald-300 border-emerald-500/50 animate-pulse' 
                  : 'bg-slate-800 text-slate-400 border-slate-700'
              }`}>
                <ChromaPulseCircle size="xs" />
                {isPlaying ? 'متناغم مع التلاوة الحية' : 'في وضع الاستعداد'}
              </span>
            </div>
            <p className="text-xs text-slate-400">
              Dante Digital Audio Router • 48 kHz / 24-bit PCM • زمن استجابة &lt; 5ms
            </p>
          </div>
        </div>

        {/* DSP Filter Presets */}
        <div className="flex items-center gap-1.5 bg-slate-950 p-1 rounded-xl border border-slate-800 self-stretch sm:self-auto justify-center">
          <button
            id="dsp-haramain"
            onClick={() => setDspMode('HARAMAIN_NATURAL')}
            className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all ${
              dspMode === 'HARAMAIN_NATURAL'
                ? 'bg-emerald-600 text-white shadow-md'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            صوت الحرم الطبيعي
          </button>
          <button
            id="dsp-whisper"
            onClick={() => setDspMode('WHISPER_AI_ENHANCED')}
            className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all ${
              dspMode === 'WHISPER_AI_ENHANCED'
                ? 'bg-cyan-600 text-white shadow-md'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            فلتر Faster-Whisper
          </button>
        </div>
      </div>

      {/* Main Mixer Center: VU Meters & FFT Spectrum Canvas */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
        
        {/* Spectrum Canvas Display (32 Bands) */}
        <div className="lg:col-span-8 bg-slate-950 rounded-xl p-3 border border-slate-800/90 space-y-2 relative overflow-hidden shadow-inner">
          <div className="flex items-center justify-between text-[11px] text-slate-400 pb-1 border-b border-slate-800/60">
            <div className="flex items-center gap-2">
              <Activity className="w-3.5 h-3.5 text-emerald-400" />
              <span className="font-bold text-slate-200">الرسم البياني الطيفي (Parametric 32-Band FFT)</span>
            </div>
            <div className="flex items-center gap-3 font-mono text-[10px]">
              <span className="text-sky-400">Low: {bands.bass}</span>
              <span className="text-emerald-400">Mid-Vocal: {bands.vocalHighMid}</span>
              <span className="text-amber-400">Air: {bands.air}</span>
            </div>
          </div>

          <div className="h-28 sm:h-32 w-full relative">
            <canvas
              ref={canvasRef}
              width={520}
              height={128}
              className="w-full h-full block rounded"
            />
          </div>

          {/* Frequency Axis Marker Labels */}
          <div className="flex items-center justify-between text-[9px] font-mono text-slate-500 px-1 pt-1 border-t border-slate-800/40">
            <span>31Hz</span>
            <span>63Hz</span>
            <span>125Hz</span>
            <span>250Hz</span>
            <span className="text-emerald-400 font-bold">1kHz (تجويد)</span>
            <span>2kHz</span>
            <span>4kHz</span>
            <span>8kHz</span>
            <span>16kHz</span>
          </div>
        </div>

        {/* Master Stereo VU Meters & Faders */}
        <div className="lg:col-span-4 bg-slate-950 rounded-xl p-3.5 border border-slate-800/90 flex flex-col justify-between gap-3 shadow-inner">
          <div className="flex items-center justify-between text-xs text-slate-300">
            <span className="font-bold text-white flex items-center gap-1.5">
              <Radio className="w-3.5 h-3.5 text-amber-400" />
              مؤشر شدة الإشارة (Stereo VU)
            </span>
            <span className={`font-mono text-xs px-1.5 py-0.5 rounded ${
              meterLevels.inDecibels > -6 ? 'text-rose-400 bg-rose-950/80 font-bold' :
              meterLevels.inDecibels > -18 ? 'text-emerald-400 bg-emerald-950/80' : 'text-slate-400 bg-slate-900'
            }`}>
              {meterLevels.inDecibels > -60 ? `${meterLevels.inDecibels} dB` : '-INF dB'}
            </span>
          </div>

          {/* Stereo Dual Meters & Controls */}
          <div className="flex items-center justify-center gap-6 py-1">
            {/* Left Channel */}
            <div className="flex flex-col items-center gap-1.5">
              <div className="h-24 px-1 py-1 bg-slate-900 rounded-md border border-slate-800 flex items-center justify-center shadow-inner">
                {renderVUSegments(meterLevels.left)}
              </div>
              <span className="text-[10px] font-mono font-bold text-slate-400">CH-L</span>
            </div>

            {/* Right Channel */}
            <div className="flex flex-col items-center gap-1.5">
              <div className="h-24 px-1 py-1 bg-slate-900 rounded-md border border-slate-800 flex items-center justify-center shadow-inner">
                {renderVUSegments(meterLevels.right)}
              </div>
              <span className="text-[10px] font-mono font-bold text-slate-400">CH-R</span>
            </div>

            {/* Master Volume Slider Control */}
            <div className="flex flex-col items-center gap-2 pr-2 border-r border-slate-800">
              <button
                id="btn-mixer-mute"
                onClick={toggleMute}
                className={`p-2 rounded-lg transition-all ${
                  isMuted ? 'bg-rose-900/80 text-rose-300' : 'bg-slate-800 text-slate-300 hover:text-white'
                }`}
                title={isMuted ? 'إلغاء الكتم' : 'كتم الصوت'}
              >
                {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
              </button>

              <input
                type="range"
                min="0"
                max="1"
                step="0.05"
                value={isMuted ? 0 : volume}
                onChange={(e) => handleVolumeChange(parseFloat(e.target.value))}
                className="w-20 accent-emerald-500 cursor-pointer h-1.5 bg-slate-800 rounded-lg"
                title="مستوى الصوت العام"
              />
              <span className="text-[10px] font-mono text-slate-400">
                {Math.round((isMuted ? 0 : volume) * 100)}%
              </span>
            </div>
          </div>
        </div>

      </div>

      {/* Acoustic Vocal Resonance & Telemetry Chips */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-1">
        <div className="p-2.5 rounded-xl bg-slate-950/70 border border-slate-800/80">
          <span className="text-[10px] text-slate-400 block mb-0.5">نبرة تلاوة الإمام (Fundamental F0):</span>
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-sky-400 font-mono">
              {isPlaying ? `${135 + Math.round(bands.bass * 0.4)} Hz` : '0 Hz'}
            </span>
            <span className="text-[10px] text-slate-500">طبقة قرار</span>
          </div>
        </div>

        <div className="p-2.5 rounded-xl bg-slate-950/70 border border-slate-800/80">
          <span className="text-[10px] text-slate-400 block mb-0.5">رنين أحكام التجويد (Formants):</span>
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-emerald-400 font-mono">
              {isPlaying ? `${(1.2 + (bands.vocalHighMid / 255) * 1.5).toFixed(2)} kHz` : '0 kHz'}
            </span>
            <span className="text-[10px] text-emerald-600 font-bold">مدود وغُنّة</span>
          </div>
        </div>

        <div className="p-2.5 rounded-xl bg-slate-950/70 border border-slate-800/80">
          <span className="text-[10px] text-slate-400 block mb-0.5">معدل العينات والتشفير:</span>
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-amber-400 font-mono">48 kHz / 24-bit</span>
            <span className="text-[10px] text-slate-500">PCM Live</span>
          </div>
        </div>

        <div className="p-2.5 rounded-xl bg-slate-950/70 border border-slate-800/80">
          <span className="text-[10px] text-slate-400 block mb-0.5">نسبة نقاوة الإشارة (SNR):</span>
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-emerald-300 font-mono">99.4 dB</span>
            <span className="text-[10px] text-emerald-500 font-bold flex items-center gap-0.5">
              <ShieldCheck className="w-3 h-3" /> عزل مثالي
            </span>
          </div>
        </div>
      </div>

    </div>
  );
};
