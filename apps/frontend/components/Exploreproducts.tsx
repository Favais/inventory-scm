import { ArrowRight } from 'lucide-react';

const products = [
  {
    title: 'Sales Dashboard',
    description:
      'Track and understand performance with detailed, real-time analytics.',
    features: [
      'Real-time performance tracking',
      'Team and individual analytics',
      'Goal progress visualization',
    ],
    featured: false,
  },
  {
    title: 'Quote Management',
    description:
      'Streamline your sales process with quick, accurate quoting tools.',
    features: [
      'Instant quote generation',
      'Version control and history',
      'Automated pricing and approvals',
    ],
    featured: true,
  },
  {
    title: 'Order Tracking',
    description: 'Stay up to date with every order from placement to delivery.',
    features: [
      'Live fulfillment updates',
      'Shipment and delivery visibility',
      'Customer notifications',
    ],
    featured: false,
  },
];

const bottomProducts = [
  {
    title: 'Inventory Optimization',
    description:
      'Use AI insights to reorder smarter, reduce waste, and save costs.',
    features: [
      'AI-powered reorder suggestions',
      'Stock and demand forecasting',
      'Cost and margin optimization',
    ],
  },
  {
    title: 'Supplier Management',
    description:
      'Build stronger partnerships with centralized supplier data and performance insights.',
    features: [
      'Centralized supplier database',
      'Performance tracking and ratings',
      'Automated updates and history tracking',
    ],
  },
];

function FeatureList({ features }) {
  return (
    <div className='bg-gray-50 rounded-xl p-4 space-y-2'>
      {features.map((f) => (
        <div key={f} className='flex items-start gap-2'>
          <span className='text-teal-700 mt-0.5 text-sm'>•</span>
          <span className='text-teal-800 text-sm'>{f}</span>
        </div>
      ))}
    </div>
  );
}

function LearnMore() {
  return (
    <button className='flex items-center gap-1 text-teal-800 text-sm font-medium hover:gap-2 transition-all duration-200'>
      Learn More <ArrowRight size={16} />
    </button>
  );
}

function ExploreCard({ product }) {
  const base =
    'rounded-2xl p-6 flex flex-col gap-4 transition-all duration-200 items-center';
  const featured = product.featured
    ? 'bg-white border-2 border-teal-700 shadow-sm'
    : 'bg-gray-50';

  return (
    <div className={`${base} ${featured}`}>
      <div>
        <h3 className='text-xl font-semibold text-gray-900 mb-2'>
          {product.title}
        </h3>
        <p className='text-gray-500 text-sm leading-relaxed'>
          {product.description}
        </p>
      </div>
      <FeatureList features={product.features} />
      <LearnMore />
    </div>
  );
}

export default function ExploreProducts() {
  return (
    <section className='bg-white py-16 px-14'>
      {/* Header */}
      <div className='text-center mb-12'>
        <h2 className='text-5xl font-light text-gray-900 mb-4'>
          Explore Our Products
        </h2>
        <p className='text-gray-500 text-base max-w-md mx-auto leading-relaxed'>
          Discover powerful tools that simplify sales, inventory, and order
          management built to keep your operations fast and efficient.
        </p>
      </div>

      <div className='space-y-4'>
        {/* Top row — 3 cards */}
        <div className='grid grid-cols-3 gap-4'>
          {products.map((p) => (
            <ExploreCard key={p.title} product={p} />
          ))}
        </div>
        <div className='grid grid-cols-2 gap-4 mx-52'>
          {bottomProducts.map((p) => (
            <ExploreCard key={p.title} product={p} />
          ))}
        </div>
      </div>
    </section>
  );
}
