import Image from 'next/image';
import ProductImg from '@/public/Products.png';
import { AvatarGrouping } from './AvaterGroup';
import CurlyArrow from '@/public/icons8-curly-arrow-96.png';

const SocialProof = () => {
  return (
    <div className='grid grid-cols-[4fr_2fr] gap-6 px-14'>
      <div className=''>
        <Image
          src={ProductImg}
          height={600}
          alt='dashboard img'
          className='object-cover bg-primary/5 p-3 rounded-3xl border-2 border-[#808F85]'
        />
        <div className='absolute inset-x-0 bottom-0 h-25 bg-linear-to-t from-white to-transparent' />
      </div>
      <div className='pt-12 flex flex-col '>
        <div className='flex justify-end'>
          <div className='flex gap-3 w-fit border border-primary rounded-full p-3 bg-primary/5'>
            <AvatarGrouping />
            <p>+4 &quot;We&apos;re using it&quot;</p>
          </div>
        </div>
        <Image
          src={CurlyArrow}
          width={100}
          alt='curly arrow'
          className='pl-10 rotate-180 -scale-x-100'
        />
        <p className='text-5xl'>We make inventory simple</p>
      </div>
    </div>
  );
};

export default SocialProof;
