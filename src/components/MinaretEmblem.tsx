import React from 'react';

interface MinaretEmblemProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}

export const MinaretEmblem: React.FC<MinaretEmblemProps> = ({ 
  className = '',
  size = 'md'
}) => {
  const getDims = () => {
    switch (size) {
      case 'sm':
        return 'w-9 h-9';
      case 'lg':
        return 'w-14 h-14';
      case 'md':
      default:
        return 'w-11 h-11';
    }
  };

  return (
    <div 
      className={`relative flex items-center justify-center rounded-xl bg-gradient-to-b from-slate-900 via-emerald-950/90 to-slate-950 border border-emerald-500/40 shadow-lg shadow-emerald-950/80 shrink-0 group ${getDims()} ${className}`}
      title="منارات الحرم المكي الشريف"
    >
      {/* Ambient Pulse Glow */}
      <div className="absolute inset-0 rounded-xl bg-emerald-500/10 group-hover:bg-emerald-500/20 transition-all pointer-events-none" />

      {/* Crafted Islamic Minaret Vector SVG */}
      <svg 
        viewBox="0 0 48 48" 
        className="w-7 h-7 text-emerald-400 select-none drop-shadow-[0_0_8px_rgba(16,185,129,0.5)]"
        fill="none" 
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient id="minaretGold" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FDE68A" />
            <stop offset="50%" stopColor="#F59E0B" />
            <stop offset="100%" stopColor="#D97706" />
          </linearGradient>
          <linearGradient id="minaretEmerald" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#6EE7B7" />
            <stop offset="100%" stopColor="#10B981" />
          </linearGradient>
        </defs>

        {/* 1. Crescent Finial (الهلال الذهبي أعلى المئذنة) */}
        <path 
          d="M24 4 C23 4, 21.8 4.8, 21.8 6 C21.8 7.2, 23 8, 24 8 C23.2 7.5, 23 6.5, 23.5 5.8 C24 5.2, 24.8 5, 25.2 5.2 C24.8 4.5, 24.4 4, 24 4 Z" 
          fill="url(#minaretGold)" 
        />
        <circle cx="24" cy="8.5" r="1" fill="url(#minaretGold)" />

        {/* 2. Top Conical Spire (القبة المخروطية) */}
        <path 
          d="M24 9.5 L20.5 16.5 H27.5 L24 9.5 Z" 
          fill="url(#minaretGold)" 
        />

        {/* 3. Upper Pavilion Gallery (شرفة المؤذن العلوية) */}
        <path 
          d="M19 16.5 H29 V18.5 H19 V16.5 Z" 
          fill="#34D399" 
        />
        <rect x="21" y="18.5" width="6" height="5" rx="0.5" fill="url(#minaretEmerald)" />
        {/* Arched Light Apertures */}
        <path d="M22.5 21 C22.5 19.8, 23.5 19.8, 23.5 21 V23.5 H22.5 V21 Z" fill="#022C22" />
        <path d="M24.5 21 C24.5 19.8, 25.5 19.8, 25.5 21 V23.5 H24.5 V21 Z" fill="#022C22" />

        {/* 4. Middle Balcony / Muqarnas Corbel (الشرفة الوسطى ذات المقرنصات) */}
        <path 
          d="M17.5 23.5 H30.5 L29 26 H19 L17.5 23.5 Z" 
          fill="url(#minaretGold)" 
        />

        {/* 5. Main Octagonal Shaft (بدن المئذنة الرئيسي المزخرف) */}
        <path 
          d="M19.5 26 L20 37 H28 L28.5 26 H19.5 Z" 
          fill="url(#minaretEmerald)" 
        />
        {/* Architectural relief lines */}
        <line x1="24" y1="27" x2="24" y2="36" stroke="#047857" strokeWidth="1" strokeDasharray="1.5 1.5" />
        <line x1="22" y1="29" x2="22" y2="34" stroke="#A7F3D0" strokeWidth="0.75" />
        <line x1="26" y1="29" x2="26" y2="34" stroke="#A7F3D0" strokeWidth="0.75" />

        {/* 6. Lower Base Plinth (قاعدة المئذنة الحجرية المتينة) */}
        <path 
          d="M16 37 H32 V40 H16 V37 Z" 
          fill="url(#minaretGold)" 
        />
        <path 
          d="M14 40 H34 V43 H14 V40 Z" 
          fill="#059669" 
        />
      </svg>

      {/* Live Telemetry / Dynamic Graphic Chart Indicator */}
      <div 
        className="absolute -bottom-1 -right-1 px-1 py-0.5 rounded-md bg-slate-900/95 border border-emerald-500/50 shadow-md flex items-end gap-0.5 h-3.5"
        title="مؤشر تدفق البيانات والإشارات الحية"
      >
        <span className="w-0.5 bg-emerald-400 rounded-full animate-pulse h-2" />
        <span className="w-0.5 bg-emerald-300 rounded-full animate-[bounce_1.2s_infinite_200ms] h-3" />
        <span className="w-0.5 bg-teal-300 rounded-full animate-[bounce_1s_infinite_400ms] h-1.5" />
        <span className="w-0.5 bg-emerald-400 rounded-full animate-pulse h-2.5" />
      </div>
    </div>
  );
};
