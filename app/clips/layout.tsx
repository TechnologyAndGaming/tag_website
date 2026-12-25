import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Vault Replays & Plays',
  description: 'Epic gaming highlights, tournament clutches, and community vods from TAG Club VIT champions.',
  openGraph: {
    title: 'Vault Replays & Plays | TAG Club VIT',
    description: 'Epic gaming highlights, tournament clutches, and community vods from TAG Club VIT champions.',
  },
};

export default function ClipsLayout({ children }: { children: React.ReactNode }) {
  return children;
}

