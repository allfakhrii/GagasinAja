import { cn } from '../../utils/cn';

interface ShinyTextProps {
  text: string;
  className?: string;
}

export function ShinyText({ text, className }: ShinyTextProps) {
  return (
    <span
      className={cn(
        'inline-block bg-gradient-to-r from-[#0B2358] via-[#2563EB] to-[#0B2358] bg-clip-text text-transparent animate-shiny font-bold',
        className
      )}
    >
      {text}
    </span>
  );
}
