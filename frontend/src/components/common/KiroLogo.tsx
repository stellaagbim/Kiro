interface KiroLogoProps {
  size?: number;
  showText?: boolean;
  textSize?: string;
  className?: string;
}

export function KiroLogo({ size = 28, showText = false, textSize = 'text-xl', className = '' }: KiroLogoProps) {
  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <svg
        width={size}
        height={size}
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="flex-shrink-0"
      >
        <defs>
          <linearGradient id="kiro-iris" x1="4" y1="4" x2="28" y2="28" gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor="#8b5cf6" />
            <stop offset=".5" stopColor="#a78bfa" />
            <stop offset="1" stopColor="#ec4899" />
          </linearGradient>
        </defs>
        {/* Eye / lens outer shape */}
        <path
          d="M2 16C2 16 8 5 16 5C24 5 30 16 30 16C30 16 24 27 16 27C8 27 2 16 2 16Z"
          fill="url(#kiro-iris)"
          fillOpacity=".12"
          stroke="url(#kiro-iris)"
          strokeWidth="1.5"
        />
        {/* Inner ring */}
        <circle cx="16" cy="16" r="7" stroke="url(#kiro-iris)" strokeWidth="1.5" fill="none" />
        {/* Pupil */}
        <circle cx="16" cy="16" r="3.5" fill="url(#kiro-iris)" />
        {/* Light catch */}
        <circle cx="18" cy="14" r="1.2" fill="white" opacity=".85" />
      </svg>
      {showText && (
        <span className={`font-display font-bold ${textSize} tracking-tight bg-gradient-to-r from-violet-400 via-purple-300 to-pink-400 bg-clip-text text-transparent`}>
          Kiro
        </span>
      )}
    </div>
  );
}
