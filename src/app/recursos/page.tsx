import type { Metadata } from 'next';
import Redirect from '@/components/Redirect';

export const metadata: Metadata = { title: 'Todos los videos', alternates: { canonical: '/videos/' }, robots: { index: false, follow: true } };

export default function Page() {
  return <Redirect to="/videos/" label="Videos" />;
}
