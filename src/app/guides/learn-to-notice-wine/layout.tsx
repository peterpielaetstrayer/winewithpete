import { editorialMetadata } from '@/lib/editorial-metadata';
import type { Metadata } from 'next';

export const metadata: Metadata = editorialMetadata({
  alternates: { canonical: '/guides/learn-to-notice-wine' },
  title: 'Learn to Notice Wine · A Field Lesson | Wine With Pete',
  description: 'A beginner-friendly, self-paced exercise in paying attention, finding your own tasting language, and returning to the glass with curiosity.',
}, 'wine');

export default function LearnToNoticeWineLayout({ children }: { children: React.ReactNode }) {
  return children;
}
