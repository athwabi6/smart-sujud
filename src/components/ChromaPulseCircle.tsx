import React from 'react';

interface ChromaPulseCircleProps {
  size?: 'xs' | 'sm' | 'md' | 'lg';
  className?: string;
}

export const ChromaPulseCircle: React.FC<ChromaPulseCircleProps> = ({
  size = 'sm',
  className = ''
}) => {
  const sizeMap = {
    xs: 'w-2 h-2',
    sm: 'w-3 h-3',
    md: 'w-4 h-4',
    lg: 'w-5 h-5'
  };

  const currentSize = sizeMap[size];

  return (
    <span className={`relative inline-flex items-center justify-center shrink-0 ${currentSize} ${className}`}>
      {/* Zooming ping wave */}
      <span className="absolute -inset-0.5 rounded-full animate-ping opacity-75 bg-emerald-400" />
      {/* Dynamic color-changing zoom-pulsing core */}
      <span className={`w-full h-full rounded-full animate-color-zoom border border-white/60 shadow-md`} />
      {/* Center sharp light bead */}
      <span className="absolute w-1/3 h-1/3 rounded-full bg-white/90 shadow-sm pointer-events-none" />
    </span>
  );
};
