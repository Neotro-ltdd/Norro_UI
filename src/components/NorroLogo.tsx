import React from 'react';

export type LogoConcept = 'A' | 'B' | 'C';

interface NorroLogoProps {
  concept?: LogoConcept;
  showWordmark?: boolean;
  className?: string;
}

export const NorroLogo: React.FC<NorroLogoProps> = ({
  concept = 'A',
  showWordmark = true,
  className = '',
}) => {
  return (
    <div className={`inline-flex items-center gap-2.5 ${className}`}>
      {concept === 'A' && (
        <svg viewBox="0 0 40 40" className="w-9 h-9 shrink-0" fill="none" aria-label="Norro QS Concept A">
          <rect width="40" height="40" rx="10" fill="#16382B" />
          <path d="M12 29V11M28 29V11M12 11L28 29" stroke="#FFFFFF" strokeWidth="2.75" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="12" cy="11" r="2.2" fill="#10B981" />
          <circle cx="28" cy="29" r="2.2" fill="#10B981" />
        </svg>
      )}

      {concept === 'B' && (
        <svg viewBox="0 0 40 40" className="w-9 h-9 shrink-0" fill="none" aria-label="Norro QS Concept B">
          <rect width="40" height="40" rx="10" fill="#12261E" />
          <rect x="8" y="8" width="24" height="24" rx="4" stroke="#10B981" strokeWidth="2" />
          <path d="M14 26V14L26 26V14" stroke="#FFFFFF" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )}

      {concept === 'C' && (
        <svg viewBox="0 0 40 40" className="w-9 h-9 shrink-0" fill="none" aria-label="Norro QS Concept C">
          <rect width="40" height="40" rx="10" fill="#16382B" />
          <path d="M11 28V12L25 28H11Z" stroke="#10B981" strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M28 12V28" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" />
        </svg>
      )}

      {showWordmark && (
        <span className="text-xl font-bold tracking-tight text-[#12261E]">
          Norro <span className="text-[#10B981]">QS</span>
        </span>
      )}
    </div>
  );
};
