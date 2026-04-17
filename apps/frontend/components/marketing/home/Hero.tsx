import React from 'react';
import { Button } from '../../ui/button';
import { Package } from 'lucide-react';
import { CurvedFeaturePath } from '../../curved-feature-path/Curvedfeaturepath';
import Stats from './Stats';

const Hero = () => {
  return (
    <div className='grid grid-cols-2 mt-20 gap-4 px-14'>
      <div className='flex flex-col gap-4'>
        <div className='space-y-4'>
          <p>/Better Inventory, Instantly</p>
          <div className='text-7xl'>
            <div className='flex'>
              <span className='flex'>
                Every <Package className='text-[#]' /> Inventory
              </span>
            </div>
          </div>
          <p className='text-7xl'> Choices Anywhere</p>
          <p>
            Make intelligent inventory decisions from any location, on any
            device , with real-time insights at your fingertips
          </p>
        </div>
        <div className='flex gap-2 my-5'>
          <Button className='px-5'>Get Started Now</Button>
          <Button variant='outline' className='px-5'>
            Schedule Demo
          </Button>
        </div>
      </div>
      <div>
        <CurvedFeaturePath />
      </div>
    </div>
  );
};

export default Hero;
