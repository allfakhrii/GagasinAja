import { motion } from 'framer-motion';
import { cn } from '../../utils/cn';

export interface AnimatedTabItem {
  id: string;
  label: string;
  badge?: number | string;
}

interface AnimatedTabsProps {
  tabs: AnimatedTabItem[];
  activeId: string;
  onChange: (id: string) => void;
  layoutId?: string;
  className?: string;
}

export function AnimatedTabs({
  tabs,
  activeId,
  onChange,
  layoutId = 'active-pill',
  className,
}: AnimatedTabsProps) {
  return (
    <div
      className={cn(
        'inline-flex flex-wrap items-center gap-1 rounded-2xl border border-[#D5DFEE] bg-white/90 p-1.5 shadow-xs',
        className
      )}
    >
      {tabs.map((tab) => {
        const isActive = tab.id === activeId;
        return (
          <button
            key={tab.id}
            type="button"
            onClick={() => onChange(tab.id)}
            className={cn(
              'relative rounded-xl px-4 py-2 text-sm font-semibold transition-colors cursor-pointer',
              isActive ? 'text-white' : 'text-[#52627A] hover:text-[#0B2358]'
            )}
          >
            {isActive && (
              <motion.span
                layoutId={layoutId}
                transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                className="absolute inset-0 rounded-xl bg-[#2563EB] shadow-sm"
              />
            )}
            <span className="relative z-10 flex items-center gap-2">
              <span>{tab.label}</span>
              {tab.badge !== undefined && (
                <span
                  className={cn(
                    'rounded-full px-2 py-0.5 text-[11px] font-bold',
                    isActive ? 'bg-white/20 text-white' : 'bg-[#EBF2FF] text-[#1652D8]'
                  )}
                >
                  {tab.badge}
                </span>
              )}
            </span>
          </button>
        );
      })}
    </div>
  );
}
