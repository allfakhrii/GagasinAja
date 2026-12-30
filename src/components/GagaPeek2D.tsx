import { memo, useState } from 'react';
import { motion } from 'framer-motion';
import { cn } from '../utils/cn';

interface GagaPeek2DProps {
  className?: string;
}

// Track entrance across remounts so the pop-up animation only plays once per session
let hasPoppedUpOnce = false;

export const GagaPeek2D = memo(function GagaPeek2D({ className }: GagaPeek2DProps) {
  const [isHovered, setIsHovered] = useState(false);
  const [shouldAnimateEntrance] = useState(() => !hasPoppedUpOnce);

  return (
    <div
      className={cn(
        'relative mx-auto flex w-full max-w-[440px] items-end justify-center select-none sm:max-w-[500px] lg:max-w-[520px] xl:max-w-[570px]',
        className
      )}
    >
      {/* Luminous Studio Backlight behind 2D Gaga */}
      <motion.div
        aria-hidden="true"
        initial={shouldAnimateEntrance ? { opacity: 0, scale: 0.75 } : false}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.8, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
        className="pointer-events-none absolute bottom-10 left-1/2 h-72 w-72 -translate-x-1/2 rounded-full bg-gradient-to-tr from-[#38BDF8]/35 via-white/25 to-[#F5B71A]/35 blur-3xl sm:h-96 sm:w-96"
      />

      {/* One-Time Pop-Up From Bottom Entrance (never repeats) */}
      <motion.div
        initial={shouldAnimateEntrance ? { y: '105%', rotate: -4, scale: 0.94 } : false}
        animate={{ y: '0%', rotate: 0, scale: 1 }}
        transition={{
          type: 'spring',
          stiffness: 145,
          damping: 16,
          mass: 0.95,
          delay: 0.1,
        }}
        onAnimationComplete={() => {
          hasPoppedUpOnce = true;
        }}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        className="relative z-10 w-full cursor-pointer"
        title="Hai! Aku Gaga 👋"
      >
        <div className="relative aspect-[542/615] w-full drop-shadow-[0_24px_44px_rgba(4,16,46,0.48)]">
          {/* Floating Brand Sparks near Waving Paw */}
          <motion.svg
            aria-hidden="true"
            viewBox="0 0 80 80"
            fill="none"
            className="pointer-events-none absolute top-[10%] left-[2%] z-20 h-16 w-16 sm:h-[74px] sm:w-[74px]"
            initial={shouldAnimateEntrance ? { opacity: 0, scale: 0.5 } : false}
            animate={{
              opacity: [0.7, 1, 0.7],
              scale: isHovered ? [1, 1.18, 1] : [0.94, 1.1, 0.94],
              rotate: [-5, 5, -5],
            }}
            transition={{ duration: isHovered ? 1.0 : 2.2, repeat: Infinity, ease: 'easeInOut' }}
          >
            <path d="M24 22L12 12" stroke="#14B8A6" strokeWidth="6" strokeLinecap="round" />
            <path d="M18 39L4 37" stroke="#F5B71A" strokeWidth="6" strokeLinecap="round" />
            <path d="M40 16L39 3" stroke="#F43F5E" strokeWidth="6" strokeLinecap="round" />
          </motion.svg>

          {/* Animated Waving Arm Layer (tucked cleanly behind torso/head!) */}
          <motion.img
            src="/assets/gaga-arm.png"
            alt=""
            aria-hidden="true"
            draggable={false}
            style={{ transformOrigin: '33.95% 49.11%' }}
            initial={{ rotate: -6 }}
            animate={{
              rotate: isHovered
                ? [-11, 10, -11, 10, -11]
                : [0, -11, 9, -11, 8, -7, 0, 0, 0],
            }}
            transition={
              isHovered
                ? { duration: 1.05, repeat: Infinity, ease: 'easeInOut' }
                : {
                    duration: 2.9,
                    times: [0, 0.1, 0.22, 0.34, 0.46, 0.58, 0.68, 0.86, 1],
                    repeat: Infinity,
                    ease: 'easeInOut',
                    delay: shouldAnimateEntrance ? 0.35 : 0,
                  }
            }
            className="pointer-events-none absolute inset-0 h-full w-full object-contain will-change-transform"
          />

          {/* Main 2D Gaga Body Layer (stays steady on top of shoulder pivot) */}
          <img
            src="/assets/gaga-body.png"
            alt="Maskot Gaga Gagasin.Aja melambai menyapa"
            draggable={false}
            className="pointer-events-none relative z-10 h-full w-full object-contain"
          />
        </div>
      </motion.div>
    </div>
  );
});
