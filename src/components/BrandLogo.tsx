interface BrandLogoProps {
  variant?: 'dark' | 'light';
  className?: string;
}

export function BrandLogo({ variant = 'dark', className = '' }: BrandLogoProps) {
  const textColor = variant === 'light' ? 'text-[#FAF8F4]' : 'text-[#0F1E3A]';
  const accentColor = variant === 'light' ? '#DEC896' : '#B89550';
  const strokeColor = variant === 'light' ? '#FAF8F4' : '#0F1E3A';

  return (
    <span className={`inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 ${className}`}>
      <svg
        width="30"
        height="30"
        viewBox="0 0 36 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        {/* Outer diamond loom frame */}
        <path
          d="M18 3L33 18L18 33L3 18L18 3Z"
          stroke={accentColor}
          strokeWidth="1.5"
        />
        {/* Inner woven thread diamond */}
        <path
          d="M18 8.5L27.5 18L18 27.5L8.5 18L18 8.5Z"
          stroke={strokeColor}
          strokeWidth="1"
          strokeOpacity="0.65"
        />
        {/* Stylized woven loom warp & weft motif */}
        <path
          d="M18 11.5C20.6 14.3 21.8 16.4 21.8 18.6C21.8 20.9 20.1 22.8 18 22.8C15.9 22.8 14.2 20.9 14.2 18.6C14.2 16.4 15.4 14.3 18 11.5Z"
          stroke={accentColor}
          strokeWidth="1.4"
        />
        <line x1="12" y1="18" x2="24" y2="18" stroke={accentColor} strokeWidth="1.1" />
        <circle cx="18" cy="18.6" r="1.4" fill={accentColor} />
      </svg>
      <span
        className={`font-serif text-[20px] sm:text-[22px] font-semibold tracking-[0.06em] ${textColor}`}
      >
        Shama Textiles
      </span>
    </span>
  );
}
