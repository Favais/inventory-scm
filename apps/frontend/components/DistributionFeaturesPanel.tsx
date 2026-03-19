'use client';
import { useState } from 'react';
import { Switch } from '@/components/ui/switch';
import { ArrowRight } from 'lucide-react';

const CircularProgress = ({ percentage = 90 }) => {
  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (percentage / 100) * circumference;

  return (
    <div
      className='relative flex items-center justify-center'
      style={{ width: 140, height: 140 }}
    >
      {/* Outer grey ring */}
      <div
        className='absolute rounded-full'
        style={{
          width: 140,
          height: 140,
          background: 'rgba(255,255,255,0.12)',
        }}
      />
      <svg
        width='140'
        height='140'
        style={{ position: 'absolute', transform: 'rotate(-90deg)' }}
      >
        {/* Background track */}
        <circle
          cx='70'
          cy='70'
          r={radius}
          fill='none'
          stroke='rgba(255,255,255,0.2)'
          strokeWidth='10'
        />
        {/* Progress arc */}
        <circle
          cx='70'
          cy='70'
          r={radius}
          fill='none'
          stroke='white'
          strokeWidth='10'
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap='round'
        />
      </svg>
      {/* Inner circle */}
      <div
        className='absolute flex items-center justify-center rounded-full'
        style={{
          width: 96,
          height: 96,
          background: 'rgba(72, 107, 117, 0.9)',
        }}
      >
        <span className='text-white font-semibold text-xl'>{percentage}%</span>
      </div>
    </div>
  );
};

// Wavy chart illustration (mimics the subtle wave in card 2)
const WaveIllustration = () => (
  <div
    className='absolute bottom-0 left-0 right-0 overflow-hidden rounded-b-2xl'
    style={{ height: 160 }}
  >
    <svg
      viewBox='0 0 400 160'
      preserveAspectRatio='none'
      width='100%'
      height='100%'
    >
      <path
        d='M0,80 C60,40 120,120 180,70 C240,20 300,100 400,60 L400,160 L0,160 Z'
        fill='rgba(176,200,205,0.25)'
      />
      <path
        d='M0,100 C80,60 160,130 240,90 C300,60 360,110 400,85 L400,160 L0,160 Z'
        fill='rgba(176,200,205,0.18)'
      />
    </svg>
  </div>
);

export default function DistributionFeaturesPanel() {
  const [enabled, setEnabled] = useState(false);

  return (
    <section className='w-full bg-white py-16 px-14 font-sans'>
      {/* Header */}
      <div className='text-center mb-12 mx-auto'>
        <h1 className='text-5xl text-gray-900 mb-4 tracking-tight leading-tight'>
          Smarter Distribution Features Panel
        </h1>
        <p className='text-gray-500 text-base leading-relaxed'>
          Gain deeper visibility and tighter control across every process
          through powerful tools designed to track, enhance,
          <br />
          and streamline distribution keeping your operations consistently
          efficient.
        </p>
      </div>

      {/* Cards Grid */}
      <div className=' mx-auto grid grid-cols-3 gap-5'>
        {/* Card 1 — Order Processing */}
        <div className='rounded-2xl overflow-hidden bg-primary/15'>
          {/* Top section */}
          <div className='px-7 pt-8 pb-4'>
            <p className='text-5xl font-bold text-gray-900 mb-1'>15min</p>
            <p className='text-gray-500 text-sm leading-snug'>
              average order processing time for
              <br />
              distributors worldwide.
            </p>
          </div>

          {/* Bottom dark card */}
          <div
            className='mx-3 mb-3 rounded-2xl px-5 pt-5 pb-8 flex flex-col items-center gap-6 bg-primary/60'
            style={{ minHeight: 300 }}
          >
            {/* Pill label */}
            <div className='bg-white rounded-full px-6 py-2 w-full text-center'>
              <span className='text-gray-800 font-medium text-sm'>
                Order Processing
              </span>
            </div>

            {/* Circular chart */}
            <CircularProgress percentage={90} />
          </div>
        </div>

        {/* Card 2 — Real-Time Analytics */}
        <div
          className='rounded-2xl relative overflow-hidden bg-primary/15'
          style={{ minHeight: 420 }}
        >
          <div className='px-7 pt-8 pb-6 relative z-10'>
            <h3 className='text-xl font-bold text-gray-900 mb-2'>
              Real-Time Analytics
            </h3>
            <p className='text-gray-500 text-sm leading-relaxed mb-5'>
              Monitor sales, inventory, and forecasts in real time with
              dashboards that deliver insights, highlight trends, and help your
              team make confident decisions.
            </p>
            <a
              href='#'
              className='text-[#4a8090] font-medium text-sm hover:underline'
            >
              <span className='flex gap-2 items-center'>
                <p>Learn More</p>
                <ArrowRight />
              </span>
            </a>
          </div>
          {/* Wave illustration */}
          <WaveIllustration />
        </div>

        {/* Card 3 — Smart Recommendations (split into two parts) */}
        <div className='flex flex-col gap-4'>
          {/* Top light card */}
          <div className='rounded-2xl px-7 pt-7 pb-6 bg-primary/15'>
            {/* Toggle */}
            <div className='mb-4'>
              <Switch
                checked={enabled}
                onCheckedChange={setEnabled}
                className='data-[state=checked]:bg-[#6b8f99] data-[state=unchecked]:bg-[#b0c8ce]'
              />
            </div>
            <h3 className='text-xl font-bold text-gray-900 mb-2'>
              Smart Recommendations
            </h3>
            <p className='text-gray-500 text-sm leading-relaxed mb-4'>
              Get smart reorder recommendations driven by real-time data and
              demand trends, helping you prevent stockouts, cut waste, and save
              costs effortlessly.
            </p>
            <a
              href='#'
              className='text-[#4a8090] font-medium text-sm hover:underline'
            >
              <span className='flex gap-2 items-center'>
                <p>Learn More</p>
                <ArrowRight />
              </span>
            </a>
          </div>

          {/* Bottom dark card */}
          <div className='rounded-2xl px-7 py-6 bg-primary/60'>
            <h3 className='text-xl font-bold text-white mb-2'>
              Smart Recommendations
            </h3>
            <p
              className='text-sm leading-relaxed mb-4'
              style={{ color: 'rgba(255,255,255,0.75)' }}
            >
              Get smart reorder recommendations driven by real-time data and
              demand trends, helping you prevent stockouts, cut waste, and save
              costs effortlessly.
            </p>
            <a
              href='#'
              className='text-white font-medium text-sm hover:underline opacity-90'
            >
              <span className='flex gap-2 items-center'>
                <p>Learn More</p>
                <ArrowRight />
              </span>
            </a>
          </div>
        </div>
      </div>

      {/* Explore More Button */}
      <div className='flex justify-center mt-12'>
        <button className='border border-gray-400 text-gray-700 rounded-full px-8 py-2.5 text-sm font-medium hover:bg-primary/20 transition-colors'>
          Explore More
        </button>
      </div>
    </section>
  );
}
