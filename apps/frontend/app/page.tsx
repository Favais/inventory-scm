import DistributionFeaturesPanel from '@/components/DistributionFeaturesPanel';
import Gradient from '@/components/Gradient';
import Hero from '@/components/Hero';
import Navbar from '@/components/layout/Navbar';
import SocialProof from '@/components/SocialProof';
import Stats from '@/components/Stats';

export default function Home() {
  return (
    <div className=''>
      <Navbar />
      <Gradient>
        <Hero />
        <SocialProof />
      </Gradient>
      <Stats />
      <DistributionFeaturesPanel />
    </div>
  );
}
