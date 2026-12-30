import { cn } from '../utils/cn';

interface BrandLogoProps {
  showTagline?: boolean;
  dark?: boolean;
  className?: string;
}

export function BrandLogo({ showTagline = false, dark = false, className }: BrandLogoProps) {
  return (
    <div className={cn('inline-flex items-center gap-2.5 select-none', className)}>
      <svg
        width="38"
        height="38"
        viewBox="0 0 48 48"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="shrink-0"
        aria-hidden="true"
      >
        {/* 3 brand sparks */}
        <path d="M31 11L34 6" stroke="#14B8A6" strokeWidth="3.2" strokeLinecap="round" />
        <path d="M35.5 15L41 12.5" stroke="#F59E0B" strokeWidth="3.2" strokeLinecap="round" />
        <path d="M36 20.5L41.5 21.5" stroke="#F43F5E" strokeWidth="3.2" strokeLinecap="round" />
        {/* Stylized 'g' forming Gaga silhouette */}
        <circle cx="21" cy="21" r="10.5" stroke="#2563EB" strokeWidth="5.4" />
        <circle cx="21" cy="21" r="3" fill="#2563EB" />
        <path
          d="M31.5 14V29.5C31.5 36.2 26.8 40.5 20.2 40.5C15.5 40.5 12.1 38.6 10.5 36"
          stroke="#2563EB"
          strokeWidth="5.4"
          strokeLinecap="round"
        />
      </svg>
      <div className="leading-none">
        <div
          className={cn(
            'font-display text-xl font-extrabold tracking-tight',
            dark ? 'text-white' : 'text-[#2563EB]'
          )}
        >
          gagasin<span className={dark ? 'text-[#F5B71A]' : 'text-[#0B2358]'}>.aja</span>
        </div>
        {showTagline && (
          <div
            className={cn(
              'mt-0.5 text-[10px] font-bold tracking-[0.16em] uppercase',
              dark ? 'text-blue-200/80' : 'text-[#52627A]'
            )}
          >
            GAGAS. BAHAS. TUNTAS.
          </div>
        )}
      </div>
    </div>
  );
}
