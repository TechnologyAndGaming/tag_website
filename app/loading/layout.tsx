import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'System Initializing',
  description: 'Cyberdeck initialization sequence and system diagnostics for TAG Club VIT.',
};

export default function LoadingLayout({ children }: { children: React.ReactNode }) {
  return children;
}

