'use client';

import { AnimatePresence, motion } from 'framer-motion';
import type { Feature } from '@/types/feature';

interface ActiveFeatureCardProps {
  feature: Feature;
}

export function ActiveFeatureCard({ feature }: ActiveFeatureCardProps) {
  return (
    <AnimatePresence mode='wait'>
      <motion.div
        key={feature.id}
        initial={{ opacity: 0, x: -20, y: 10 }}
        animate={{ opacity: 1, x: 0, y: 0 }}
        exit={{ opacity: 0, x: 10, y: -10 }}
        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
        className='absolute left-[4%] top-[28%] z-10'
      >
        <div className='max-w-[220px] rounded-2xl p-[18px_22px] bg-white/80 backdrop-blur-xl border border-white/90 shadow-[0_1px_0_rgba(255,255,255,1)_inset,0_12px_32px_rgba(10,25,50,0.1)]'>
          <div className='w-9 h-9 rounded-[10px] bg-gradient-to-br from-white to-[#e7f0f4] flex items-center justify-center mb-3 text-base'>
            {feature.icon}
          </div>
          <p className='text-base leading-snug text-slate-900 font-serif'>
            {feature.cardTitle}
          </p>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
