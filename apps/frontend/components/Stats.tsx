import React from 'react';

const STATS = [
  { value: '500+', label: 'Active\nDistributors' },
  { value: '10M+', label: 'SKUs\nManaged Daily' },
  { value: '$5B+', label: 'Annual GMV\nProcessed' },
  { value: '23%', label: 'Average Cost\nReduction' },
];
const Stats = () => {
  return (
    <section className='flex justify-between px-14 my-14 border-b-black/70'>
      {STATS.map((stat, idx) => (
        <div key={idx} className='flex items-center gap-4'>
          <div className='text-5xl'>{stat.value}</div>
          <div className='whitespace-pre-line text-black/70 text-sm'>
            {stat.label}
          </div>
        </div>
      ))}
    </section>
  );
};

export default Stats;
