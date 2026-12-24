import type { Metadata } from 'next';
import Cabana from './cabana';

export const metadata: Metadata = {
  title: 'The Cabana Supper · Kitchen preview | Wine With Pete',
  description: 'Build a menu from the August Cabana Supper. Browse all eleven recipes and techniques, make a shopping list and plan your cooking.',
  alternates: { canonical: '/guides/cabana-supper' },
  robots: { index: false, follow: false },
};

export default function CabanaSupperPage() {
  return <Cabana />;
}
