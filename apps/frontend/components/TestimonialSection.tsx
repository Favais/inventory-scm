'use client';

import { Star } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';

import { motion } from 'framer-motion';
const MotionCard = motion.create(Card);

const TestimonialCard = ({ testimonial }) => {
  return (
    <motion.div
      className='relative overflow-hidden h-80 shadow-lg rounded-xl'
      style={{
        backgroundImage: `linear-gradient(rgba(0, 0, 0, 0.1), rgba(0, 0, 0, 0.6)), url(${testimonial.image})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
      }}
      initial={{ rotate: 6 }}
      whileHover={{ rotate: 0, scale: 1.03 }}
      transition={{ duration: 0.3 }}
    >
      {/* Avatar */}
      <div className='absolute top-4 left-4'>
        <Avatar className='w-12 h-12 border-2 border-white'>
          <AvatarImage src={testimonial.image} />
          <AvatarFallback>{testimonial.name?.[0]}</AvatarFallback>
        </Avatar>
      </div>

      {/* Stars */}
      <div className='absolute top-16 left-4'>
        <div className='flex gap-0.5 mb-2 ml-1'>
          {[...Array(5)].map((_, i) => (
            <Star key={i} className='w-4 h-4 fill-yellow-400 text-yellow-400' />
          ))}
        </div>
      </div>

      {/* Text */}
      <div className='absolute bottom-0 left-0 right-0 p-6 text-white'>
        <h3 className='text-2xl font-normal mb-1'>{testimonial.name}</h3>
        <p className='text-sm text-gray-200'>{testimonial.role}</p>
      </div>
    </motion.div>
  );
};

export function TestimonialsSection() {
  const testimonials = [
    {
      name: 'Sarah Thompson',
      role: 'Operations Director, LinkTrade Supply',
      image:
        'https://images.pexels.com/photos/774909/pexels-photo-774909.jpeg?auto=compress&cs=tinysrgb&w=200',
      quote:
        "Recurra's dashboard gives us instant clarity across sales and stock. We've reduced manual tracking and improved accuracy overnight.",
      featured: false,
    },
    {
      name: 'Liam Foster',
      role: 'Supply Chain Manager, Apex Wholesale',
      image:
        'https://images.pexels.com/photos/220453/pexels-photo-220453.jpeg?auto=compress&cs=tinysrgb&w=600',
      quote: '',
      featured: true,
    },
    {
      name: 'Raymond Lee',
      role: 'Sales Manager, Nova Distribution',
      image:
        'https://images.pexels.com/photos/1222271/pexels-photo-1222271.jpeg?auto=compress&cs=tinysrgb&w=200',
      quote:
        'Recurra simplified our inventory process. Live insights help us restock faster, reduce waste, and increase overall efficiency.',
      featured: false,
    },
    {
      name: 'Aisha Kent',
      role: 'Procurement Lead, Brightline Co-op',
      image:
        'https://images.pexels.com/photos/1239291/pexels-photo-1239291.jpeg?auto=compress&cs=tinysrgb&w=200',
      quote:
        'Our inventory workflow is effortless. Automation and reporting save us hours each week while improving accuracy and control.',
      featured: false,
    },
  ];

  const memberAvatars = [
    'https://images.pexels.com/photos/774909/pexels-photo-774909.jpeg?auto=compress&cs=tinysrgb&w=100',
    'https://images.pexels.com/photos/220453/pexels-photo-220453.jpeg?auto=compress&cs=tinysrgb&w=100',
    'https://images.pexels.com/photos/1222271/pexels-photo-1222271.jpeg?auto=compress&cs=tinysrgb&w=100',
  ];

  return (
    <section className='w-full py-16 px-4 sm:px-6 lg:px-8'>
      <div className='max-w-7xl mx-auto'>
        <div className='text-center mb-16'>
          <h2 className='text-5xl font-normal mb-4 text-gray-900'>
            What Our Customers Say
          </h2>
          <p className='text-gray-500 text-lg max-w-3xl mx-auto'>
            Our customers trust Recurra to streamline operations, boost
            efficiency, and turn real-time data into smarter decisions.
          </p>
        </div>

        <div className='grid grid-cols-1 lg:grid-cols-2 gap-8 mb-16'>
          <div>
            <div className='text-6xl font-light mb-3 text-gray-900'>500+</div>
            <p className='text-gray-500 text-base'>
              Teams improved sales and inventory
              <br />
              efficiency with Recurra
            </p>
          </div>

          <div>
            <div className='flex items-center gap-3 mb-4'>
              <div className='flex -space-x-2'>
                {memberAvatars.map((avatar, idx) => (
                  <Avatar key={idx} className='w-12 h-12 border-2 border-white'>
                    <AvatarImage src={avatar} />
                    <AvatarFallback>U</AvatarFallback>
                  </Avatar>
                ))}
              </div>
              <div>
                <div className='font-semibold text-gray-900'>Join 5,000+</div>
                <div className='text-sm text-gray-500'>Satisfied members</div>
              </div>
            </div>
            <p className='text-gray-500 text-base leading-relaxed'>
              We&apos;re not just another dashboard; we blend intelligent data
              insights, automation, and design simplicity to help businesses
              manage inventory smarter and make decisions that drive real
              results.
            </p>
          </div>
        </div>

        <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 items-center'>
          {testimonials.map((testimonial, idx) => {
            if (testimonial.featured) {
              return <TestimonialCard key={idx} testimonial={testimonial} />;
            }

            return (
              <MotionCard
                key={idx}
                initial={{ rotate: idx % 2 === 0 ? -6 : 6 }}
                whileHover={{ rotate: 0 }}
                transition={{ duration: 0.3 }}
                className={`p-6 bg-white h-80 flex flex-col shadow-2xl`}
              >
                <Avatar className='w-14 h-14 mb-4'>
                  <AvatarImage src={testimonial.image} />
                  <AvatarFallback>{testimonial.name[0]}</AvatarFallback>
                </Avatar>
                <div className='flex gap-0.5 mb-4'>
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className='w-4 h-4 fill-yellow-400 text-yellow-400'
                    />
                  ))}
                </div>
                <p className='text-gray-700 italic mb-6 grow text-sm leading-relaxed'>
                  &quot;{testimonial.quote}&quot;
                </p>
                <div className='mt-auto'>
                  <h3 className='font-semibold text-gray-900 text-base'>
                    {testimonial.name}
                  </h3>
                  <p className='text-sm text-gray-500'>{testimonial.role}</p>
                </div>
              </MotionCard>
            );
          })}
        </div>
      </div>
    </section>
  );
}
