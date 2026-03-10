'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import { getCurvePoint, FEATURE_T_POSITIONS } from '@/lib/curve';
import { CurveCanvas } from './CurveCanvas';
import { CurveSVG } from './CurveSVG';
import { ActiveFeatureCard } from './ActiveFeatureCard';
import { FEATURES } from '@/lib/features';
import type { Point } from '@/types/feature';
import { FeatureDot } from './FeatureDot';
import { ScrollIndicator } from './Scrollindicator';

export function CurvedFeaturePath() {
  const [activeIndex, setActiveIndex] = useState<number>(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const scrollAccum = useRef<number>(0);
  const lastScrollTime = useRef<number>(0);

  // Pre-compute dot positions from curve math
  const dotPositions: Point[] = FEATURE_T_POSITIONS.map((t) =>
    getCurvePoint(t),
  );

  const handleWheel = useCallback((e: WheelEvent) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;

    const inView =
      rect.top < window.innerHeight * 0.8 &&
      rect.bottom > window.innerHeight * 0.2;
    if (!inView) return;

    e.preventDefault();

    const now = Date.now();
    if (now - lastScrollTime.current < 500) return;

    scrollAccum.current += e.deltaY;

    if (Math.abs(scrollAccum.current) > 40) {
      const dir = scrollAccum.current > 0 ? 1 : -1;
      scrollAccum.current = 0;
      lastScrollTime.current = now;
      setActiveIndex((prev) =>
        Math.max(0, Math.min(FEATURES.length - 1, prev + dir)),
      );
    }
  }, []);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    el.addEventListener('wheel', handleWheel, { passive: false });
    return () => el.removeEventListener('wheel', handleWheel);
  }, [handleWheel]);

  return (
    <section className='h-full flex items-center justify-center  px-5 py-10 font-sans'>
      <div className='w-full max-w-5xl'>
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className='mb-12 text-center'
        >
          {/* <p className='text-[11px] font-semibold tracking-[0.18em] uppercase text-primary mb-3'>
            Platform Features
          </p> */}
          <h2 className='font-serif text-[clamp(28px,5vw,44px)] font-normal text-slate-900 leading-tight'>
            Intelligence at every step
          </h2>
        </motion.div>

        {/* Curve card */}
        <div
          ref={containerRef}
          className='relative w-full rounded-3xl flow-hidden'
        >
          {/* Aspect ratio box */}
          <div className='relative w-full pb-[60%]'>
            {/* Background glow */}
            <div className='absolute top-[10%] left-[20%] w-72 h-72 rounded-full bg-[radial-gradient(circle,rgba(56,189,248,0.08)_0%,transparent_70%)] pointer-events-none' />

            {/* SVG Curve */}
            <CurveCanvas />

            {/* Feature dots */}
            {FEATURES.map((feature, i) => (
              <FeatureDot
                key={feature.id}
                feature={feature}
                position={dotPositions[i]}
                isActive={activeIndex === i}
                onHover={() => {}}
                index={i}
              />
            ))}

            {/* Active card bottom-left */}
            <ActiveFeatureCard feature={FEATURES[activeIndex]} />

            {/* Scroll hint */}
            <ScrollIndicator
              total={FEATURES.length}
              activeIndex={activeIndex}
            />
          </div>
        </div>

        {/* Pill tabs */}
        <div className='flex justify-center gap-2 mt-7 flex-wrap'>
          {FEATURES.map((f, i) => (
            <motion.button
              key={f.id}
              onClick={() => setActiveIndex(i)}
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              className={cn(
                'text-xs font-medium tracking-wide px-[18px] py-2 rounded-full border transition-all duration-300 backdrop-blur-xl cursor-pointer',
                activeIndex === i
                  ? 'border-sky-400/60 bg-sky-400/10 text-sky-900'
                  : 'border-slate-900/12 bg-white/60 text-slate-500 hover:text-slate-700',
              )}
            >
              {f.title}
            </motion.button>
          ))}
        </div>

        {/* Hint text */}
        <p className='text-center text-[11px] text-slate-900/35 mt-4 tracking-wide'>
          Hover dots for details · Scroll or click tabs to navigate
        </p>
      </div>
    </section>
  );
}
