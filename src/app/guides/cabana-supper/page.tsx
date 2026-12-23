import type { Metadata } from 'next';
import Cabana from './cabana';

export const metadata: Metadata = {
  title: 'The Cabana Supper · Kitchen preview | Wine With Pete',
  description: 'An August menu to borrow from, with crisp herb potatoes and a hand-chopped chimichurri.',
  alternates: { canonical: '/guides/cabana-supper' },
  robots: { index: false, follow: false },
};

export default function CabanaSupperPage() {
  return <Cabana />;
}
