import React from 'react';

interface LogoProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showText?: boolean;
  showBadge?: boolean;
  className?: string;
  onClick?: () => void;
}

export const Logo: React.FC<LogoProps> = ({
  size = 'md',
  showText = false,
  showBadge = true,
  className = '',
  onClick,
}) => {
  // Dimensions for the icon container
  const sizeMap = {
    sm: { container: 'w-7 h-7', icon: 'w-4 h-4', text: 'text-xs', sub: 'text-[9px]' },
    md: { container: 'w-9 h-9', icon: 'w-5 h-5', text: 'text-sm sm:text-base', sub: 'text-[10px]' },
    lg: { container: 'w-11 h-11', icon: 'w-6 h-6', text: 'text-base sm:text-lg', sub: 'text-[11px]' },
    xl: { container: 'w-14 h-14', icon: 'w-8 h-8', text: 'text-xl sm:text-2xl', sub: 'text-xs' },
  };

  const dim = sizeMap[size];

  const iconElement = (
    <div
      className={`relative ${dim.container} rounded-2xl bg-gradient-to-br from-[#E2FF3B] via-[#D1FF00] to-[#AEE600] flex items-center justify-center text-black font-bold shadow-lg shadow-[#D1FF00]/20 ring-1 ring-white/20 transition-all duration-300 group-hover:scale-105 group-hover:shadow-[#D1FF00]/30 shrink-0 select-none overflow-hidden`}
    >
      {/* Background subtle micro-radial shimmer */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(255,255,255,0.45)_0%,transparent_60%)] pointer-events-none" />

      {/* Modern Smart Notes AI Bespoke Vector Emblem */}
      <svg
        className={`${dim.icon} text-black fill-current drop-shadow-[0_1px_1px_rgba(0,0,0,0.15)] transition-transform duration-300 group-hover:rotate-6`}
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Modern Folded Smart Note Sheet */}
        <path
          d="M7 6C7 4.89543 7.89543 4 9 4H19.5858C20.1163 4 20.6251 4.21071 21 4.58579L24.4142 8C24.7893 8.37489 25 8.8837 25 9.41421V26C25 27.1046 24.1046 28 23 28H9C7.89543 28 7 27.1046 7 26V6Z"
          fill="black"
        />

        {/* Origami Page Fold Notch (Top Right) */}
        <path
          d="M19 4V8.5C19 9.05228 19.4477 9.5 20 9.5H24.5L19 4Z"
          fill="#D1FF00"
          opacity="0.9"
        />

        {/* Neural Synapse Core: Central 4-point AI Intelligence Star */}
        <path
          d="M16 11C16 13.8 14.8 15 12 15C14.8 15 16 16.2 16 19C16 16.2 17.2 15 20 15C17.2 15 16 13.8 16 11Z"
          fill="#D1FF00"
        />

        {/* Dynamic Knowledge Wave / Note Lines */}
        <rect x="11" y="21" width="10" height="2" rx="1" fill="#D1FF00" />
        <rect x="11" y="24" width="6" height="1.5" rx="0.75" fill="#D1FF00" opacity="0.7" />
      </svg>
    </div>
  );

  if (!showText) {
    return iconElement;
  }

  const content = (
    <div className={`flex items-center gap-3 text-left group transition-all ${className}`}>
      {iconElement}
      <div className="min-w-0">
        <div className="flex items-center gap-2">
          <span className={`font-display font-bold ${dim.text} tracking-tight uppercase text-[#EDEDED] group-hover:text-[#D1FF00] transition-colors leading-tight`}>
            Smart Notes AI
          </span>
          {showBadge && (
            <span className="text-[10px] uppercase font-bold tracking-widest px-2 py-0.5 rounded-full text-[#D1FF00] bg-[#D1FF00]/10 border border-[#D1FF00]/40 shrink-0">
              PRO
            </span>
          )}
        </div>
        <p className={`${dim.sub} text-[#888888] uppercase tracking-widest font-mono hidden sm:block truncate mt-0.5`}>
          Bento Knowledge Engine
        </p>
      </div>
    </div>
  );

  if (onClick) {
    return (
      <button type="button" onClick={onClick} className="cursor-pointer text-left focus:outline-none">
        {content}
      </button>
    );
  }

  return content;
};

export default Logo;
