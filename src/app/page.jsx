import Hero from "@/components/Hero";
import FeaturedEvents from "@/components/FeaturedEvents";
import WhyChoose from "@/components/WhyChoose";
import Statistics from "@/components/Statistics";
import Testimonials from "@/components/Testimonials";

export default function HomePage() {

  const stats = {
    totalEvents: 120,
    totalAttendees: 5000,
    totalOrgs: 50,
  };


  return (
    <>
      <Hero />
      <FeaturedEvents />
      <WhyChoose></WhyChoose>
      <Statistics stats={stats} ></Statistics>
      <Testimonials></Testimonials>
      
    </>
  );
}