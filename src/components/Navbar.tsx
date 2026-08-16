import React from 'react';
import { 
  Tv2, 
  BookOpen, 
  Sliders, 
  GitBranch, 
  PlayCircle, 
  Activity, 
  Cpu, 
  Zap, 
  ShieldCheck 
} from 'lucide-react';
import { SystemTab } from '../types';
import { MinaretEmblem } from './MinaretEmblem';

interface NavbarProps {
  activeTab: SystemTab;
  setActiveTab: (tab: SystemTab) => void;
  systemStatus: {
    aiEngine: boolean;
    plcConnected: boolean;
    daliLuminaires: number;
    latencyMs: number;
  };
}

export const Navbar: React.FC<NavbarProps> = ({ activeTab, setActiveTab, systemStatus }) => {
  return (
    <header className="bg-slate-900/90 backdrop-blur-md border-b border-emerald-900/40 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-18 py-2">
          
          {/* Logo & Project Title */}
          <div className="flex items-center space-x-3 space-x-reverse">
            <MinaretEmblem />
            
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-bold tracking-tight text-white font-tajawal flex items-center gap-1.5">
                  نظام نور السجدة الذكي
                  <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-900/70 text-emerald-300 border border-emerald-700/50 font-normal">
                    الحرم المكي الشريف
                  </span>
                </h1>
              </div>
              <p className="text-xs text-slate-400 font-cairo">
                منظومة الاستجابة الضوئية لسجود التلاوة بالذكاء الاصطناعي وهندسة SCADA
              </p>
            </div>
          </div>

          {/* Quick System Telemetry Pills */}
          <div className="hidden lg:flex items-center space-x-3 space-x-reverse text-xs">
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-800/80 border border-slate-700 text-slate-300">
              <Cpu className="w-3.5 h-3.5 text-cyan-400" />
              <span>Faster-Whisper Edge:</span>
              <span className="text-emerald-400 font-mono font-bold">{systemStatus.latencyMs}ms</span>
            </div>
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-800/80 border border-slate-700 text-slate-300">
              <Zap className="w-3.5 h-3.5 text-amber-400" />
              <span>Siemens PLC S7-1500:</span>
              <span className="text-emerald-400 font-bold">متصل</span>
            </div>
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-800/80 border border-slate-700 text-slate-300">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              <span>Air-Gap VLAN 502:</span>
              <span className="text-emerald-400 font-bold">آمن</span>
            </div>
          </div>

          {/* Navigation Tabs */}
          <nav className="flex items-center gap-1 bg-slate-950/70 p-1 rounded-xl border border-slate-800 overflow-x-auto max-w-full no-scrollbar">
            <button
              id="tab-simulation"
              onClick={() => setActiveTab('simulation')}
              className={`flex items-center gap-2 px-3 py-2 rounded-lg text-xs md:text-sm font-semibold transition-all duration-200 shrink-0 ${
                activeTab === 'simulation'
                  ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-700/30'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
              }`}
            >
              <Activity className="w-4 h-4" />
              <span>المحاكاة الحية</span>
            </button>

            <button
              id="tab-presentation"
              onClick={() => setActiveTab('presentation')}
              className={`flex items-center gap-2 px-3 py-2 rounded-lg text-xs md:text-sm font-semibold transition-all duration-200 shrink-0 ${
                activeTab === 'presentation'
                  ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-700/30'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
              }`}
            >
              <Tv2 className="w-4 h-4" />
              <span>العرض التنفيذي</span>
            </button>

            <button
              id="tab-verses"
              onClick={() => setActiveTab('verses')}
              className={`flex items-center gap-2 px-3 py-2 rounded-lg text-xs md:text-sm font-semibold transition-all duration-200 shrink-0 ${
                activeTab === 'verses'
                  ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-700/30'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
              }`}
            >
              <BookOpen className="w-4 h-4" />
              <span>آيات السجود</span>
            </button>

            <button
              id="tab-architecture"
              onClick={() => setActiveTab('architecture')}
              className={`hidden sm:flex items-center gap-2 px-3 py-2 rounded-lg text-xs md:text-sm font-semibold transition-all duration-200 shrink-0 ${
                activeTab === 'architecture'
                  ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-700/30'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
              }`}
            >
              <GitBranch className="w-4 h-4" />
              <span>المخطط الهندسي</span>
            </button>

            <button
              id="tab-scada"
              onClick={() => setActiveTab('scada')}
              className={`hidden sm:flex items-center gap-2 px-3 py-2 rounded-lg text-xs md:text-sm font-semibold transition-all duration-200 shrink-0 ${
                activeTab === 'scada'
                  ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-700/30'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
              }`}
            >
              <Sliders className="w-4 h-4" />
              <span>غرفة SCADA</span>
            </button>

            <button
              id="tab-cinematic"
              onClick={() => setActiveTab('cinematic')}
              className={`flex items-center gap-2 px-3 py-2 rounded-lg text-xs md:text-sm font-semibold transition-all duration-200 shrink-0 ${
                activeTab === 'cinematic'
                  ? 'bg-amber-600 text-white shadow-lg shadow-amber-700/30'
                  : 'text-amber-400/90 hover:text-amber-200 hover:bg-slate-800/60'
              }`}
            >
              <PlayCircle className="w-4 h-4" />
              <span>العرض المرئي</span>
            </button>
          </nav>
        </div>
      </div>
    </header>
  );
};
