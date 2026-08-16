import React, { useState, useEffect } from 'react';
import { 
  Sliders, 
  Activity, 
  Cpu, 
  ShieldCheck, 
  Zap, 
  Radio, 
  AlertOctagon, 
  Server, 
  RefreshCw, 
  Terminal, 
  Flame, 
  Lock,
  WifiOff
} from 'lucide-react';
import { LogEntry, ScadaMetric } from '../types';

interface ScadaControlRoomProps {
  logs: LogEntry[];
  onTriggerEmergencyStop: () => void;
  isEmergencyActive: boolean;
}

export const ScadaControlRoom: React.FC<ScadaControlRoomProps> = ({ 
  logs, 
  onTriggerEmergencyStop,
  isEmergencyActive
}) => {
  const [heartbeatActive, setHeartbeatActive] = useState<boolean>(true);
  const [failSafeMode, setFailSafeMode] = useState<'AUTO' | 'FORCE_WHITE' | 'TEST_RGB'>('AUTO');
  const [selectedFilter, setSelectedFilter] = useState<string>('ALL');

  // Simulated live telemetry metrics
  const [metrics, setMetrics] = useState<ScadaMetric[]>([
    {
      name: 'زمن استجابة الذكاء الاصطناعي (Edge Inference)',
      value: 318,
      unit: 'ms',
      status: 'normal',
      trend: 'stable',
      description: 'زمن تحويل الصوت إلى نص ومطابقة سجدة التلاوة في Faster-Whisper'
    },
    {
      name: 'نسبة نقاء الصوت (SNR XLR Balanced)',
      value: 94.6,
      unit: 'dB',
      status: 'normal',
      trend: 'up',
      description: 'مستوى استقرار ونقاء الإشارة القادمة من شبكة دانتي (Dante Audio)'
    },
    {
      name: 'حالة التحكم المنطقي (Siemens S7-1500 PLC)',
      value: 'RUN / OK',
      unit: '',
      status: 'normal',
      trend: 'stable',
      description: 'اتصال مستمر عبر بروتوكول Modbus TCP بمنفذ 502'
    },
    {
      name: 'كشافات الإضاءة النشطة (DALI / DMX)',
      value: 120000,
      unit: 'وحدة',
      status: 'normal',
      trend: 'stable',
      description: 'كافة قطاعات صحن المطاف والتوسعات والأروقة جاهزة'
    },
    {
      name: 'درجة حرارة خادم الحافة (Fanless Advantech)',
      value: 41.8,
      unit: '°C',
      status: 'normal',
      trend: 'stable',
      description: 'هيكل مصفح مضاد للغبار والحرارة العالية يعمل 24/7'
    },
    {
      name: 'نبض الأمان اللحظي (Watchdog Heartbeat)',
      value: '1.0',
      unit: 'sec',
      status: 'normal',
      trend: 'stable',
      description: 'إشارة تحقق دورية؛ في حال انقطاعها يعود النظام تلقائياً للأبيض'
    }
  ]);

  // Periodic heartbeat animation
  useEffect(() => {
    const timer = setInterval(() => {
      setHeartbeatActive((prev) => !prev);
      setMetrics((prev) =>
        prev.map((m) => {
          if (m.name.includes('زمن استجابة')) {
            const jitter = Math.floor(Math.random() * 15) - 7;
            return { ...m, value: Math.max(290, 318 + jitter) };
          }
          if (m.name.includes('نسبة نقاء')) {
            const jitter = (Math.random() * 0.4 - 0.2).toFixed(1);
            return { ...m, value: +(94.6 + +jitter).toFixed(1) };
          }
          return m;
        })
      );
    }, 2000);
    return () => clearInterval(timer);
  }, []);

  const filteredLogs = logs.filter((log) => {
    if (selectedFilter === 'ALL') return true;
    return log.type === selectedFilter;
  });

  return (
    <div className="space-y-6">
      
      {/* Top Header & Emergency Bar */}
      <div className="bg-slate-900 p-6 rounded-2xl border border-slate-800 shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-3 py-0.5 rounded-full text-xs font-bold bg-cyan-500/10 text-cyan-400 border border-cyan-500/30 flex items-center gap-1.5">
              <Server className="w-3.5 h-3.5" />
              المركز الهندسي الذكي للقيادة والتحكم (SCADA Digital Twin)
            </span>
            <span className="text-xs text-slate-400 font-mono">Modbus TCP @ VLAN 502</span>
          </div>
          <h2 className="text-2xl font-bold text-white font-tajawal">
            لوحة المراقبة الهندسية والتحكم اللحظي بالحرم المكي
          </h2>
          <p className="text-sm text-slate-300 mt-1">
            متابعة فورية لاتصال خوادم Faster-Whisper Edge، وحدات تحكم Siemens PLC، وشبكة كشافات DALI المعمارية مع آليات الحماية والعزل التام.
          </p>
        </div>

        {/* Physical Emergency Kill Switch */}
        <div className="bg-slate-950 p-4 rounded-xl border border-rose-900/60 flex items-center gap-4 shrink-0">
          <div>
            <div className="text-xs font-bold text-rose-300 flex items-center gap-1.5">
              <AlertOctagon className="w-4 h-4 text-rose-400" />
              <span>مفتاح الطوارئ اليدوي (Manual Killswitch)</span>
            </div>
            <span className="text-[11px] text-slate-400">إلغاء التفعيل فورياً والعودة للأبيض</span>
          </div>

          <button
            id="btn-emergency-stop"
            onClick={onTriggerEmergencyStop}
            className={`px-4 py-2.5 rounded-xl font-bold text-xs flex items-center gap-2 transition-all shadow-lg ${
              isEmergencyActive
                ? 'bg-rose-600 text-white animate-pulse border border-rose-400'
                : 'bg-slate-800 hover:bg-rose-950 text-slate-300 hover:text-rose-200 border border-slate-700'
            }`}
          >
            <AlertOctagon className="w-4 h-4" />
            <span>{isEmergencyActive ? 'النظام معطل يدوياً' : 'تفعيل الإيقاف الطارئ'}</span>
          </button>
        </div>
      </div>

      {/* Realtime Metrics Gauges */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {metrics.map((metric, idx) => (
          <div
            key={idx}
            className="bg-slate-900/90 p-5 rounded-2xl border border-slate-800 shadow-lg flex flex-col justify-between space-y-3"
          >
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>{metric.name}</span>
              <span className={`w-2.5 h-2.5 rounded-full ${
                isEmergencyActive ? 'bg-rose-500' : 'bg-emerald-400 animate-ping'
              }`} />
            </div>

            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-bold font-mono text-white tracking-tight">
                {metric.value}
              </span>
              <span className="text-sm font-bold text-emerald-400">
                {metric.unit}
              </span>
            </div>

            <p className="text-[11px] text-slate-400 leading-relaxed pt-2 border-t border-slate-800">
              {metric.description}
            </p>
          </div>
        ))}
      </div>

      {/* Network Topology & SCADA Logs Split Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left: Air-Gap Security & Fail-Safe Architecture (5 Cols) */}
        <div className="lg:col-span-5 bg-slate-900 p-6 rounded-2xl border border-slate-800 shadow-xl space-y-5">
          <h3 className="text-base font-bold text-white font-tajawal flex items-center gap-2">
            <Lock className="w-4 h-4 text-emerald-400" />
            بنية الأمان المعزولة (Air-Gap Security)
          </h3>

          <div className="space-y-3 text-xs">
            
            {/* Air-Gap Badge */}
            <div className="p-3.5 rounded-xl bg-slate-950 border border-emerald-500/40 text-slate-300 space-y-1">
              <div className="flex items-center justify-between font-bold text-emerald-300">
                <span className="flex items-center gap-1.5">
                  <WifiOff className="w-4 h-4 text-emerald-400" />
                  العزل التام عن الإنترنت العام
                </span>
                <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-950 border border-emerald-700">
                  AIR-GAPPED
                </span>
              </div>
              <p className="text-[11px] text-slate-400 leading-relaxed">
                النظام يعمل داخل شبكة صناعية محلية خاصة (Dedicated Industrial VLAN) دون أي اتصال خارجي.
              </p>
            </div>

            {/* Whitelisted Port */}
            <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 text-slate-300 space-y-1">
              <div className="flex items-center justify-between font-bold text-slate-200">
                <span>جدار الحماية الصناعي (Cisco Firepower)</span>
                <span className="text-[10px] font-mono text-cyan-400 bg-slate-900 px-2 py-0.5 rounded border border-slate-700">
                  Port 502 ONLY
                </span>
              </div>
              <p className="text-[11px] text-slate-400 leading-relaxed">
                حظر تام لكافة البروتوكولات غير المصرح بها والسماح فقط بحزم Modbus الموثقة والمشفرة.
              </p>
            </div>

            {/* Hot-Standby Server */}
            <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 text-slate-300 space-y-1">
              <div className="flex items-center justify-between font-bold text-slate-200">
                <span>خادم الاستعداد الساخن (Hot-Standby Node)</span>
                <span className="text-[10px] font-bold text-emerald-400 bg-slate-900 px-2 py-0.5 rounded border border-slate-700">
                  READY
                </span>
              </div>
              <p className="text-[11px] text-slate-400 leading-relaxed">
                خادم احتياطي متطابق يتولى المعالجة في أقل من 50ms في حال توقف الخادم الأساسي.
              </p>
            </div>

          </div>

          {/* Fail-Safe Mode Selector */}
          <div className="pt-4 border-t border-slate-800 space-y-2">
            <label className="text-xs font-bold text-slate-300 block">
              سياسة السلوك في حالات الطوارئ (Fail-Safe Protocol)
            </label>
            <div className="grid grid-cols-3 gap-2 text-xs">
              <button
                onClick={() => setFailSafeMode('AUTO')}
                className={`p-2 rounded-xl border text-center font-bold transition-all ${
                  failSafeMode === 'AUTO'
                    ? 'bg-emerald-600 text-white border-emerald-500 shadow-md'
                    : 'bg-slate-950 text-slate-400 border-slate-800'
                }`}
              >
                تلقائي آمن
              </button>
              <button
                onClick={() => setFailSafeMode('FORCE_WHITE')}
                className={`p-2 rounded-xl border text-center font-bold transition-all ${
                  failSafeMode === 'FORCE_WHITE'
                    ? 'bg-amber-600 text-white border-amber-500 shadow-md'
                    : 'bg-slate-950 text-slate-400 border-slate-800'
                }`}
              >
                تثبيت الأبيض
              </button>
              <button
                onClick={() => setFailSafeMode('TEST_RGB')}
                className={`p-2 rounded-xl border text-center font-bold transition-all ${
                  failSafeMode === 'TEST_RGB'
                    ? 'bg-cyan-600 text-white border-cyan-500 shadow-md'
                    : 'bg-slate-950 text-slate-400 border-slate-800'
                }`}
              >
                فحص الكشافات
              </button>
            </div>
          </div>

        </div>

        {/* Right: Live SCADA Event Log Stream (7 Cols) */}
        <div className="lg:col-span-7 bg-slate-900 p-6 rounded-2xl border border-slate-800 shadow-xl space-y-4 flex flex-col justify-between">
          
          <div>
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-base font-bold text-white font-tajawal flex items-center gap-2">
                <Terminal className="w-4 h-4 text-emerald-400" />
                سجل الأحداث البرمجية والتحكم اللحظي (Live Telemetry Logs)
              </h3>
              <span className="text-xs text-slate-400 font-mono">
                {filteredLogs.length} سجلات
              </span>
            </div>

            {/* Filter Pills */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-2">
              {['ALL', 'INFO', 'AI_TRIGGER', 'PLC_COMMAND', 'DALI_SCENE'].map((f) => (
                <button
                  key={f}
                  onClick={() => setSelectedFilter(f)}
                  className={`px-3 py-1 rounded-lg text-xs font-mono font-bold transition-all shrink-0 ${
                    selectedFilter === f
                      ? 'bg-emerald-600 text-white'
                      : 'bg-slate-950 text-slate-400 border border-slate-800 hover:bg-slate-800'
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>
          </div>

          {/* Log Window */}
          <div className="bg-slate-950 rounded-xl border border-slate-800 p-4 font-mono text-xs text-slate-300 max-h-96 overflow-y-auto space-y-2 select-text">
            {filteredLogs.length === 0 ? (
              <div className="text-center text-slate-500 py-8">
                لا توجد أحداث مسجلة في هذا التصنيف. ابدأ محاكاة التلاوة لعرض الأوامر اللحظية.
              </div>
            ) : (
              filteredLogs.map((log) => (
                <div
                  key={log.id}
                  className="flex items-start gap-2.5 pb-2 border-b border-slate-850 last:border-0"
                >
                  <span className="text-slate-500 shrink-0 text-[10px]">
                    {log.timestamp}
                  </span>
                  
                  <span className={`px-1.5 py-0.5 rounded text-[10px] font-bold shrink-0 ${
                    log.type === 'AI_TRIGGER'
                      ? 'bg-emerald-950 text-emerald-300 border border-emerald-700'
                      : log.type === 'PLC_COMMAND'
                      ? 'bg-cyan-950 text-cyan-300 border border-cyan-700'
                      : log.type === 'DALI_SCENE'
                      ? 'bg-amber-950 text-amber-300 border border-amber-700'
                      : 'bg-slate-900 text-slate-400 border border-slate-800'
                  }`}>
                    {log.type}
                  </span>

                  <span className="text-slate-200 break-words leading-relaxed">
                    {log.message}
                  </span>
                </div>
              ))
            )}
          </div>

        </div>

      </div>

    </div>
  );
};
