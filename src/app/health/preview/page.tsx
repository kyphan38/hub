'use client';

import { notFound } from 'next/navigation';

import HealthView from '@/components/HealthView';
import { previewData } from '@/lib/health/fixture';

// Dev only: the health view with sample data, no sign-in.
export default function HealthPreview() {
  if (process.env.NODE_ENV === 'production') notFound();
  return <HealthView data={previewData()} onRefresh={() => {}} onSignOut={() => {}} />;
}
