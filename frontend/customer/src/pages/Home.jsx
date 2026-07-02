import MetaTags from '../components/common/MetaTags';
import HeroSlider from '../components/sections/HeroSlider';
import StatsCounter from '../components/sections/StatsCounter';
import FeaturedServices from '../components/sections/FeaturedServices';
import WhyChooseUs from '../components/sections/WhyChooseUs';
import RecentProjects from '../components/sections/RecentProjects';
import TestimonialsCarousel from '../components/sections/TestimonialsCarousel';
import BeforeAfterSlider from '../components/sections/BeforeAfterSlider';
import ProcessTimeline from '../components/sections/ProcessTimeline';
import CTASection from '../components/sections/CTASection';
import ContactSection from '../components/sections/ContactSection';

export default function Home() {
  return (
    <>
      <MetaTags
        title="MM Interior | Premium Interior Design Services"
        description="MM Interior crafts bespoke living and commercial spaces that blend elegance with functionality. Get a free quote today."
        image="/og-image.jpg"
      />
      <HeroSlider />
      <StatsCounter />
      <FeaturedServices />
      <WhyChooseUs />
      <RecentProjects />
      <TestimonialsCarousel />
      <BeforeAfterSlider />
      <ProcessTimeline />
      <CTASection />
      <ContactSection />
    </>
  );
}
