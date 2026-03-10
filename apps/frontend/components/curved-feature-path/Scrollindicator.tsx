import { cn } from '@/lib/utils';

interface ScrollIndicatorProps {
  total: number;
  activeIndex: number;
}

export function ScrollIndicator({ total, activeIndex }: ScrollIndicatorProps) {
  return (
    <div className='absolute bottom-4 right-5 flex items-center gap-2 opacity-45'>
      <span className='text-[10px] tracking-[0.12em] uppercase text-slate-900 font-sans'>
        Scroll to explore
      </span>
      <div className='flex flex-col gap-0.5'>
        {Array.from({ length: total }).map((_, i) => (
          <div
            key={i}
            className={cn(
              'w-4 h-[1.5px] rounded-sm transition-colors duration-300',
              activeIndex === i ? 'bg-sky-900' : 'bg-slate-900/25',
            )}
          />
        ))}
      </div>
    </div>
  );
}
