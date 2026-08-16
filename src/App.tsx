import React, { useState } from 'react';
import { Navbar } from './components/Navbar';
import { HaramainSimulation } from './components/HaramainSimulation';
import { ExecutivePresentation } from './components/ExecutivePresentation';
import { VersesDatabase } from './components/VersesDatabase';
import { ArchitecturePipeline } from './components/ArchitecturePipeline';
import { ScadaControlRoom } from './components/ScadaControlRoom';
import { CinematicVideoMode } from './components/CinematicVideoMode';
import { SystemTab, SujudVerse, LogEntry } from './types';
import { SUJUD_VERSES } from './data/sujudVerses';
import { Shield, Compass, Heart } from 'lucide-react';

export default function App() {
  const [activeTab, setActiveTab] = useState<SystemTab>('simulation');
  const [selectedVerseForSimulation, setSelectedVerseForSimulation] = useState<SujudVerse>(SUJUD_VERSES[0]);
  const [isEmergencyActive, setIsEmergencyActive] = useState<boolean>(false);

  // SCADA event log stream
  const [logs, setLogs] = useState<LogEntry[]>([
    {
      id: 'log-1',
      timestamp: '14:20:01.120',
      type: 'INFO',
      source: 'Dante XLR Router',
      message: 'تم استقبال إشارة الصوت من مكسر الحرم المكي المركزي بنقاء SNR 94.6dB'
    },
    {
      id: 'log-2',
      timestamp: '14:20:01.440',
      type: 'AI_TRIGGER',
      source: 'Faster-Whisper int8',
      message: 'جاهزية نموذج الاستدلال اللحظي مع مصفوفة الذاكرة الحية (Latency: 318ms)'
    },
    {
      id: 'log-3',
      timestamp: '14:20:01.500',
      type: 'PLC_COMMAND',
      source: 'Siemens S7-1500',
      message: 'اتصال نشط مع وحدات DALI-2 عبر منفذ Modbus TCP 502 في شبكة VLAN 502'
    },
    {
      id: 'log-4',
      timestamp: '14:20:01.620',
      type: 'SECURITY',
      source: 'Cisco Firepower',
      message: 'تأكيد العزل الشبكي (Air-Gap) وحظر كافة المنافذ غير المصرح بها'
    }
  ]);

  const handleAddLog = (type: string, message: string) => {
    const now = new Date();
    const timeStr = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}:${now.getSeconds().toString().padStart(2, '0')}.${now.getMilliseconds().toString().padStart(3, '0')}`;
    
    const newEntry: LogEntry = {
      id: `log-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      timestamp: timeStr,
      type: type as LogEntry['type'],
      source: 'System Engine',
      message
    };

    setLogs((prev) => [newEntry, ...prev.slice(0, 49)]);
  };

  const handleTriggerEmergencyStop = () => {
    setIsEmergencyActive((prev) => !prev);
    handleAddLog('SECURITY', isEmergencyActive ? 'إلغاء وضع الطوارئ واستئناف المنظومة' : 'تفعيل إيقاف الطوارئ اليدوي (Manual Killswitch) - تثبيت الإضاءة البيضاء');
  };

  const handleSelectVerseAndSimulate = (verse: SujudVerse) => {
    setSelectedVerseForSimulation(verse);
    setActiveTab('simulation');
    handleAddLog('INFO', `تحميل آية سورة ${verse.surahNameAr} في المحاكي التفاعلي`);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col justify-between selection:bg-emerald-600 selection:text-white bg-islamic-pattern font-sans">
      
      {/* Top Navigation */}
      <div>
        <Navbar
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          systemStatus={{
            aiEngine: true,
            plcConnected: true,
            daliLuminaires: 120000,
            latencyMs: 318
          }}
        />

        {/* Main Content Area */}
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {activeTab === 'simulation' && (
            <HaramainSimulation onLogEvent={handleAddLog} />
          )}

          {activeTab === 'presentation' && (
            <ExecutivePresentation />
          )}

          {activeTab === 'verses' && (
            <VersesDatabase onSelectAndSimulate={handleSelectVerseAndSimulate} />
          )}

          {activeTab === 'architecture' && (
            <ArchitecturePipeline />
          )}

          {activeTab === 'scada' && (
            <ScadaControlRoom
              logs={logs}
              onTriggerEmergencyStop={handleTriggerEmergencyStop}
              isEmergencyActive={isEmergencyActive}
            />
          )}

          {activeTab === 'cinematic' && (
            <CinematicVideoMode />
          )}
        </main>
      </div>

      {/* Footer */}
      <footer className="bg-slate-900/90 border-t border-slate-800 py-6 mt-12 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
            <strong className="text-slate-200">نظام نور السجدة الذكي</strong>
            <span>— الحرمين الشريفين | منظومة الذكاء والهندسة</span>
          </div>

          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1 text-slate-400">
              <Shield className="w-3.5 h-3.5 text-emerald-400" />
              <span>مراجعة شرعية وتشغيلية معتمدة</span>
            </span>
            <span className="text-slate-600">|</span>
            <span className="font-mono text-slate-500">Faster-Whisper (int8) &bull; Siemens S7-1500 PLC &bull; DALI/DMX RGBW</span>
          </div>
        </div>
      </footer>

    </div>
  );
}
