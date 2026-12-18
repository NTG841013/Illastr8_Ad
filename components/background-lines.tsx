import { cn } from "@/lib/utils";

export function BackgroundLines({ className }: { className?: string }) {
  return (
    <div className={cn("absolute inset-0 pointer-events-none overflow-hidden", className)}>
      <svg
        width="100%"
        height="100%"
        viewBox="0 0 1000 1000"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="opacity-[0.06] text-ink"
      >
        <g transform="translate(-500, 0)">
          {/* Large arc */}
          <circle cx="800" cy="200" r="400" stroke="currentColor" strokeWidth="1" />
          <circle cx="800" cy="200" r="401" stroke="currentColor" strokeWidth="0.5" strokeDasharray="4 4" />
          
          {/* Smaller arc */}
          <circle cx="800" cy="200" r="250" stroke="currentColor" strokeWidth="1" />
          
          {/* Diagonal lines */}
          <line x1="400" y1="0" x2="1000" y2="600" stroke="currentColor" strokeWidth="1" />
          <line x1="0" y1="200" x2="400" y2="200" stroke="currentColor" strokeWidth="1" />
          
          {/* Crossing marks */}
          <line x1="780" y1="200" x2="820" y2="200" stroke="currentColor" strokeWidth="1" />
          <line x1="800" y1="180" x2="800" y2="220" stroke="currentColor" strokeWidth="1" />
        </g>
      </svg>
    </div>
  );
}
