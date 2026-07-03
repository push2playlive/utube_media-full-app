import React from 'react';

export const Logo: React.FC<{ className?: string; showText?: boolean }> = ({ 
  className = "w-9 h-9", 
  showText = false 
}) => {
  return (
    <div className="flex items-center gap-2.5">
      <svg 
        viewBox="0 0 100 100" 
        fill="none" 
        xmlns="http://www.w3.org/2000/svg" 
        className={`${className} filter drop-shadow-[0_0_8px_rgba(255,122,0,0.25)] hover:scale-105 transition-transform duration-300 ease-out`}
      >
        <defs>
          {/* Main outer border gradient - Deep red-orange to bright orange-yellow */}
          <linearGradient id="outerBorderGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#E66D0B" />
            <stop offset="50%" stopColor="#EC8B06" />
            <stop offset="100%" stopColor="#F2A902" />
          </linearGradient>

          {/* Inner glossy stroke gradient - Bright gold to warm orange */}
          <linearGradient id="innerGlowGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#F2A902" />
            <stop offset="50%" stopColor="#EC8B06" />
            <stop offset="100%" stopColor="#E66D0B" />
          </linearGradient>

          {/* Inner elements (code brackets) - Extreme brightness gold */}
          <linearGradient id="innerElementsGrad" x1="0%" y1="100%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#E66D0B" />
            <stop offset="50%" stopColor="#EC8B06" />
            <stop offset="85%" stopColor="#F2A902" />
            <stop offset="100%" stopColor="#ffffff" />
          </linearGradient>

          {/* Page fold gradient with 3D shadow effect */}
          <linearGradient id="pageFoldGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#E66D0B" />
            <stop offset="50%" stopColor="#EC8B06" />
            <stop offset="100%" stopColor="#F2A902" />
          </linearGradient>

          {/* Header dots gradients */}
          <linearGradient id="dotGrad1" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#E66D0B" />
            <stop offset="100%" stopColor="#EC8B06" />
          </linearGradient>
          <linearGradient id="dotGrad2" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#EC8B06" />
            <stop offset="100%" stopColor="#F2A902" />
          </linearGradient>
          <linearGradient id="dotGrad3" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#F2A902" />
            <stop offset="100%" stopColor="#ffffff" />
          </linearGradient>

          {/* Filter for subtle glossy overlay */}
          <linearGradient id="glassReflection" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="white" stopOpacity="0.45" />
            <stop offset="40%" stopColor="white" stopOpacity="0.1" />
            <stop offset="40.1%" stopColor="white" stopOpacity="0" />
            <stop offset="100%" stopColor="white" stopOpacity="0" />
          </linearGradient>
        </defs>
        
        {/* Outer thicker border contour */}
        <path 
          d="M 22 16 
             C 22 16, 78 16, 78 16
             A 8 8 0 0 1 86 24
             L 86 64
             C 86 70, 80 76, 74 82
             L 28 82
             A 8 8 0 0 1 20 74
             L 20 24
             A 8 8 0 0 1 28 16
             Z" 
          stroke="url(#outerBorderGrad)" 
          strokeWidth="5" 
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="#0a0a0c"
          fillOpacity="0.85"
        />

        {/* Inner parallel highlights to create the beautiful 3D gold-glowing rim */}
        <path 
          d="M 24 19 
             C 24 19, 76 19, 76 19
             A 5 5 0 0 1 81 24
             L 81 62
             C 81 67, 76 72, 71 77
             L 29 77
             A 5 5 0 0 1 24 72
             L 24 24
             Z" 
          stroke="url(#innerGlowGrad)" 
          strokeWidth="1.8" 
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
          opacity="0.9"
        />
        
        {/* Page Folded corner at bottom right with precise curve */}
        <path 
          d="M 71 77 
             C 71 68.5, 68.5 71, 81 62
             C 81 72, 75 75, 71 77
             Z" 
          fill="url(#pageFoldGrad)"
          stroke="url(#outerBorderGrad)"
          strokeWidth="1.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Diagonal Glossy Reflection Overlay */}
        <path 
          d="M 23 18
             L 77 18
             A 6 6 0 0 1 83 24
             L 83 45
             L 21 45
             L 21 24
             A 6 6 0 0 1 23 18
             Z"
          fill="url(#glassReflection)"
          pointerEvents="none"
        />
        
        {/* Three header circles (Red, Orange, Gold/Yellow gradients) */}
        <circle cx="32" cy="28" r="3.2" fill="url(#dotGrad1)" />
        <circle cx="41" cy="28" r="3.2" fill="url(#dotGrad2)" />
        <circle cx="50" cy="28" r="3.2" fill="url(#dotGrad3)" />
        
        {/* Code symbol < / > with vibrant yellow-gold glow and rounded caps */}
        {/* Left bracket < */}
        <path 
          d="M 40 44 L 30 52 L 40 60" 
          stroke="url(#innerElementsGrad)" 
          strokeWidth="5.5" 
          strokeLinecap="round" 
          strokeLinejoin="round" 
        />
        {/* Slash / */}
        <path 
          d="M 54 41 L 46 63" 
          stroke="url(#innerElementsGrad)" 
          strokeWidth="5.5" 
          strokeLinecap="round" 
        />
        {/* Right bracket > */}
        <path 
          d="M 60 44 L 70 52 L 60 60" 
          stroke="url(#innerElementsGrad)" 
          strokeWidth="5.5" 
          strokeLinecap="round" 
          strokeLinejoin="round" 
        />
      </svg>
      {showText && (
        <span className="font-sans font-black tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-[#ffd200] via-[#ff6a00] to-[#ff1200] text-lg select-none">
          snippets<span className="text-white">.live</span>
        </span>
      )}
    </div>
  );
};
