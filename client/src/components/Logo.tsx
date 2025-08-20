import React from 'react';

interface LogoProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  variant?: 'full' | 'icon' | 'text';
  className?: string;
}

const Logo: React.FC<LogoProps> = ({ 
  size = 'md', 
  variant = 'full', 
  className = '' 
}) => {
  const sizeClasses = {
    sm: 'h-8',
    md: 'h-12',
    lg: 'h-16',
    xl: 'h-24'
  };

  const textSizeClasses = {
    sm: 'text-lg',
    md: 'text-2xl',
    lg: 'text-3xl',
    xl: 'text-4xl'
  };

  if (variant === 'text') {
    return (
      <div className={`flex flex-col items-start font-bold text-primary logo-container ${className}`}>
        <span className={`${textSizeClasses[size]} font-arabic leading-tight text-primary`}>
          مؤسسة رؤية
        </span>
        <span className={`text-sm font-arabic text-secondary leading-tight opacity-90`}>
          للطباعة والنشر
        </span>
      </div>
    );
  }

  if (variant === 'icon') {
    return (
      <div className={`flex items-center justify-center logo-container ${className}`}>
        <img 
          src="/images/logos/logo.png" 
          alt="مؤسسة رؤية" 
          className={`${sizeClasses[size]} w-auto object-contain`}
          onError={(e) => {
            // Fallback to text logo if image not found
            const target = e.target as HTMLImageElement;
            target.style.display = 'none';
            target.parentElement!.innerHTML = `
              <div class="logo-fallback ${sizeClasses[size]} w-${sizeClasses[size]}">
                رؤية
              </div>
            `;
          }}
        />
      </div>
    );
  }

  // Full logo (default)
  return (
    <div className={`flex items-center logo-container ${className}`}>
      <img 
        src="/images/logos/logo.png" 
        alt="مؤسسة رؤية للطباعة والنشر" 
        className={`${sizeClasses[size]} w-auto object-contain`}
        onError={(e) => {
          // Fallback to text + icon if image not found
          const target = e.target as HTMLImageElement;
          target.style.display = 'none';
          target.parentElement!.innerHTML = `
            <div class="flex items-center">
              <div class="logo-fallback ${sizeClasses[size]} w-${sizeClasses[size]} ml-3">
                رؤية
              </div>
              <div class="flex flex-col">
                <span class="font-bold text-primary ${textSizeClasses[size]} font-arabic leading-tight">مؤسسة رؤية</span>
                <span class="text-secondary text-sm font-arabic opacity-90">للطباعة والنشر</span>
              </div>
            </div>
          `;
        }}
      />
    </div>
  );
};

export default Logo;