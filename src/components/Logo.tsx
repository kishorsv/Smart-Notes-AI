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
  showBadge = false,
  className = '',
  onClick,
}) => {
  const sizeMap = {
    sm: { container: 'w-7 h-7', icon: 'w-4 h-4', text: 'text-sm' },
    md: { container: 'w-9 h-9', icon: 'w-5 h-5', text: 'text-base' },
    lg: { container: 'w-11 h-11', icon: 'w-6 h-6', text: 'text-lg' },
    xl: { container: 'w-14 h-14', icon: 'w-8 h-8', text: 'text-2xl' },
  };

  const dim = sizeMap[size];

  const iconElement = (
    <div
      className={`relative ${dim.container} rounded-xl bg-gradient-to-br from-[#FBBF24] via-[#F59E0B] to-[#D97706] flex items-center justify-center text-[#0B1120] font-bold shadow-md shadow-[#F59E0B]/20 ring-1 ring-white/15 transition-transform duration-200 group-hover:scale-105 shrink-0 select-none overflow-hidden`}
    >
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(255,255,255,0.35)_0%,transparent_60%)] pointer-events-none" />

      <svg
        className={`${dim.icon} transition-transform duration-200 group-hover:rotate-3`}
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M7 6C7 4.89543 7.89543 4 9 4H19.5858C20.1163 4 20.6251 4.21071 21 4.58579L24.4142 8C24.7893 8.37489 25 8.8837 25 9.41421V26C25 27.1046 24.1046 28 23 28H9C7.89543 28 7 27.1046 7 26V6Z"
          fill="#0B1120"
        />
        <path
          d="M19 4V8.5C19 9.05228 19.4477 9.5 20 9.5H24.5L19 4Z"
          fill="#FBBF24"
          opacity="0.95"
        />
        <path
          d="M16 11C16 13.8 14.8 15 12 15C14.8 15 16 16.2 16 19C16 16.2 17.2 15 20 15C17.2 15 16 13.8 16 11Z"
          fill="#F59E0B"
        />
        <rect x="11" y="21" width="10" height="2" rx="1" fill="#F59E0B" />
        <rect x="11" y="24" width="6" height="1.5" rx="0.75" fill="#FBBF24" opacity="0.8" />
      </svg>
    </div>
  );

  if (!showText) {
    return iconElement;
  }

  const content = (
    <div className={`flex items-center gap-3 text-left group transition-all ${className}`}>
      {iconElement}
      <div className="flex items-center gap-2 min-w-0">
        <span className={`font-display font-bold ${dim.text} tracking-tight text-slate-900 dark:text-[#F8FAFC] group-hover:text-[#D97706] dark:group-hover:text-[#FBBF24] transition-colors whitespace-nowrap shrink-0`}>
          Smart Notes AI
        </span>
        {showBadge && (
          <span className="text-[11px] font-medium text-[#D97706] dark:text-[#F59E0B] whitespace-nowrap shrink-0">
            Pro
          </span>
        )}
      </div>
    </div>
  );

  if (onClick) {
    return (
      <button type="button" onClick={onClick} className="cursor-pointer text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F59E0B] rounded-xl">
        {content}
      </button>
    );
  }

  return content;
};

export default Logo;
