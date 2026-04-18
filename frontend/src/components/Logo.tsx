"use client";

interface LogoProps {
  width?: number;
  height?: number;
  className?: string;
  animated?: boolean;
}

export function Logo({ width = 32, height = 32, className = "", animated = false }: LogoProps) {
  return (
    <div className={`flex items-center gap-1.5 ${className}`}>
      <svg
        width={width}
        height={height}
        viewBox="0 0 100 100"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={animated ? "logo-animated" : ""}
        style={{
          filter: "drop-shadow(0 0 4px #FFD700) drop-shadow(0 0 8px #FFA500)",
        }}
      >
        <defs>
          <linearGradient id="ticketGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FFD700" />
            <stop offset="100%" stopColor="#FFA500" />
          </linearGradient>
          <style>{`
            @keyframes shimmer {
              0%, 100% { filter: drop-shadow(0 0 4px #FFD700) drop-shadow(0 0 8px #FFA500); }
              50% { filter: drop-shadow(0 0 6px #FFD700) drop-shadow(0 0 12px #FFA500); }
            }
            .logo-animated { animation: shimmer 2s ease-in-out infinite; }
          `}</style>
        </defs>

        {/* Ticket main body */}
        <path
          d="M 15 30 L 70 30 C 75 30 80 35 80 40 L 80 70 C 80 75 75 80 70 80 L 15 80 C 10 80 5 75 5 70 L 5 40 C 5 35 10 30 15 30 Z"
          fill="url(#ticketGradient)"
          opacity="0.95"
        />

        {/* Dashed line for ticket tear */}
        <line x1="45" y1="30" x2="45" y2="80" stroke="white" strokeWidth="2" strokeDasharray="4,4" opacity="0.7" />

        {/* Left side circles (perforation) */}
        <circle cx="42" cy="40" r="2" fill="white" opacity="0.8" />
        <circle cx="42" cy="50" r="2" fill="white" opacity="0.8" />
        <circle cx="42" cy="60" r="2" fill="white" opacity="0.8" />
        <circle cx="42" cy="70" r="2" fill="white" opacity="0.8" />

        {/* Right side - Event details text representation */}
        <text x="55" y="45" fontSize="8" fill="white" opacity="0.9" fontWeight="bold">EVENT</text>
        <line x1="55" y1="50" x2="75" y2="50" stroke="white" strokeWidth="1" opacity="0.6" />
        <line x1="55" y1="55" x2="75" y2="55" stroke="white" strokeWidth="1" opacity="0.6" />
        <line x1="55" y1="65" x2="70" y2="65" stroke="white" strokeWidth="1" opacity="0.6" />
        <line x1="55" y1="70" x2="70" y2="70" stroke="white" strokeWidth="1" opacity="0.6" />

        {/* Star accent in corner */}
        <g transform="translate(15, 35)">
          <path
            d="M 5 0 L 6.5 4 L 10.5 4 L 7.5 6.5 L 9 10.5 L 5 8 L 1 10.5 L 2.5 6.5 L -0.5 4 L 3.5 4 Z"
            fill="white"
            opacity="0.9"
          />
        </g>
      </svg>

      <style jsx>{`
        @keyframes shimmer {
          0%, 100% { 
            filter: drop-shadow(0 0 4px #FFD700) drop-shadow(0 0 8px #FFA500);
          }
          50% { 
            filter: drop-shadow(0 0 6px #FFD700) drop-shadow(0 0 12px #FFA500);
          }
        }
        .logo-animated {
          animation: shimmer 2s ease-in-out infinite;
        }
      `}</style>
    </div>
  );
}
