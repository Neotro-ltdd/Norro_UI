import React from 'react';

interface NorroLogoProps {
  showWordmark?: boolean;
  className?: string;
}

export const NorroLogo: React.FC<NorroLogoProps> = ({
  showWordmark = true,
  className = '',
}) => {
  return (
    <div className={`inline-flex items-center gap-2.5 ${className}`}>
      <img
        src="/norro-logo.svg"
        alt="Norro QS"
        className="w-9 h-9 rounded-xl shrink-0 shadow-sm"
      />
      {showWordmark && (
        <span className="text-xl font-bold tracking-tight text-[#12261E]">
          Norro <span className="text-[#10B981]">QS</span>
        </span>
      )}
    </div>
  );
};
