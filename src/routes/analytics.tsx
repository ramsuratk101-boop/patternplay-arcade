import { createFileRoute } from '@tanstack/react-router';
import { BehavioralAnalytics } from '@/components/behavioral-analytics';

export const Route = createFileRoute('/analytics')({
  head: () => ({ meta: [
    { title: 'Behavioral Analytics — PatternPlay' },
    { name: 'description', content: 'Explore your Rock–Paper–Scissors transitions, post-win and post-loss patterns, and export your real match history.' },
    { property: 'og:title', content: 'Behavioral Analytics — PatternPlay' },
    { property: 'og:description', content: 'Your actual match history, visualized. Transition heatmaps, behavioral insights, and round-by-round data.' },
    { property: 'og:type', content: 'website' },
    { name: 'twitter:card', content: 'summary_large_image' },
  ] }),
  component: BehavioralAnalytics,
});