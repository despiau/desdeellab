import type { Metadata } from 'next';
import Redirect from '@/components/Redirect';

export const metadata: Metadata = { title: 'Péptidos por tema', alternates: { canonical: '/peptidos/' }, robots: { index: false, follow: true } };

export default function Page() {
  return <Redirect to="/peptidos/" label="Péptidos" />;
}
