'use client';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { ArrowRight, FacebookIcon, LinkedinIcon } from 'lucide-react';
import { Input } from '../ui/input';
import AppLogo from '@/public/logo.png';
import Image from 'next/image';

function XIcon() {
  return (
    <svg viewBox='0 0 24 24' fill='currentColor' className='w-4 h-4'>
      <path d='M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z' />
    </svg>
  );
}

function AppIcon() {
  return (
    <div className='w-14 h-14 bg-white rounded-2xl flex items-center justify-center shadow-sm'>
      <div className='w-8 h-8 bg-[#0d3b4a] rounded-lg flex items-center justify-center'>
        <div className='w-4 h-3 border-2 border-white rounded-sm relative'>
          <div className='absolute right-[-2px] top-[2px] w-1.5 h-1.5 bg-white rounded-full' />
        </div>
      </div>
    </div>
  );
}

const navLinks = {
  Product: ['Features', 'Pricing', 'Security'],
  Company: ['About', 'Blog', 'Careers'],
  Resources: ['Support'],
};

export default function Footer() {
  const [email, setEmail] = useState('');

  return (
    <div className='min-h-screen bg-[#0e1a1f] flex flex-col relative overflow-hidden'>
      {/* Background watermark text */}
      <div
        className='absolute top-0 left-0 right-0 select-none pointer-events-none'
        aria-hidden='true'
      >
        <p
          className='text-[#162830] font-extrabold tracking-tighter leading-none text-center'
          style={{ fontSize: 'clamp(80px, 18vw, 200px)', opacity: 0.6 }}
        >
          Ventri
        </p>
      </div>

      {/* Hero CTA row */}
      <div className='relative z-10 flex items-center justify-between px-12 pt-16 pb-10'>
        <h1 className='text-white font-bold text-5xl leading-tight max-w-md'>
          Get Started Today
        </h1>
        <div className='flex items-center gap-3'>
          <Button className='bg-white text-[#0e1a1f] hover:bg-gray-100 font-medium rounded-full px-6 h-12 text-sm'>
            Start Your Free Trial
          </Button>
          <Button
            variant='outline'
            className='border-white text-white hover:bg-white/10 font-medium rounded-full px-6 h-12 text-sm bg-transparent'
          >
            Schedule a Demo
          </Button>
        </div>
      </div>

      {/* Main content cards row */}
      <div className='relative z-10 flex gap-4 px-12 pb-6 flex-1'>
        {/* Left card — branding + email */}
        <div className='flex-1 bg-[#131f25] rounded-2xl p-8 flex flex-col justify-between min-h-[420px]'>
          <div>
            {/* <AppIcon /> */}
            <Image src={AppLogo} alt='App Logo' width={100} />
            <h2 className='text-white font-semibold text-2xl mt-6 mb-2'>
              Empowering Distributors Worldwide
            </h2>
            <p className='text-[#8a9fa8] text-sm leading-relaxed max-w-xs'>
              Simplifying inventory, sales, and operations with intelligent
              automation and real-time insights that drive growth.
            </p>
          </div>

          {/* Email input */}
          <div className='flex items-center gap-2 mt-8'>
            <Input
              type='email'
              placeholder='Your Email'
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className='bg-[#1a2d35] border-[#1a2d35] text-white placeholder:text-[#4a6470] rounded-full px-5 h-12 flex-1 focus-visible:ring-0 focus-visible:ring-offset-0 focus-visible:border-[#2a4a58]'
            />
            <button className='w-12 h-12 bg-[#1a2d35] hover:bg-[#243c47] rounded-full flex items-center justify-center transition-colors flex-shrink-0'>
              <ArrowRight className='w-5 h-5 text-white' />
            </button>
          </div>
        </div>

        {/* Right card — navigation links */}
        <div className='flex-1 bg-[#131f25] rounded-2xl p-8 flex flex-col justify-between'>
          <div className='flex-1'>
            {Object.entries(navLinks).map(([section, links], sectionIdx) => (
              <div key={section}>
                <div className='flex items-start justify-between py-4'>
                  <span className='text-[#4a6470] text-sm'>{section}</span>
                  <div className='flex flex-col items-end gap-3'>
                    {links.map((link) => (
                      <a
                        key={link}
                        href='#'
                        className='text-white text-sm font-medium hover:text-gray-300 transition-colors'
                      >
                        {link}
                      </a>
                    ))}
                  </div>
                </div>
                {sectionIdx < Object.entries(navLinks).length - 1 && (
                  <div className='h-px bg-[#1e3040]' />
                )}
              </div>
            ))}
          </div>

          {/* Social icons */}
          <div className='flex items-center gap-3 mt-6'>
            {[
              { Icon: FacebookIcon, label: 'Facebook' },
              { Icon: XIcon, label: 'X', active: true },
              { Icon: LinkedinIcon, label: 'LinkedIn' },
            ].map(({ Icon, label, active }) => (
              <button
                key={label}
                aria-label={label}
                className={`w-10 h-10 rounded-full flex items-center justify-center transition-colors ${
                  active
                    ? 'bg-white text-[#0e1a1f]'
                    : 'bg-[#1a2d35] text-white hover:bg-[#243c47]'
                }`}
              >
                <Icon />
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom bar */}
      <div className='relative z-10 flex items-center justify-between px-12 py-5 border-t border-[#1a2d35]'>
        <p className='text-[#4a6470] text-xs'>
          © {new Date().getFullYear()} Ventri, Inc. All rights reserved.
        </p>
        <p className='text-[#4a6470] text-xs'>Design By - Tusher</p>
      </div>
    </div>
  );
}
