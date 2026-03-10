import Gradient from '@/components/Gradient';
import Hero from '@/components/Hero';
import Navbar from '@/components/layout/Navbar';

export default function Home() {
  return (
    <div className=''>
      <Navbar />
      <Gradient>
        <Hero />
      </Gradient>
    </div>
  );
}
