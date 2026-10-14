import { Sparkles } from 'lucide-react';

type ComingSoonProps = {
  title: string;
};

const ComingSoon = ({ title }: ComingSoonProps) => {
  return (
    <section className='flex min-h-full items-center justify-center p-6'>
      <div className='w-full max-w-xl rounded-2xl border bg-white p-8 text-center shadow-sm sm:p-12'>
        <div className='mx-auto mb-6 flex size-14 items-center justify-center rounded-full bg-primary/10 text-primary'>
          <Sparkles aria-hidden='true' />
        </div>
        <p className='mb-3 text-sm font-semibold uppercase tracking-wider text-primary'>
          Coming soon
        </p>
        <h1 className='mb-3 text-3xl font-semibold tracking-tight'>{title}</h1>
        <p className='text-muted-foreground'>
          We&apos;re working on this page. Check back soon for updates.
        </p>
      </div>
    </section>
  );
};

export default ComingSoon;
