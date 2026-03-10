'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { HoverCard } from './HoverCard';
import type { Feature, Point } from '@/types/feature';
import { cn } from '@/lib/utils';

interface FeatureDotProps {
  feature: Feature;
  position: Point;
  isActive: boolean;
  onHover: (id: number | null) => void;
  index: number;
}

export function FeatureDot({
  feature,
  position,
  isActive,
  onHover,
  index,
}: FeatureDotProps) {
  const [hovered, setHovered] = useState(false);

  const handleEnter = () => {
    setHovered(true);
    onHover(feature.id);
  };

  const handleLeave = () => {
    setHovered(false);
    onHover(null);
  };

  return (
    <>
      {/* Label */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: index * 0.15 + 0.4 }}
        className='absolute pointer-events-none'
        style={{
          left: `${position.x + 3}%`,
          top: `${position.y - 9}%`,
        }}
      >
        <div className='flex items-center gap-0'>
          <span
            className={cn(
              'block w-7 h-px transition-colors duration-300',
              isActive ? 'bg-primary/35' : 'bg-slate-900/50',
            )}
          />
          <span
            className={cn(
              'pl-2 text-[13px] font-medium tracking-wide font-sans whitespace-nowrap transition-colors duration-300',
              isActive ? 'text-slate-800' : 'text-slate-800/50',
            )}
          >
            {feature.slug}
          </span>
        </div>
      </motion.div>

      {/* Dot */}
      <motion.div
        onMouseEnter={handleEnter}
        onMouseLeave={handleLeave}
        className='absolute z-20 cursor-pointer'
        style={{
          left: `${position.x}%`,
          top: `${position.y}%`,
          transform: 'translate(-50%, -50%)',
        }}
        animate={{ scale: isActive ? 1.3 : hovered ? 1.2 : 1 }}
        transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
      >
        {/* Pulse ring */}
        {isActive && (
          <motion.div
            animate={{ scale: [1, 2.2], opacity: [0.5, 0] }}
            transition={{ duration: 1.6, repeat: Infinity, ease: 'easeOut' }}
            className='absolute inset-0 rounded-full bg-[#267a9c]'
          />
        )}

        <div
          className={cn(
            'rounded-full border-2 transition-all duration-300',
            isActive
              ? 'w-3.5 h-3.5 bg-gradient-to-br from-[#33a2ce] to-[#113847] border-[#2f99c3] shadow-[0_0_16px_rgba(56,189,248,0.6)]'
              : 'w-2.5 h-2.5 bg-slate-900 border-slate-900 shadow-md',
          )}
        />
      </motion.div>

      {/* Hover card */}
      <HoverCard feature={feature} visible={hovered} position={position} />
    </>
  );
}
