'use client';

import { AnimatePresence, motion } from 'framer-motion';
import type { Feature, Point } from '@/types/feature';

interface HoverCardProps {
  feature: Feature;
  visible: boolean;
  position: Point;
}

export function HoverCard({ feature, visible, position }: HoverCardProps) {
  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 0, y: 8, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 6, scale: 0.97 }}
          transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
          className='absolute z-50 pointer-events-none'
          style={{
            left: `${position.x}%`,
            top: `${position.y}%`,
            transform: 'translate(-50%, -112%)',
          }}
        >
          <div className='w-60 rounded-2xl p-5 bg-primary backdrop-blur-2xl border border-white/[0.08] shadow-[0_24px_48px_rgba(0,0,0,0.4),0_0_0_1px_rgba(255,255,255,0.04)]'>
            {/* Header */}
            <div className='flex items-center gap-2.5 mb-3'>
              <div className='w-8 h-8 rounded-lg bg-sky-400/15 border border-sky-400/30 flex items-center justify-center text-sky-400 text-sm shrink-0'>
                {feature.icon}
              </div>
              <span className='text-[10px] font-semibold tracking-[0.12em] uppercase text-primary-foreground font-sans'>
                {feature.slug}
              </span>
            </div>

            {/* Title */}
            <p className='text-[15px] leading-snug text-slate-100 mb-3 font-serif'>
              {feature.cardTitle}
            </p>

            {/* Description */}
            <p className='text-[11.5px] leading-relaxed text-slate-400 mb-4'>
              {feature.description}
            </p>

            {/* Stat */}
            <div className='pt-3 border-t border-white/[0.07] flex items-baseline gap-2'>
              <span className='text-2xl text-primary-foreground font-serif font-normal'>
                {feature.stat}
              </span>
              <span className='text-[10px] tracking-wide text-slate-500 uppercase'>
                {feature.statLabel}
              </span>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
