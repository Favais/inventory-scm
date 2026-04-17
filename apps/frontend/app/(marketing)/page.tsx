import DistributionFeaturesPanel from '@/components/marketing/home/DistributionFeaturesPanel';
import ExploreProducts from '@/components/Exploreproducts';
import Gradient from '@/components/Gradient';
import Hero from '@/components/marketing/home/Hero';
import Footer from '@/components/layout/Footer';
import Navbar from '@/components/layout/Navbar';
import SocialProof from '@/components/marketing/home/SocialProof';
import Stats from '@/components/marketing/home/Stats';
import { TestimonialsSection } from '@/components/marketing/home/TestimonialSection';
import { CardFooter } from '@/components/ui/card';

export default function Home() {
  return (
    <div className=''>
      <Gradient>
        <Hero />
        <SocialProof />
      </Gradient>
      <Stats />
      <DistributionFeaturesPanel />
      <ExploreProducts />
      <TestimonialsSection />
      <CardFooter />
    </div>
  );
}
