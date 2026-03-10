import { Feature } from '@/types/feature';

export const FEATURES: Feature[] = [
  {
    id: 0,
    slug: '/Real-time insights',
    title: 'Real-time Insights',
    icon: '⚡',
    cardTitle: 'Fast insights, optimized for every device',
    description:
      "Stream live data directly into your dashboards. Sub-100ms latency ensures decisions are always backed by the freshest signals — whether you're on desktop or mobile.",
    stat: '< 100ms',
    statLabel: 'Avg. latency',
  },
  {
    id: 1,
    slug: '/Accurate forecasting',
    title: 'Accurate Forecasting',
    icon: '◎',
    cardTitle: 'Predictive models that adapt to your data',
    description:
      'ML-powered forecasting learns from your historical patterns. Confidence intervals tighten over time, giving you projections you can actually act on.',
    stat: '94.7%',
    statLabel: 'Forecast accuracy',
  },
  {
    id: 2,
    slug: '/Faster decisions',
    title: 'Faster Decisions',
    icon: '→',
    cardTitle: 'From signal to action in seconds',
    description:
      'Automated alerts and recommendation surfaces cut time-to-decision by 60%. Your team moves from analysis to execution without friction.',
    stat: '3.2×',
    statLabel: 'Faster decisions',
  },
];
