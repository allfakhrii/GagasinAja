import { motion } from 'framer-motion';
import { cn } from '../../utils/cn';

interface BlurTextProps {
  text: string;
  className?: string;
  delay?: number;
  highlightWords?: string[];
  highlightClassName?: string;
}

export function BlurText({
  text,
  className,
  delay = 0.055,
  highlightWords = [],
  highlightClassName = 'text-[#2563EB]',
}: BlurTextProps) {
  const words = text.split(' ');
  const normalizedHighlights = highlightWords.map((w) => w.toLowerCase());

  return (
    <span className={cn('inline-flex flex-wrap gap-x-[0.28em] gap-y-1', className)}>
      {words.map((word, index) => {
        const clean = word.replace(/[.,!?]/g, '').toLowerCase();
        const isHighlighted = normalizedHighlights.includes(clean);
        return (
          <motion.span
            key={`${word}-${index}`}
            initial={{ opacity: 0, y: 18, filter: 'blur(10px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            transition={{
              duration: 0.55,
              delay: index * delay,
              ease: [0.22, 1, 0.36, 1],
            }}
            className={cn('inline-block will-change-transform', isHighlighted && highlightClassName)}
          >
            {word}
          </motion.span>
        );
      })}
    </span>
  );
}
