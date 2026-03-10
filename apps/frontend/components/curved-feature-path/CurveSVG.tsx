'use client';
import { motion } from 'framer-motion';
import { PATH_D } from '@/lib/curve';

export function CurveSVG() {
  return (
    <svg
      viewBox='0 0 100 100'
      preserveAspectRatio='none'
      className='absolute inset-0 w-full h-full overflow-visible'
      aria-hidden='true'
    >
      <defs>
        <linearGradient id='curveGrad' x1='0%' y1='0%' x2='100%' y2='100%'>
          <stop offset='0%' stopColor='#38bdf8' stopOpacity='0.25' />
          <stop offset='50%' stopColor='#0c4a6e' stopOpacity='0.45' />
          <stop offset='100%' stopColor='#0a1929' stopOpacity='0.15' />
        </linearGradient>
        <filter id='glow'>
          <feGaussianBlur stdDeviation='0.4' result='coloredBlur' />
          <feMerge>
            <feMergeNode in='coloredBlur' />
            <feMergeNode in='SourceGraphic' />
          </feMerge>
        </filter>
      </defs>

      {/* Ghost arc */}
      <path
        d={PATH_D}
        fill='none'
        stroke='rgba(15,35,55,0.07)'
        strokeWidth='0.5'
        vectorEffect='non-scaling-stroke'
      />

      {/* Animated main curve */}
      <motion.path
        d={PATH_D}
        fill='none'
        stroke='url(#curveGrad)'
        strokeWidth='1.4'
        strokeLinecap='round'
        vectorEffect='non-scaling-stroke'
        filter='url(#glow)'
        initial={{ pathLength: 0, opacity: 0 }}
        animate={{ pathLength: 1, opacity: 1 }}
        transition={{ duration: 1.4, ease: [0.22, 1, 0.36, 1], delay: 0.2 }}
      />
    </svg>
  );
}
