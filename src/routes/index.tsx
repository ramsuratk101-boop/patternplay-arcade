import { createFileRoute } from "@tanstack/react-router";
import { LiveMatch } from '@/components/live-match';

// The home route ships no og:image, so serve-time hosting can inject the
// project's social preview (explicit og:image or latest screenshot).
export const Route = createFileRoute("/")({
  head: () => ({ meta: [
    { title: 'PatternPlay — Human vs. Pattern' },
    { name: 'description', content: 'Play an adaptive Rock–Paper–Scissors duel. Discover your patterns against five transparent opponent strategies.' },
    { property: 'og:title', content: 'PatternPlay — Human vs. Pattern' },
    { property: 'og:description', content: 'Human instinct meets opponent modeling in a playable Rock–Paper–Scissors arcade.' },
    { property: 'og:type', content: 'website' },
    { name: 'twitter:card', content: 'summary_large_image' },
  ] }),
  component: LiveMatch,
});
