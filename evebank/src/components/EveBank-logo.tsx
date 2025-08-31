import React from 'react';

interface EveBankLogoProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showText?: boolean;
}

const EveBankLogo: React.FC<EveBankLogoProps> = ({ 
  className = '', 
  size = 'md', 
  showText = true 
}) => {
  const sizeClasses = {
    sm: 'h-6 w-6',
    md: 'h-10 w-10',
    lg: 'h-16 w-16',
    xl: 'h-24 w-24'
  };

  const textSizeClasses = {
    sm: 'text-sm',
    md: 'text-xl',
    lg: 'text-2xl',
    xl: 'text-4xl'
  };

  return (
    <div className={`flex items-center space-x-3 ${className}`}>
      <div className={`${sizeClasses[size]} relative flex items-center justify-center`}>
        <img 
          src="/evebank_logo_4.svg" 
          alt="EveBank Logo" 
          className={`${sizeClasses[size]} object-contain drop-shadow-lg`}
          onError={(e) => {
            // Fallback to text logo if SVG fails to load
            const target = e.target as HTMLImageElement;
            target.style.display = 'none';
            target.nextElementSibling?.classList.remove('hidden');
          }}
        />
        {/* Fallback logo */}
        <div className={`${sizeClasses[size]} bg-gradient-to-br from-blue-600 to-blue-700 rounded-full flex items-center justify-center shadow-gold-glow hidden`}>
          <span className={`${textSizeClasses[size]} font-bold text-white`}>E</span>
        </div>
      </div>
      {showText && (
        <div>
          <h1 className={`${textSizeClasses[size]} font-bold text-white drop-shadow-sm`}>EveBank</h1>
          <p className="text-xs text-primary-100 hidden sm:block">Premium Banking</p>
        </div>
      )}
    </div>
  );
};

export default EveBankLogo;