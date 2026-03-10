import React from 'react';

const Gradient = ({ children }: Readonly<{ children: React.ReactNode }>) => {
  return (
    <div className='min-h-screen w-full relative'>
      {/* Radial Gradient Background from Top */}
      <div
        className='absolute inset-0 -z-10'
        style={{
          background: 'linear-gradient(to top, #e7f0f4 10%, #fff 90%)',
        }}
      />
      {children}
    </div>
  );
};

export default Gradient;
