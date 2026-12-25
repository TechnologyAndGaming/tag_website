import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Officers & Guild Roster',
  description: 'Meet the board, developers, event leads, and designers driving TAG Club VIT across seasons.',
  openGraph: {
    title: 'Officers & Guild Roster | TAG Club VIT',
    description: 'Meet the board, developers, event leads, and designers driving TAG Club VIT across seasons.',
  },
};

export default function TeamLayout({ children }: { children: React.ReactNode }) {
  return children;
}

