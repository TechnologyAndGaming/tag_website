import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Quests & Operations',
  description: 'Explore upcoming esports tournaments, game dev jams, workshops, and tech hackathons hosted by TAG Club VIT.',
  openGraph: {
    title: 'Quests & Operations | TAG Club VIT',
    description: 'Explore upcoming esports tournaments, game dev jams, workshops, and tech hackathons hosted by TAG Club VIT.',
  },
};

export default function EventsLayout({ children }: { children: React.ReactNode }) {
  return children;
}

