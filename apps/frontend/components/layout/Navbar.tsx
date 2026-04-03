import Image from 'next/image';
import sentriLogo from '@/public/sentri_logo.png';
import Link from 'next/link';
import { Button } from '@/components/ui/button';

const Navbar = () => {
  return (
    <nav className='flex justify-between items-center px-14'>
      <Image src={sentriLogo} alt='sentri logo' width={150} />
      <div>
        <Link href='/products'>
          <Button variant='outline' className='px-5'>
            Product
          </Button>
        </Link>
        <Link href='/pricing'>
          <Button variant='outline' className='px-5'>
            Pricing
          </Button>
        </Link>
        <Link href='/resources'>
          <Button variant='outline' className='px-5'>
            Resources
          </Button>
        </Link>
      </div>
      <Link href={'/login'}>
        <Button variant='outline' className='px-5'>
          Login
        </Button>
        <Button className='px-5'>Book a Demo</Button>
      </Link>
    </nav>
  );
};

export default Navbar;
