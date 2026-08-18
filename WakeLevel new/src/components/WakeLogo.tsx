import React from 'react';

interface WakeLogoProps {
  className?: string;
  size?: number | string;
  variant?: 'white' | 'cyan' | 'original' | 'gradient';
  withBackground?: boolean;
}

/**
 * WakeLevel Authentic Logo Component
 * Exact reproduction of the reference icon:
 * Circular frame + Bold 'W' + Stylized Wave Crest + Wakeboarder in Action holding Handle
 */
export const WakeLogo: React.FC<WakeLogoProps> = ({
  className = 'w-10 h-10',
  size,
  variant = 'cyan',
  withBackground = false,
}) => {
  const customStyle = size
    ? { width: typeof size === 'number' ? `${size}px` : size, height: typeof size === 'number' ? `${size}px` : size }
    : undefined;

  return (
    <svg
      viewBox="0 0 200 200"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`${className} select-none transition-transform`}
      style={customStyle}
    >
      <defs>
        {/* Ocean Cyan to Lime Gradient for Modern Liquid look */}
        <linearGradient id="wakeLevelGradient" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#00F0FF" />
          <stop offset="50%" stopColor="#00D2FF" />
          <stop offset="100%" stopColor="#BFFF00" />
        </linearGradient>

        <linearGradient id="wakeLevelBgGradient" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#15647c" />
          <stop offset="100%" stopColor="#0e4152" />
        </linearGradient>
      </defs>

      {/* Optional Circular Petrol Blue Background (as in original reference) */}
      {withBackground && (
        <circle cx="100" cy="100" r="96" fill="url(#wakeLevelBgGradient)" />
      )}

      {/* Outer Thick Circular Ring Frame */}
      <circle
        cx="100"
        cy="100"
        r="88"
        stroke="currentColor"
        strokeWidth="11"
        className="opacity-95"
      />

      {/* 
        MAIN EMBLEM COMPOSITION:
        - Bold "W" with angular modern geometry
        - Left apex curves into a breaking barrel wave
      */}
      
      {/* Wave Crest & Left Wing of "W" */}
      <path
        d="M 36 73 
           C 42 59, 58 55, 68 62 
           C 77 68, 78 78, 72 85 
           C 66 91, 57 87, 59 79 
           C 60 74, 65 72, 68 74 
           C 62 70, 52 72, 48 81 
           C 43 92, 54 105, 63 115 
           L 77 166 
           L 100 102 
           L 123 166 
           L 164 78 
           L 142 78 
           L 115 137 
           L 96 86 
           L 81 127 
           L 69 94 
           C 61 74, 46 68, 36 73 Z"
        fill="currentColor"
      />

      {/* Stylized Right Leg of the "W" for Sharp Geometric Finish */}
      <path
        d="M 164 78 L 140 166 L 123 166 L 150 78 Z"
        fill="currentColor"
      />

      {/* 
        WAKEBOARDER SILHOUETTE
        Athletic posture riding the wave, holding tow handle (фал)
      */}

      {/* Rider's Head */}
      <circle cx="101" cy="35" r="8.5" fill="currentColor" />

      {/* Rider's Athletic Torso & Arms */}
      <path
        d="M 98 44
           C 92 46, 82 50, 71 52
           C 68 53, 67 55, 69 57
           C 73 59, 82 57, 89 54
           L 91 62
           C 87 68, 86 76, 91 80
           C 97 81, 102 78, 104 70
           L 108 55
           C 116 53, 126 49, 131 46
           C 134 44, 133 41, 129 41
           C 123 42, 114 46, 107 48
           L 104 44
           C 102 42, 100 43, 98 44 Z"
        fill="currentColor"
      />

      {/* Rider's Bent Knees & Legs in Bindings */}
      {/* Front Leg (Left/Back) */}
      <path
        d="M 92 65 
           L 84 75 
           L 94 88 
           L 100 85 
           L 92 73 Z"
        fill="currentColor"
      />
      {/* Back Leg (Right/Front) */}
      <path
        d="M 103 66 
           L 115 77 
           L 125 74 
           L 118 64 Z"
        fill="currentColor"
      />

      {/* Wakeboard Deck (Tilted upwards cutting through the wave) */}
      <path
        d="M 85 103 
           C 95 99, 125 86, 142 66 
           C 145 63, 147 66, 144 70 
           C 127 91, 98 107, 85 107 
           C 82 107, 81 104, 85 103 Z"
        fill="currentColor"
      />

      {/* Triangular Wakeboard Tow Handle (Рукоятка фала) */}
      <path
        d="M 132 45 L 148 40 L 138 53 Z"
        stroke="currentColor"
        strokeWidth="3.2"
        strokeLinejoin="round"
        fill="none"
      />

      {/* Tow Line Rope Heading to Boat/Cable (Фал) */}
      <line
        x1="148"
        y1="40"
        x2="168"
        y2="34"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </svg>
  );
};
