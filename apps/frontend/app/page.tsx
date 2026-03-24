import DistributionFeaturesPanel from '@/components/DistributionFeaturesPanel';
import ExploreProducts from '@/components/Exploreproducts';
import Gradient from '@/components/Gradient';
import Hero from '@/components/Hero';
import Footer from '@/components/layout/Footer';
import Navbar from '@/components/layout/Navbar';
import SocialProof from '@/components/SocialProof';
import Stats from '@/components/Stats';
import { TestimonialsSection } from '@/components/TestimonialSection';
import { CardFooter } from '@/components/ui/card';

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
      <ExploreProducts />
      <TestimonialsSection />
      <CardFooter />
      <Footer />
    </div>
  );
}
